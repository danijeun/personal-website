/**
 * Switch for the /ask chatbot. Set to true once ANTHROPIC_API_KEY,
 * RAG_RETRIEVER_URL and RAG_RETRIEVER_TOKEN are set on Vercel and the
 * retriever is running. While false, nothing links to /ask and the page sends
 * visitors to /contact.
 */
export const CHAT_ENABLED: boolean = false;
