// Covers chunking, cosine-similarity ranking, and source citation formatting.
import test from "node:test";
import assert from "node:assert/strict";
import {
  chunkDocumentPages,
  cosineSimilarity,
  formatKnowledgeContext,
  rankKnowledgeChunks,
} from "./knowledgeBaseService.js";

test("chunks document text with page metadata and overlap", () => {
  const text = Array.from({ length: 700 }, (_, index) => `word${index}`).join(" ");
  const chunks = chunkDocumentPages([{ text, page: 4 }]);

  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.page === 4 && chunk.content.length <= 2800));
  assert.ok(chunks[0].content.includes(chunks[1].content.split(" ")[0]));
});

test("ranks relevant passages and ignores mismatched vectors", () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);

  const ranked = rankKnowledgeChunks([1, 0], [
    { sourceTitle: "Less relevant", embedding: [0.8, 0.6] },
    { sourceTitle: "Relevant", embedding: [1, 0] },
    { sourceTitle: "Wrong dimensions", embedding: [1] },
  ]);
  assert.deepEqual(ranked.map(({ sourceTitle }) => sourceTitle), ["Relevant", "Less relevant"]);
});

test("assigns stable source citations and distinguishes PDF pages", () => {
  const result = formatKnowledgeContext([
    { sourcePath: "guide.pdf", sourceTitle: "Care guide", page: 3, content: "First excerpt" },
    { sourcePath: "guide.pdf", sourceTitle: "Care guide", page: 3, content: "Second excerpt" },
    { sourcePath: "guide.pdf", sourceTitle: "Care guide", page: 4, content: "Third excerpt" },
  ]);

  assert.deepEqual(result.sources, [
    { id: "S1", title: "Care guide", page: 3 },
    { id: "S2", title: "Care guide", page: 4 },
  ]);
  assert.match(result.context, /\[S1, page 3\]/);
  assert.match(result.context, /\[S2, page 4\]/);
});
