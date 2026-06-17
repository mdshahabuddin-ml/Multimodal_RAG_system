# Architecture: Multimodal RAG System

## System Overview

The Multimodal RAG system is a sophisticated retrieval-augmented generation pipeline designed to handle multiple document types and provide high-precision search results with natural language generation.

```
┌──────────────────────────────────────────────────────────┐
│               User Interface (React)                      │
│         Search | Upload | Evaluation Dashboard          │
└──────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────┐
│                   FastAPI Backend                         │
│  /search  /upload  /evaluate  /documents  /health       │
└──────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────┐
│                  LangChain Orchestration                 │
│  Chains | Prompts | Memory | Agent Framework             │
└──────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┼─────────────────────┐
        ↓                     ↓                     ↓
┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐
│ Document        │  │ Embedding        │  │ LLM Service  │
│ Ingestion       │  │ Service          │  │ (GPT-4 etc)  │
│ ├─ PDF parsing  │  │ ├─ Text embeds   │  │              │
│ ├─ Image OCR    │  │ ├─ Image embeds  │  │ • Retrieval  │
│ ├─ Chunking     │  │ └─ Batch process │  │ • Generation │
│ └─ Metadata     │  │                  │  │ • Streaming  │
└──────────────────┘  └──────────────────┘  └──────────────┘
                              ↓
        ┌─────────────────────┼─────────────────────┐
        ↓                     ↓                     ↓
┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐
│ FAISS Vector    │  │ Re-ranker        │  │ Evaluation   │
│ Store           │  │ (Cross-Encoder)  │  │ Metrics      │
│ ├─ Indexing     │  │ ├─ Relevance     │  │ ├─ Precision │
│ ├─ Search       │  │ ├─ Coherence     │  │ ├─ Recall    │
│ └─ Persistence  │  │ └─ Ranking       │  │ ├─ NDCG      │
│                  │  │                  │  │ └─ MRR       │
└──────────────────┘  └──────────────────┘  └──────────────┘
                              ↓
┌──────────────────────────────────────────────────────────┐
│                 Data Layer                                │
│  ├─ FAISS Index Files                                    │
│  ├─ Metadata Database (SQLite/PostgreSQL)                │
│  └─ Document Storage                                     │
└──────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### 1. Document Ingestion Pipeline

**File:** `backend/app/services/ingestion.py`

Handles multi-modal document processing:

```
PDF Input → PDF Parser → Text Extraction
                    ↓
Image Input → OCR Engine → Text Extraction
                    ↓
Text Input → Validation → Text Extraction
                    ↓
         Combined Text → Chunking → Chunks with Metadata
```

**Components:**
- **PDF Parser:** Uses PyPDF2 or pdfplumber to extract text and metadata
- **OCR Engine:** EasyOCR or Tesseract for image text extraction
- **Chunking:** Semantic chunking preserving document structure
- **Metadata Extractor:** Title, source, page numbers, dates, etc.

**Key Classes:**
```python
class DocumentProcessor:
    def process_pdf(self, file_path: str) -> List[Document]
    def process_image(self, file_path: str) -> List[Document]
    def process_text(self, file_path: str) -> List[Document]

class ChunkingStrategy:
    def chunk_text(self, text: str, metadata: Dict) -> List[Chunk]
```

### 2. Embedding Service

**File:** `backend/app/services/embeddings.py`

Converts documents into high-dimensional vectors:

```
Chunks → Model Selection → Embedding Generation → Normalization → Vectors
            (HF/OpenAI)                              (L2)
```

**Features:**
- Multiple embedding models (text-embedding-ada-002, sentence-transformers, etc.)
- Batch processing for efficiency
- Caching to avoid re-embedding
- GPU acceleration support

**Key Classes:**
```python
class EmbeddingService:
    def embed_text(self, texts: List[str]) -> np.ndarray
    def embed_image(self, image_paths: List[str]) -> np.ndarray
    def get_model(self, model_name: str) -> EmbeddingModel
```

### 3. Vector Store (FAISS)

**File:** `backend/app/services/vector_store.py`

Efficient similarity search index:

```
Vectors → Index Building (FAISS) → Similarity Search → Top-K Results
            (IVF, HNSW)             (< 100ms)
```

**Features:**
- Multiple index types (Flat, IVF, HNSW)
- Similarity search (cosine, L2)
- Index persistence (save/load)
- Scalability to millions of vectors

**Key Classes:**
```python
class FAISSVectorStore:
    def add_vectors(self, vectors: np.ndarray, metadata: List[Dict])
    def search(self, query_vector: np.ndarray, k: int) -> List[SearchResult]
    def save_index(self, path: str)
    def load_index(self, path: str)
```

### 4. Search Engine

**File:** `backend/app/services/search.py`

Retrieves relevant documents:

```
User Query → Embedding → FAISS Search → Ranking → Top-K Results
                            (vector)      (score)
                                ↓
                          BM25 Search (keyword)
                                ↓
                          Score Fusion → Final Ranking
```

**Features:**
- Semantic vector search
- Keyword search (BM25)
- Hybrid search combining both
- Score normalization and fusion

### 5. Re-ranker

**File:** `backend/app/services/reranker.py`

Custom neural re-ranking for improved precision:

```
Top-K Results → Cross-Encoder Model → Relevance Scores → Re-ranked Results
                  (domain-specific)       (0-1 range)       (sorted by score)
```

**Architecture:**
- Cross-encoder neural network
- Fine-tuned on domain data
- Multi-task learning (relevance, coherence, semantic similarity)
- Fast inference (ONNX optimized)

**Novel Approach:**
- Task-aware re-ranking (different strategies for different query types)
- Context-aware scoring (considers document relationships)
- Adaptive re-ranking based on result distribution

### 6. LLM Integration (LangChain)

**File:** `backend/app/services/llm.py`

Orchestrates LLM chains for response generation:

```
Retrieved Docs → Prompt Template → LLM Call → Response Generation
                 (context + query)  (GPT-4)     (with citations)
```

**Components:**
- **Prompt Templates:** Custom prompts for different tasks
- **Chains:** Sequence of operations (retrieval → reranking → generation)
- **Memory:** Conversation history (optional)
- **Tools:** Document lookup, calculation, etc.

**Key Classes:**
```python
class RAGChain:
    def retrieve_and_generate(self, query: str, top_k: int) -> Response
    def stream_response(self, query: str) -> Iterator[str]

class PromptTemplate:
    def format(self, context: str, query: str) -> str
```

### 7. Evaluation Framework

**File:** `backend/app/services/evaluation.py`

Comprehensive metrics for system evaluation:

```
Queries → System → Results → Evaluation Metrics:
          ├─ Precision@K (K=1,5,10)
          ├─ Recall@K
          ├─ NDCG@K
          ├─ MRR
          └─ MAP
```

**Metrics:**
- **Precision@K:** How many top-K results are relevant (87% target)
- **Recall@K:** Coverage of all relevant documents
- **NDCG:** Ranking quality with relevance grades
- **MRR:** Position of first relevant result
- **MAP:** Average precision across all queries

---

## Data Flow Diagram

### Document Upload Flow
```
1. User uploads document (PDF/image/text)
   ↓
2. Ingestion service processes file
   ↓
3. Document chunking with metadata
   ↓
4. Embeddings generated for each chunk
   ↓
5. Vectors added to FAISS index
   ↓
6. Metadata stored in database
   ↓
7. Confirmation sent to user
```

### Search Flow
```
1. User submits search query
   ↓
2. Query embedding generated
   ↓
3. FAISS similarity search (Top-50)
   ↓
4. Re-ranker scores results (Top-5)
   ↓
5. LLM generates contextual response
   ↓
6. Results with citations returned to UI
```

### Evaluation Flow
```
1. Load evaluation dataset (queries + ground truth)
   ↓
2. For each query:
      - Run search pipeline
      - Get ranked results
      - Compare with ground truth
      - Calculate metrics
   ↓
3. Aggregate metrics across dataset
   ↓
4. Generate evaluation report
   ↓
5. Display dashboard visualizations
```

---

## API Architecture

### FastAPI Routers

**1. Document Router** (`/documents`)
- `POST /documents/upload` - Upload new document
- `GET /documents/list` - List indexed documents
- `DELETE /documents/{id}` - Delete document
- `GET /documents/{id}` - Get document details

**2. Search Router** (`/search`)
- `POST /search` - Simple search query
- `POST /search/hybrid` - Hybrid (vector + keyword)
- `POST /search/advanced` - With filters and options

**3. Evaluation Router** (`/evaluate`)
- `POST /evaluate/metrics` - Calculate metrics on dataset
- `GET /evaluate/results` - Get evaluation results
- `POST /evaluate/benchmark` - Run benchmark
- `GET /evaluate/dashboard` - Dashboard data

**4. LLM Router** (`/llm`)
- `POST /llm/generate` - Generate response from context
- `POST /llm/stream` - Stream response

---

## Technology Choices & Justification

| Component | Technology | Reason |
|-----------|-----------|--------|
| Vector Store | FAISS | Fast, scalable, no server needed |
| Embeddings | HuggingFace/OpenAI | Pre-trained, high quality |
| Web Framework | FastAPI | Fast, modern, excellent for ML |
| Frontend | React | Interactive, responsive UI |
| LLM Orchestration | LangChain | Flexible, powerful abstractions |
| PDF Parsing | pdfplumber | Accurate text/table extraction |
| OCR | EasyOCR | Accurate multi-language support |
| Re-ranker | Cross-encoder | State-of-the-art for ranking |
| Evaluation | Manual metrics | Control over evaluation criteria |

---

## Scalability Considerations

### Current Design (MVP)
- Single-machine FAISS index
- SQLite for metadata
- In-memory embeddings cache
- Suitable for: 1K-10K documents

### Scaling to 100K+ Documents
- Distributed FAISS (GPU clusters)
- PostgreSQL for metadata
- Redis for caching
- Sharding by document type/source
- Batch processing with message queues

### Production Deployment
- Kubernetes orchestration
- API load balancing
- Database replication
- Vector store backups
- Monitoring and alerting

---

## Security Considerations

1. **Input Validation:** Validate file uploads (type, size)
2. **Rate Limiting:** Prevent abuse of search/evaluation APIs
3. **Authentication:** JWT tokens for production
4. **Data Privacy:** Encrypt sensitive documents
5. **API Security:** CORS, HTTPS, API keys

---

## Performance Targets

| Operation | Target Latency | Reasoning |
|-----------|----------------|-----------|
| Document upload | < 5s | User experience |
| Vector search | < 100ms | Real-time feel |
| Re-ranking | < 200ms | Top-K processing |
| LLM generation | < 2s | Streaming response |
| Full search→answer | < 3s | User patience |

---

## Error Handling & Recovery

```
┌─ Invalid File Format
├─ Out of Memory (embeddings)
├─ FAISS Index Corruption
├─ LLM API Failure
├─ OCR Failure (fallback to filename)
└─ Database Connection Loss
```

**Strategy:** Graceful degradation, informative error messages, automatic retries

---

This architecture is designed to be modular, scalable, and maintainable while achieving high performance and search quality.
