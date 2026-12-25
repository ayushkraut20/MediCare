import mongoose from "mongoose";

const knowledgeChunkSchema = new mongoose.Schema(
  {
    sourcePath: { type: String, required: true },
    sourceTitle: { type: String, required: true },
    sourceHash: { type: String, required: true },
    chunkIndex: { type: Number, required: true },
    page: { type: Number, default: null },
    content: { type: String, required: true },
    embedding: { type: [Number], required: true, select: false },
  },
  { timestamps: true }
);

knowledgeChunkSchema.index(
  { sourcePath: 1, sourceHash: 1, chunkIndex: 1 },
  { unique: true }
);

export default mongoose.model("KnowledgeChunk", knowledgeChunkSchema);
