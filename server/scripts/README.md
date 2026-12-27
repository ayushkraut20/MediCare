# Scripts

This folder contains command-line jobs for maintenance or one-time data processing. These jobs run manually and are not part of an API request.

## Knowledge-base ingestion

Run from the `server` folder:

```sh
npm run knowledge:ingest -- --confirm-approved-non-phi
```

`ingestKnowledgeBase.js` reads approved PDF, Markdown, and text files from `knowledge-base/`, extracts and chunks their text, requests an embedding for each chunk, and saves the content and vectors in MongoDB. Only use sources approved for external AI processing and containing no patient-identifying information.

The ingestion job uses OpenAI's `text-embedding-3-small` embeddings API. It does not generate chatbot answers; answer generation happens in the chatbot controller after relevant chunks are retrieved.
