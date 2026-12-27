# Services

This folder holds reusable application logic used by controllers. It keeps chat validation and RAG retrieval separate from HTTP request handling.

## Chatbot request flow

1. `chatbotService.js` validates the question and recognizes supported English hospital-data requests.
2. Patient, doctor, ward, and pharmacy billing-summary intents are handled with limited, read-only database queries in `controller/chatbotController.js`. These results bypass the LLM.
3. General education questions go through the RAG flow below. Patient-linked medication and other individual medical details are not sent to the AI provider.

The app does not have a pharmacy-stock collection, so stock questions are answered as unavailable instead of using patient medication records as inventory.

## RAG flow

1. `scripts/ingestKnowledgeBase.js` chunks approved documents and stores their OpenAI embeddings with the source text in MongoDB.
2. `knowledgeBaseService.js` embeds each incoming question, loads stored vectors, and ranks them using cosine similarity in the Node.js process.
3. The service selects relevant passages and formats their source citations.
4. `controller/chatbotController.js` sends the question and approved passages to the OpenAI Responses API to generate the final answer.

The current implementation performs vector ranking in application code; it does not use a dedicated vector database or MongoDB Atlas Vector Search.
