// Chunks knowledge documents, embeds questions, ranks vectors, and builds cited RAG context.
import KnowledgeChunk from "../model/knowledgeChunkModel.js";

export const EMBEDDING_MODEL = "text-embedding-3-small";
export const MAX_KNOWLEDGE_CHUNKS = 5000;
export const MAX_CONTEXT_CHARS = 14000;
const CHUNK_SIZE = 2800;
const CHUNK_OVERLAP = 300;
const MAX_RESULTS = 5;
const MIN_SIMILARITY = 0.3;

export class KnowledgeBaseCapacityError extends Error {
  constructor() {
    super(
      `The indexed knowledge base exceeds ${MAX_KNOWLEDGE_CHUNKS} chunks. Configure a vector-search backend before adding more documents.`
    );
    this.name = "KnowledgeBaseCapacityError";
  }
}

const splitIntoChunks = (text, page) => {
  const normalized = text.replace(/\s+/g, " ").trim();
  const chunks = [];
  let start = 0;

  while (start < normalized.length) {
    let end = Math.min(start + CHUNK_SIZE, normalized.length);
    if (end < normalized.length) {
      const boundary = normalized.lastIndexOf(" ", end);
      if (boundary > start + CHUNK_SIZE * 0.65) end = boundary;
    }

    const content = normalized.slice(start, end).trim();
    if (content) chunks.push({ content, page });
    if (end === normalized.length) break;
    start = Math.max(end - CHUNK_OVERLAP, start + 1);
  }

  return chunks;
};

export const chunkDocumentPages = (pages) =>
  pages.flatMap(({ text, page }) => splitIntoChunks(text, page));

export const cosineSimilarity = (left, right) => {
  if (!Array.isArray(left) || left.length === 0 || left.length !== right?.length) return 0;
  let dotProduct = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    dotProduct += left[index] * right[index];
    leftMagnitude += left[index] ** 2;
    rightMagnitude += right[index] ** 2;
  }
  if (leftMagnitude === 0 || rightMagnitude === 0) return 0;

  return dotProduct / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
};

export const rankKnowledgeChunks = (queryEmbedding, chunks) =>
  chunks
    .map((chunk) => ({ ...chunk, score: cosineSimilarity(queryEmbedding, chunk.embedding) }))
    .filter((chunk) => chunk.score >= MIN_SIMILARITY)
    .sort((left, right) => right.score - left.score)
    .slice(0, MAX_RESULTS);

export const embedText = async (client, input) => {
  // Embed a user's question so it can be compared with saved document vectors.
  const result = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input,
  });
  return result.data.sort((left, right) => left.index - right.index).map(({ embedding }) => embedding);
};

export const retrieveKnowledge = async (client, question) => {
  const count = await KnowledgeChunk.countDocuments();
  if (count === 0) return [];
  if (count > MAX_KNOWLEDGE_CHUNKS) throw new KnowledgeBaseCapacityError();

  const [queryEmbedding] = await embedText(client, question);
  const chunks = await KnowledgeChunk.find()
    .select("+embedding sourcePath sourceTitle chunkIndex page content")
    .lean();
  // Rank stored vectors locally with cosine similarity and keep only relevant passages.
  const rankedChunks = rankKnowledgeChunks(queryEmbedding, chunks);

  const selected = [];
  let contextLength = 0;
  for (const chunk of rankedChunks) {
    if (selected.length >= MAX_RESULTS) break;
    const nextLength = chunk.content.length;
    if (contextLength + nextLength > MAX_CONTEXT_CHARS) continue;
    selected.push(chunk);
    contextLength += nextLength;
  }

  return selected;
};

export const formatKnowledgeContext = (chunks) => {
  const citationIds = new Map();
  const sources = [];
  const passages = chunks.map((chunk) => {
    const key = `${chunk.sourcePath}:${chunk.page ?? "document"}`;
    if (!citationIds.has(key)) {
      const id = `S${citationIds.size + 1}`;
      citationIds.set(key, id);
      sources.push({ id, title: chunk.sourceTitle, page: chunk.page });
    }
    const citationId = citationIds.get(key);
    const location = chunk.page ? `, page ${chunk.page}` : "";
    return `[${citationId}${location}]\n${chunk.content}`;
  });

  return { context: passages.join("\n\n"), sources };
};
