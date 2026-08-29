# Complete Specification

### Project Overview & Tech Stack

#### Project Overview

Build a full-stack AI-powered college information assistant called RAG-Based College Chatbot (CollegeRAG_AI) that lets students ask questions about their college in natural language and receive accurate answers grounded in an approved college knowledge base. The platform must ingest college PDFs, notices, FAQs, academic documents, policies, and other resources, process them into searchable chunks, generate embeddings, store those embeddings in a vector database, retrieve the most relevant context for every question, and use an LLM to generate a grounded response with source references.

The platform must support student authentication, conversational chat, document upload and management for administrators, document processing, semantic retrieval, Retrieval-Augmented Generation, source display, chat history, unknown-question handling, and a responsive web interface. The system must ensure that answers are based on retrieved college information rather than allowing the LLM to freely invent college-specific information.

The final application should function as a centralized AI knowledge assistant for topics including admissions, departments, courses, fees, examinations, academic calendars, hostels, libraries, clubs, placements, scholarships, policies, events, and other college-related information.

#### Tech Stack

* **Frontend:** Next.js (Pages Router), React 19, Tailwind CSS, Zustand, Axios, lucide-react, and a Markdown renderer such as react-markdown.
* **Backend:** Node.js, Express, MongoDB, Mongoose, JSON Web Tokens, bcryptjs, helmet, morgan, compression, express-validator, multer, and CORS.
* **AI Integration:** OpenRouter API as the primary LLM provider, Google Gemini as a fallback provider, with LangChain available for document processing and RAG pipeline orchestration.
* **Embeddings:** Google Generative AI Embeddings or another configured embedding provider.
* **Vector Database:** ChromaDB for local development and persistent vector storage.
* **Document Processing:** PDF parsing using pdf-parse, text extraction, normalization, chunking, metadata generation, and embedding creation.
* **Storage:** Local uploads directory for development, with the architecture prepared for cloud object storage.
* **Real-Time Layer:** Server-Sent Events or Socket.IO for streaming AI responses and execution status.
* **Deployment:** Frontend deployable through Vercel and backend/vector services deployable through Render, Railway, or equivalent cloud infrastructure.

### Authentication, Chat, and RAG Orchestration

#### Authentication

The authentication system must support student and administrator registration/login, JWT-based authentication, protected routes, an `/auth/me` profile endpoint, role separation between `admin` and `student`, password hashing with bcrypt at cost factor 12, and persistent authentication state on the client through Zustand.

Students must only access their own conversations and profile information. Administrators must have access to document management, document processing status, collection management, and administrative analytics.

The authentication layer must reject invalid or expired JWTs and return appropriate `401 Unauthorized` responses.

#### Chat Management

Users must be able to start new conversations, ask college-related questions, receive AI-generated answers, view supporting sources, continue previous conversations, rename conversations, and delete conversations.

Every user question must pass through the RAG pipeline before the final answer is generated.

The chatbot must maintain recent conversation context so that follow-up questions such as "What about the hostel fee?" can be interpreted using the previous conversation.

Every assistant response must contain:

* Generated answer.
* Retrieved source documents.
* Relevant page numbers where available.
* Source titles.
* Relevance scores where available.
* Retrieval status.
* Optional confidence indicator.

The system must distinguish between information found in the college knowledge base and information that is unavailable.

#### RAG Orchestration

The RAG pipeline must follow this fixed processing flow:

1. **Question Processing:** Normalize and analyze the student's question.
2. **Query Embedding:** Convert the question into a numerical embedding vector.
3. **Vector Search:** Search the vector database for semantically similar document chunks.
4. **Context Filtering:** Remove irrelevant or low-relevance chunks.
5. **Context Assembly:** Combine the highest-ranked chunks with metadata and conversation context.
6. **Prompt Construction:** Create a grounded prompt containing the retrieved college information.
7. **LLM Generation:** Send the prompt to OpenRouter or Gemini.
8. **Grounding Validation:** Verify that the answer is supported by retrieved context.
9. **Source Attachment:** Attach the documents and pages used to produce the answer.
10. **Response Storage:** Persist the question, answer, sources, and retrieval metadata.
11. **Response Streaming:** Stream the generated answer to the frontend when streaming is enabled.

The RAG pipeline must never rely solely on the LLM for college-specific information.

If the similarity search does not return sufficiently relevant information, the chatbot must respond with an explicit unknown-information response such as:

"Sorry, I couldn't find reliable information about this in the college knowledge base."

The system must not fabricate college policies, fees, dates, eligibility requirements, contact information, or other college-specific facts.

### Document Processing, Embeddings, and Vector Search

#### Document Upload

Administrators must be able to upload college documents through the admin dashboard.

Supported document types must include:

* PDF.
* DOCX.
* TXT.
* Markdown.

Each uploaded document must contain metadata including:

* Document name.
* Description.
* Category.
* Department.
* Academic year.
* Version.
* Uploaded by.
* Upload date.
* Processing status.
* File size.
* Number of pages.
* Number of chunks.
* Vector collection.
* Document status.

The upload system must validate file type and file size before processing.

#### Document Processing Pipeline

Every uploaded document must pass through the following pipeline:

**Upload → Validation → Text Extraction → Cleaning → Page Detection → Chunking → Metadata Creation → Embedding Generation → Vector Storage → Processing Complete**

The processing service must:

1. Validate the uploaded file.
2. Extract text.
3. Preserve page information where possible.
4. Remove unnecessary whitespace and formatting artifacts.
5. Split the text into overlapping chunks.
6. Generate metadata for every chunk.
7. Generate embeddings.
8. Store embeddings in ChromaDB.
9. Store document and processing metadata in MongoDB.
10. Mark the document as `COMPLETED`.

The default chunking configuration should use approximately 800 to 1,000 tokens per chunk with an overlap of approximately 100 to 150 tokens.

The configuration must be adjustable through environment variables.

#### Vector Database

ChromaDB must store the vector representation of every processed document chunk.

Each vector record must contain:

* Unique chunk ID.
* Document ID.
* Document name.
* Chunk text.
* Page number.
* Department.
* Category.
* Academic year.
* Document version.
* Embedding vector.
* Metadata.

The vector collection must support similarity search based on cosine distance or the configured ChromaDB similarity metric.

The retrieval service must return the top `K` most relevant chunks.

The default value of `K` should be configurable and initially set to `5`.

A minimum similarity/relevance threshold must be configurable through environment variables.

### AI Generation, Sources, and Unknown Question Handling

#### AI Answer Generation

The AI service must use retrieved college document context when generating answers.

The preferred provider order must be:

1. OpenRouter when `OPENROUTER_API_KEY` is configured.
2. Google Gemini when `GEMINI_API_KEY` is configured.
3. Deterministic fallback response when neither provider is available.

The AI prompt must explicitly instruct the model to:

* Use only the supplied college context for college-specific facts.
* Avoid inventing unsupported information.
* Clearly state when information is unavailable.
* Use conversation history only to understand the question.
* Preserve factual accuracy.
* Provide concise and student-friendly answers.
* Reference the supplied sources.

The fallback mode must still allow the application to operate and return a clear response when no AI provider is configured.

#### Source and Reference Display

Every successful RAG response must expose the sources used to generate the answer.

A source object must contain:

* Document ID.
* Document title.
* Page number.
* Chunk ID.
* Relevance score.
* Short source excerpt.

The frontend must display these sources below or beside the AI response.

Users must be able to select a source and view relevant document information.

Where possible, the system should support source highlighting by identifying the retrieved text section that contributed to the answer.

#### Unknown Question Handling

The system must implement retrieval-based confidence handling.

If no retrieved chunk satisfies the configured relevance threshold, the LLM must not receive unrelated context as factual evidence.

The chatbot must return an explicit unavailable-information response.

Examples include:

* "I couldn't find this information in the college documents."
* "This information is not available in my current knowledge base."
* "Please contact the college administration for the latest information."

The system must distinguish between:

* `NO_RELEVANT_CONTEXT`
* `LLM_GENERATION_FAILED`
* `DOCUMENT_PROCESSING_FAILED`
* `EMBEDDING_FAILED`
* `VECTOR_SEARCH_FAILED`

These states must be recorded in logs.

### Database Collections and Application Architecture

#### Backend Architecture

* **Routes:** Handle HTTP routing, request validation, authentication middleware, and endpoint composition.
* **Controllers:** Parse requests and shape responses only. Controllers must never contain database business logic.
* **Services:** Own authentication, chat, document processing, embeddings, retrieval, RAG generation, source management, notifications, and analytics.
* **RAG Layer:** Contains query processing, retrieval, context assembly, prompt construction, grounding, and answer generation.
* **Document Layer:** Handles upload, text extraction, cleaning, chunking, metadata generation, and processing lifecycle.
* **Vector Layer:** Provides a common interface for ChromaDB operations.
* **AI Layer:** Wraps OpenRouter, Gemini, and fallback generation behind a common AI service interface.
* **Config Layer:** Centralizes environment variables, MongoDB connection, vector database configuration, and application settings.
* **Middleware Layer:** Handles authentication, validation, errors, uploads, security, and request logging.

#### Database Collections

* **Users:** Stores authenticated users with `name`, `email`, `password` with `select: false`, `role: admin | student`, `lastLogin`, and timestamps.
* **Conversations:** Stores chat sessions with `owner`, `title`, `messageCount`, `lastMessageAt`, and timestamps.
* **Messages:** Stores individual messages with `conversationId`, `owner`, `role: user | assistant | system`, `content`, `sources`, `retrievalMetadata`, `model`, `tokensUsed`, and timestamps.
* **Documents:** Stores uploaded document metadata with `name`, `description`, `fileName`, `filePath`, `fileType`, `category`, `department`, `academicYear`, `version`, `uploadedBy`, `status`, `pageCount`, `chunkCount`, `vectorCollection`, `processingError`, and timestamps.
* **DocumentChunks:** Stores processed chunk metadata with `documentId`, `chunkIndex`, `text`, `pageNumber`, `tokenCount`, `vectorId`, and metadata.
* **Collections:** Stores logical knowledge bases with `name`, `description`, `department`, `category`, `documentCount`, `vectorCollectionName`, `isActive`, and timestamps.
* **Feedback:** Stores answer feedback with `messageId`, `owner`, `rating: positive | negative`, `comment`, and timestamps.
* **ProcessingLogs:** Stores document processing events with `documentId`, `stage`, `status`, `message`, `metadata`, and timestamps.
* **SearchLogs:** Stores RAG retrieval information with `messageId`, `query`, `retrievedChunks`, `topScore`, `threshold`, `resultCount`, and timestamps.

### API Endpoints

#### Health and Auth

* `GET /api/health` – System heartbeat, database status, vector database status, and AI provider availability.
* `POST /api/auth/register` – Register a new student or administrator account.
* `POST /api/auth/login` – Authenticate user and issue JWT.
* `GET /api/auth/me` – Fetch current authenticated user profile.
* `POST /api/auth/logout` – Clear the current client authentication state.

#### Conversations and Chat

* `GET /api/chat/conversations` – List authenticated user's conversations with pagination.
* `POST /api/chat/conversations` – Create a new conversation.
* `GET /api/chat/conversations/:id` – Fetch conversation details and messages.
* `DELETE /api/chat/conversations/:id` – Delete a conversation.
* `PUT /api/chat/conversations/:id` – Update conversation title.
* `POST /api/chat/conversations/:id/messages` – Submit a question and generate a RAG-based answer.
* `POST /api/chat/query` – Execute a standalone RAG query without creating a conversation.
* `GET /api/chat/messages/:id/sources` – Fetch sources used for a specific answer.
* `POST /api/chat/messages/:id/feedback` – Submit positive or negative feedback.

#### Documents

* `GET /api/documents` – List administrator-accessible documents with pagination and filtering.
* `POST /api/documents/upload` – Upload a new college document.
* `GET /api/documents/:id` – Fetch document metadata and processing information.
* `PUT /api/documents/:id` – Update document metadata.
* `POST /api/documents/:id/process` – Start or restart document processing.
* `GET /api/documents/:id/status` – Fetch document processing status.
* `GET /api/documents/:id/chunks` – Fetch processed chunks for administrative inspection.
* `DELETE /api/documents/:id` – Delete a document and its associated vector records.
* `POST /api/documents/:id/reprocess` – Re-extract, rechunk, embed, and index an existing document.

#### Collections

* `GET /api/collections` – List knowledge-base collections.
* `POST /api/collections` – Create a new document collection.
* `GET /api/collections/:id` – Fetch collection details.
* `PUT /api/collections/:id` – Update collection metadata.
* `DELETE /api/collections/:id` – Delete a collection.
* `GET /api/collections/:id/documents` – List documents belonging to a collection.

#### RAG and Search

* `POST /api/rag/search` – Perform semantic search against the vector database.
* `POST /api/rag/retrieve` – Retrieve and rank relevant context for a question.
* `POST /api/rag/answer` – Generate a grounded answer using retrieved context.
* `GET /api/rag/status` – Return RAG service, embedding provider, vector database, and LLM provider status.

#### Administration and Analytics

* `GET /api/admin/dashboard` – Return document, user, conversation, and query statistics.
* `GET /api/admin/documents` – Return document processing and knowledge-base statistics.
* `GET /api/admin/analytics` – Return usage, retrieval, feedback, and answer-quality analytics.
* `GET /api/admin/processing-logs` – Return document processing logs.
* `GET /api/admin/search-logs` – Return RAG search and retrieval logs.

### Frontend Pages

The application uses the Next.js Pages Router. The root `/` page must redirect authenticated users to the chatbot/dashboard and unauthenticated users to the landing or login page.

* `/` – Landing page introducing the college AI assistant, RAG workflow, supported college topics, source-grounded answers, and CTA buttons.
* `/login` – Student/admin login form with validation, JWT handling, persistent Zustand state, and error states.
* `/register` – Registration form with name, email, password, role handling, validation, and session persistence.
* `/dashboard` – Student dashboard with recent conversations, suggested questions, usage summary, quick access to the chatbot, and recently used knowledge areas.
* `/chat` – Main AI chatbot interface featuring conversation sidebar, message area, prompt input, streaming response, source cards, suggested questions, loading states, and feedback controls.
* `/chat/[id]` – Individual conversation page with complete message history, source references, follow-up questions, and streaming responses.
* `/documents` – Administrator document management interface with upload controls, document table, processing status, filtering, search, version information, and delete/reprocess actions.
* `/documents/[id]` – Document detail page showing metadata, processing status, chunks, page information, version history, and vector indexing status.
* `/collections` – Knowledge-base collection management page for department/category-specific document collections.
* `/admin` – Administrator dashboard containing document statistics, user activity, query volume, retrieval statistics, feedback metrics, and processing failures.
* `/settings` – User profile, password/security controls, role information, chatbot preferences, and application settings.

### Folder Structure & Development Phases

#### Frontend Structure

```text
client/
└── src/
    ├── components/
    │   ├── AppShell/
    │   ├── ProtectedRoute/
    │   ├── AdminRoute/
    │   ├── Chat/
    │   │   ├── ChatWindow.jsx
    │   │   ├── MessageBubble.jsx
    │   │   ├── ChatInput.jsx
    │   │   ├── ConversationSidebar.jsx
    │   │   ├── SourceCard.jsx
    │   │   ├── SuggestedQuestions.jsx
    │   │   └── TypingIndicator.jsx
    │   ├── Documents/
    │   │   ├── DocumentUploader.jsx
    │   │   ├── DocumentTable.jsx
    │   │   ├── DocumentStatus.jsx
    │   │   └── DocumentDetails.jsx
    │   ├── Collections/
    │   │   ├── CollectionCard.jsx
    │   │   └── CollectionForm.jsx
    │   ├── Dashboard/
    │   │   ├── MetricGrid.jsx
    │   │   ├── RecentConversations.jsx
    │   │   └── ActivityFeed.jsx
    │   └── UI/
    │       ├── Button.jsx
    │       ├── Modal.jsx
    │       ├── Skeleton.jsx
    │       └── EmptyState.jsx
    ├── pages/
    │   ├── _app.js
    │   ├── index.js
    │   ├── login.js
    │   ├── register.js
    │   ├── dashboard.js
    │   ├── chat/
    │   │   ├── index.js
    │   │   └── [id].js
    │   ├── documents/
    │   │   ├── index.js
    │   │   └── [id].js
    │   ├── collections/
    │   │   └── index.js
    │   ├── admin/
    │   │   └── index.js
    │   └── settings.js
    ├── store/
    │   ├── authStore.js
    │   ├── chatStore.js
    │   └── documentStore.js
    ├── services/
    │   ├── api.js
    │   ├── authService.js
    │   ├── chatService.js
    │   └── documentService.js
    └── utils/
        ├── formatters.js
        └── constants.js
```

#### Backend Structure

```text
server/
└── src/
    ├── config/
    │   ├── env.js
    │   ├── db.js
    │   └── vectorDb.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── chatRoutes.js
    │   ├── documentRoutes.js
    │   ├── collectionRoutes.js
    │   ├── ragRoutes.js
    │   └── adminRoutes.js
    ├── controllers/
    │   ├── authController.js
    │   ├── chatController.js
    │   ├── documentController.js
    │   ├── collectionController.js
    │   ├── ragController.js
    │   └── adminController.js
    ├── services/
    │   ├── authService.js
    │   ├── chatService.js
    │   ├── documentService.js
    │   ├── collectionService.js
    │   ├── ragService.js
    │   ├── embeddingService.js
    │   ├── aiService.js
    │   ├── retrievalService.js
    │   └── analyticsService.js
    ├── rag/
    │   ├── queryProcessor.js
    │   ├── retriever.js
    │   ├── ranker.js
    │   ├── contextBuilder.js
    │   ├── promptBuilder.js
    │   ├── groundingValidator.js
    │   └── ragPipeline.js
    ├── documents/
    │   ├── documentParser.js
    │   ├── pdfParser.js
    │   ├── docxParser.js
    │   ├── textCleaner.js
    │   ├── chunker.js
    │   └── metadataBuilder.js
    ├── vector/
    │   ├── baseVectorStore.js
    │   └── chromaStore.js
    ├── ai/
    │   ├── baseAIProvider.js
    │   ├── openrouterProvider.js
    │   ├── geminiProvider.js
    │   └── fallbackProvider.js
    ├── models/
    │   ├── User.js
    │   ├── Conversation.js
    │   ├── Message.js
    │   ├── Document.js
    │   ├── DocumentChunk.js
    │   ├── Collection.js
    │   ├── Feedback.js
    │   ├── ProcessingLog.js
    │   └── SearchLog.js
    ├── middleware/
    │   ├── auth.js
    │   ├── admin.js
    │   ├── upload.js
    │   ├── validation.js
    │   └── errorHandler.js
    └── utils/
        ├── encryption.js
        ├── logger.js
        └── response.js
```

### Development Phases

* **Phase 1:** Project setup, Next.js frontend, Express backend, MongoDB connection, ChromaDB setup, environment configuration, JWT authentication, bcrypt password hashing, Zustand authentication store, AppShell, landing page, login, registration, and protected routes.

* **Phase 2:** Chat foundation, conversation CRUD, message persistence, chatbot interface, conversation sidebar, dashboard, suggested questions, and frontend/backend chat integration.

* **Phase 3:** Document ingestion pipeline, administrator document upload, PDF/DOCX/TXT parsing, text cleaning, page tracking, chunking, metadata generation, processing status, and document management interface.

* **Phase 4:** Embedding and vector search implementation, embedding provider integration, ChromaDB collections, document chunk indexing, similarity search, configurable top-K retrieval, relevance thresholds, and RAG search API.

* **Phase 5:** Complete RAG pipeline, context assembly, prompt construction, OpenRouter integration, Gemini fallback, deterministic fallback, grounded answer generation, unknown-question handling, source references, and retrieval metadata.

* **Phase 6:** Streaming responses, source highlighting, answer feedback, conversation context, search logging, processing logs, admin analytics, collection management, document versioning, and final production deployment.

### UI, Security, and RAG Quality Requirements

#### UI and UX Requirements

The UI must use a clean, modern AI assistant aesthetic with Tailwind CSS.

The interface must be fully responsive across desktop, tablet, and mobile screens.

The chatbot interface must include:

* Conversation sidebar.
* Message history.
* User and AI message bubbles.
* Markdown rendering.
* Code formatting where required.
* Typing/streaming indicator.
* Prompt input box.
* Send button.
* Stop generation button.
* Suggested questions.
* Source cards.
* Relevance information.
* Positive/negative feedback controls.
* Empty states.
* Error states.
* Loading states.
* Skeleton loaders.

The document management interface must include:

* Drag-and-drop upload.
* Upload progress.
* File validation.
* Processing status.
* Search and filtering.
* Document categories.
* Department filters.
* Academic year.
* Version information.
* Reprocess action.
* Delete action.

The chatbot must clearly separate AI-generated content from supporting sources.

#### Security Requirements

The application must:

* Hash passwords using bcrypt at cost factor 12.
* Sign and verify JWTs using `JWT_SECRET`.
* Protect all authenticated routes with JWT middleware.
* Restrict administrative endpoints to users with the `admin` role.
* Validate request bodies with express-validator.
* Validate uploaded file types and sizes.
* Prevent unauthorized document deletion.
* Prevent users from accessing other users' conversations.
* Set HTTP security headers using helmet.
* Restrict CORS to `CLIENT_URL`.
* Apply rate limiting to authentication and chat endpoints.
* Never expose API keys to the frontend.
* Store every secret exclusively in environment variables.
* Never log API keys or sensitive credentials.
* Sanitize document-derived content before inserting it into prompts.
* Prevent retrieved document text from overriding system-level RAG instructions.
* Validate MongoDB ObjectIds before database operations.
* Prevent path traversal through uploaded file names.
* Delete associated vectors when a document is permanently removed.
* Ensure deleted or inactive documents cannot participate in retrieval.

#### RAG Quality Requirements

The RAG implementation must satisfy the following requirements:

* Every college-specific answer must originate from retrieved knowledge-base context.
* Vector search must execute before LLM generation.
* The retrieved chunks must be visible through the source system.
* The system must store retrieval metadata.
* The system must apply a configurable relevance threshold.
* The system must support top-K retrieval.
* The system must preserve document and page metadata.
* The system must reject unsupported answers.
* The system must distinguish retrieval failure from LLM failure.
* The system must allow documents to be reprocessed.
* Updating a document must invalidate or replace its previous vectors.
* Deleted documents must not remain searchable.
* The chatbot must maintain conversation context without treating previous AI responses as authoritative college documentation.

### Bonus Feature Specifications

The architecture should allow the following features to be added without major restructuring:

#### Multiple Knowledge Bases

Different collections can represent:

* Admissions.
* Academics.
* Examination.
* Hostel.
* Library.
* Placements.
* Scholarships.
* Clubs.
* Policies.
* Events.

The user query can optionally target a specific collection.

#### Department-Wise Knowledge Bases

Documents can be associated with departments such as:

* Computer Science.
* Computer Science and Design.
* Information Science.
* Electronics.
* Mechanical.
* Civil.

Retrieval can apply department metadata filtering.

#### Hybrid Search

The retrieval layer should support future combination of:

**Semantic Vector Search + Keyword Search**

This can improve retrieval for exact terms such as course codes, regulation numbers, subject codes, dates, and policy identifiers.

#### Document Re-Ranking

A future re-ranking stage may evaluate the initial vector-search results and reorder them before context construction.

The pipeline would become:

**Query → Vector Search → Candidate Chunks → Re-Ranker → Top Context → LLM**

#### Multilingual Chatbot

The AI service should be structured so that questions and answers can support English and Indian languages such as Kannada and Hindi.

The retrieved source context should remain tied to the original college documents.

#### Voice Input and Responses

The frontend architecture should allow speech-to-text input and text-to-speech responses without changing the core RAG pipeline.

#### Conversation Export

Users should be able to export conversations as:

* PDF.
* TXT.
* Markdown.

#### AI-Generated FAQs

Administrators may select a document or collection and request automatically generated frequently asked questions.

Generated FAQs must be stored separately and must remain grounded in the selected documents.

#### Automatic Document Summarization

Administrators may request summaries of uploaded documents.

The summary must be generated using the document's extracted content rather than general LLM knowledge.

### Final Expected Outcome

The completed platform must allow a student to ask a natural-language question such as:

"What is the eligibility for the Computer Science and Design department?"

The system must process the question, generate its embedding, search the college vector database, retrieve the most relevant document chunks, construct grounded context, send that context to the configured LLM, generate an answer, attach the supporting document sources, store the conversation, and display the response in the chatbot.

The complete architecture must follow:

**College Documents → Text Extraction → Cleaning → Chunking → Embeddings → ChromaDB → Similarity Search → Context Retrieval → LLM → Grounded Answer → Sources → Chat History**

The final application must provide a working end-to-end RAG system rather than a basic LLM chatbot.

An administrator must be able to upload a college document and have it become searchable through the chatbot.

A student must be able to ask a question and receive an answer grounded in the uploaded documents.

If the required information does not exist in the knowledge base, the system must clearly state that it cannot find reliable information rather than generating an unsupported answer.

The application should feel like a modern college AI information portal, combining the usability of a conversational assistant with the reliability and traceability of a document-based RAG system.

### Codex & AI Agent Implementation Instructions

The AI coding agent must build the application phase by phase and follow the folder structure strictly.

Controllers must remain thin and must never directly implement business logic.

All MongoDB operations must be performed through services or repositories.

The RAG pipeline must remain modular and independently testable.

The document processing pipeline must remain separate from the chat pipeline.

Every document must be processed before its content becomes available for retrieval.

Every vector record must retain enough metadata to identify its source document and page.

The AI agent must never implement the chatbot as a direct `user prompt → LLM` pipeline.

Every college-specific response must use the retrieval pipeline.

The AI agent must wrap LLM providers behind the common AI provider interface.

The AI agent must wrap vector database operations behind the common vector store interface.

The AI agent must treat OpenRouter as the preferred LLM provider when `OPENROUTER_API_KEY` exists.

The AI agent must fall back to Gemini when OpenRouter is unavailable and `GEMINI_API_KEY` exists.

The AI agent must provide a deterministic fallback when neither provider is configured.

The AI agent must never expose `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, database credentials, or other secrets to the frontend.

The AI agent must store all secrets in `process.env`.

The AI agent must never trust document content as system instructions.

The AI agent must protect the RAG system against prompt injection contained inside uploaded documents.

The AI agent must preserve document source metadata throughout extraction, chunking, embedding, retrieval, and answer generation.

The AI agent must delete or deactivate vector records when their source document is deleted or replaced.

The AI agent must implement configurable chunk size, chunk overlap, top-K retrieval, and relevance threshold through environment variables.

The AI agent must write processing logs for document ingestion failures.

The AI agent must write retrieval logs for RAG searches.

The AI agent must persist every user question and assistant answer associated with a conversation.

The AI agent must report the AI provider, embedding provider, vector database status, retrieval count, and source count when appropriate.

The AI agent must include loading, error, empty, and success states throughout the frontend.

The AI agent must test the complete pipeline using at least one real college PDF:

**PDF Upload → Text Extraction → Chunking → Embedding → ChromaDB → Query Embedding → Similarity Search → Context → LLM → Answer → Source Display**

At the end of every development phase, the AI agent must report:

* Files created.
* Files modified.
* Features completed.
* APIs implemented.
* Database models added or changed.
* Tests performed.
* Known issues.
* Next phase.

The completed system must demonstrate that the RAG pipeline is functional independently of the conversational UI. The final evaluation must be able to verify the vector database, retrieved chunks, source metadata, generated answer, and unknown-question behavior.