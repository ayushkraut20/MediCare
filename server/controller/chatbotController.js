import OpenAI from "openai";
import { validateChatRequest } from "../services/chatbotService.js";

const instructions = [
  "You are MediCare's general healthcare education assistant.",
  "Answer only general, non-personal healthcare education questions.",
  "Do not diagnose, prescribe, recommend changes to medication, or claim to access patient records.",
  "If asked for patient-specific information or personal medical advice, explain that this assistant cannot provide it and direct the user to their treating clinician.",
  "For possible emergencies, advise contacting local emergency services immediately.",
  "Do not invent sources or citations. No hospital document knowledge base is connected.",
  "Keep answers concise, careful, and clear about uncertainty.",
].join(" ");

export const askChatbot = async (req, res) => {
  const validation = validateChatRequest(req.body || {});
  if (!validation.valid) {
    return res.status(400).json({ message: validation.message });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ message: "The AI assistant is not configured. Add OPENAI_API_KEY to the server environment." });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions,
      input: validation.question,
      max_output_tokens: 500,
      store: false,
    });
    const answer = response.output_text?.trim();
    if (!answer) {
      return res.status(502).json({ message: "The AI assistant returned an empty response. Please try again." });
    }

    return res.status(200).json({
      answer,
      sources: [],
      informationalOnly: true,
    });
  } catch (error) {
    console.error("AI assistant request failed", {
      accountId: String(req.user?._id || ""),
      status: error.status || null,
      code: error.code || null,
    });
    return res.status(502).json({ message: "The AI assistant is temporarily unavailable. Please try again." });
  }
};
