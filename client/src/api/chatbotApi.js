import api from "./axios";
import { CHAT_API } from "./apiEndpoints";

export const askChatbot = async (question, privacyConfirmed) => {
  const response = await api.post(CHAT_API, { question, privacyConfirmed });
  return response.data;
};
