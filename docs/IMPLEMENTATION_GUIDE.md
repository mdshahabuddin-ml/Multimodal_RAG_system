# Implementation Guide: Multimodal RAG System

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 16+
- Git
- Docker (optional, for containerized setup)

### Option 1: Local Development Setup

#### Backend Setup
```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Run the backend
python app/main.py
```

Backend will be available at: http://localhost:8000
API Documentation: http://localhost:8000/docs

#### Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will be available at: http://localhost:3000

### Option 2: Docker Setup
```bash
# Build and run with Docker Compose
docker-compose up -d

# Check logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down
```

---

## Phase-by-Phase Implementation

### Phase 1: Document Ingestion (Weeks 1-2)

**Goal:** Build document processing pipeline for PDF, images, and text files

#### Step 1.1: PDF Processing
**File:** `backend/app/services/ingestion.py`

```python
from PyPDF2 import PdfReader
import pdfplumber

class PDFProcessor:
    @staticmethod
    def extract_text(pdf_path: str) -> str:
        """Extract text from PDF"""
        with pdfplumber.open(pdf_path) as pdf:
            text = ""
            for page in pdf.pages:
                text += page.extract_text()
        return text
    
    @staticmethod
    def extract_with_metadata(pdf_path: str) -> List[Dict]:
        """Extract text with page numbers and metadata"""
        chunks = []
        with pdfplumber.open(pdf_path) as pdf:
            for page_num, page in enumerate(pdf.pages):
                text = page.extract_text()
                chunks.append({
                    'text': text,
                    'page_number': page_num + 1,
                    'source': pdf_path
                })
        return chunks
```

#### Step 1.2: Image OCR
**File:** `backend/app/services/ingestion.py`

```python
import easyocr

class ImageProcessor:
    def __init__(self):
        self.reader = easyocr.Reader(['en'])
    
    def extract_text(self, image_path: str) -> str:
        """Extract text from image using OCR"""
        results = self.reader.readtext(image_path)
        text = '\n'.join([result[1] for result in results])
        return text
```

#### Step 1.3: Text File Processing
```python
class TextProcessor:
    @staticmethod
    def process_file(text_path: str) -> str:
        """Process plain text or markdown files"""
        with open(text_path, 'r', encoding='utf-8') as f:
            return f.read()
```

#### Step 1.4: Document Chunking
**File:** `backend/app/utils/preprocessing.py`

```python
from typing import List, Dict

class DocumentChunker:
    def __init__(self, chunk_size: int = 512, overlap: int = 50):
        self.chunk_size = chunk_size
        self.overlap = overlap
    
    def chunk_text(self, text: str, metadata: Dict) -> List[Dict]:
        """
        Split text into chunks with overlap
        
        Args:
            text: Full document text
            metadata: Document metadata (source, page, etc.)
        
        Returns:
            List of chunks with metadata
        """
        words = text.split()
        chunks = []
        
        for i in range(0, len(words), self.chunk_size - self.overlap):
            chunk_words = words[i:i + self.chunk_size]
            chunk_text = ' '.join(chunk_words)
            
            chunks.append({
                'text': chunk_text,
                'chunk_index': len(chunks),
                **metadata
            })
        
        return chunks
```

### Phase 2: Embeddings & Vector Store (Weeks 3-4)

#### Step 2.1: Embedding Service
**File:** `backend/app/services/embeddings.py`

```python
from sentence_transformers import SentenceTransformer
import numpy as np

class EmbeddingService:
    def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2"):
        self.model = SentenceTransformer(model_name)
        self.model_name = model_name
    
    def embed_text(self, texts: List[str]) -> np.ndarray:
        """Generate embeddings for texts"""
        embeddings = self.model.encode(texts, batch_size=32, show_progress_bar=True)
        return embeddings
    
    def embed_single(self, text: str) -> np.ndarray:
        """Generate embedding for a single text"""
        return self.model.encode([text])[0]
```

#### Step 2.2: FAISS Vector Store
**File:** `backend/app/services/vector_store.py`

```python
import faiss
import numpy as np
from typing import List, Tuple

class FAISSVectorStore:
    def __init__(self, embedding_dim: int = 384):
        self.dimension = embedding_dim
        self.index = faiss.IndexFlatL2(embedding_dim)
        self.metadata = []  # Store metadata separately
    
    def add_vectors(self, vectors: np.ndarray, metadata: List[Dict]):
        """Add vectors to index"""
        faiss.normalize_L2(vectors)
        self.index.add(vectors)
        self.metadata.extend(metadata)
    
    def search(self, query_vector: np.ndarray, k: int = 5) -> List[Tuple[int, float]]:
        """Search for similar vectors"""
        faiss.normalize_L2(query_vector)
        distances, indices = self.index.search(query_vector, k)
        return list(zip(indices[0], distances[0]))
    
    def save_index(self, path: str):
        """Save index to disk"""
        faiss.write_index(self.index, path)
    
    def load_index(self, path: str):
        """Load index from disk"""
        self.index = faiss.read_index(path)
```

### Phase 3: Search & Re-ranking (Weeks 5-6)

#### Step 3.1: Search Implementation
**File:** `backend/app/services/search.py`

```python
class SearchService:
    def __init__(self, embedding_service, vector_store, reranker=None):
        self.embedding_service = embedding_service
        self.vector_store = vector_store
        self.reranker = reranker
    
    def search(self, query: str, top_k: int = 5) -> List[Dict]:
        """
        Search for documents
        
        1. Embed query
        2. Search FAISS index
        3. Retrieve metadata
        4. Optionally re-rank
        """
        # Embed query
        query_embedding = self.embedding_service.embed_single(query)
        
        # Search
        results = self.vector_store.search(query_embedding.reshape(1, -1), k=top_k*2)
        
        # Rerank if available
        if self.reranker:
            results = self.reranker.rerank(query, results)
        
        return results[:top_k]
```

#### Step 3.2: Custom Re-ranker
**File:** `backend/app/services/reranker.py`

```python
from sentence_transformers import CrossEncoder

class Reranker:
    def __init__(self, model_name: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"):
        self.model = CrossEncoder(model_name)
    
    def rerank(self, query: str, candidates: List[Dict]) -> List[Dict]:
        """
        Re-rank candidates using cross-encoder
        
        Args:
            query: Search query
            candidates: Initial retrieved candidates
        
        Returns:
            Re-ranked candidates
        """
        # Get candidate texts
        candidate_texts = [c['text'] for c in candidates]
        
        # Score pairs
        scores = self.model.predict([[query, text] for text in candidate_texts])
        
        # Sort by score
        ranked = sorted(
            zip(candidates, scores),
            key=lambda x: x[1],
            reverse=True
        )
        
        return [c[0] for c in ranked]
```

### Phase 4: LLM Integration (Weeks 7-8)

#### Step 4.1: RAG Chain
**File:** `backend/app/services/llm.py`

```python
from langchain.chat_models import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain.schema.runnable import RunnablePassthrough

class RAGChain:
    def __init__(self, llm_model: str = "gpt-3.5-turbo"):
        self.llm = ChatOpenAI(model_name=llm_model, temperature=0.7)
        self._setup_prompt()
    
    def _setup_prompt(self):
        """Setup RAG prompt template"""
        template = """Answer the question based on the provided context.

Context:
{context}

Question: {question}

Answer:"""
        
        self.prompt = ChatPromptTemplate.from_template(template)
    
    def generate(self, query: str, context: List[str]) -> str:
        """
        Generate answer using LLM with retrieved context
        """
        context_text = "\n\n".join(context)
        
        chain = (
            {"context": RunnablePassthrough(), "question": RunnablePassthrough()}
            | self.prompt
            | self.llm
        )
        
        result = chain.invoke({"context": context_text, "question": query})
        return result.content
```

#### Step 4.2: Evaluation Metrics
**File:** `backend/app/services/evaluation.py`

```python
from sklearn.metrics import ndcg_score, average_precision_score
import numpy as np

class EvaluationMetrics:
    @staticmethod
    def precision_at_k(retrieved: List[int], relevant: List[int], k: int) -> float:
        """Calculate Precision@K"""
        retrieved_k = set(retrieved[:k])
        relevant_set = set(relevant)
        hits = len(retrieved_k & relevant_set)
        return hits / k if k > 0 else 0.0
    
    @staticmethod
    def recall_at_k(retrieved: List[int], relevant: List[int], k: int) -> float:
        """Calculate Recall@K"""
        retrieved_k = set(retrieved[:k])
        relevant_set = set(relevant)
        hits = len(retrieved_k & relevant_set)
        return hits / len(relevant_set) if len(relevant_set) > 0 else 0.0
    
    @staticmethod
    def ndcg_at_k(scores: List[float], relevant: List[int], k: int) -> float:
        """Calculate NDCG@K"""
        y_true = [1 if i in relevant else 0 for i in range(len(scores))]
        y_scores = scores[:k]
        y_true = y_true[:k]
        return ndcg_score([y_true], [y_scores])
    
    @staticmethod
    def mrr(retrieved: List[int], relevant: List[int]) -> float:
        """Calculate Mean Reciprocal Rank"""
        for rank, doc_id in enumerate(retrieved, 1):
            if doc_id in relevant:
                return 1.0 / rank
        return 0.0
    
    @staticmethod
    def map_score(retrieved: List[int], relevant: List[int]) -> float:
        """Calculate Mean Average Precision"""
        ap = 0.0
        hits = 0
        for rank, doc_id in enumerate(retrieved, 1):
            if doc_id in relevant:
                hits += 1
                ap += hits / rank
        return ap / len(relevant) if len(relevant) > 0 else 0.0
```

---

## Database Schema

### Chunks Table
```sql
CREATE TABLE chunks (
    id INTEGER PRIMARY KEY,
    document_id TEXT NOT NULL,
    chunk_index INTEGER,
    text TEXT NOT NULL,
    page_number INTEGER,
    source_file TEXT,
    created_at TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id)
);
```

### Documents Table
```sql
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    file_type TEXT,
    num_chunks INTEGER,
    upload_date TIMESTAMP,
    file_size_mb FLOAT,
    status TEXT,
    created_at TIMESTAMP
);
```

---

## Testing

### Unit Tests
```bash
# Run backend tests
cd backend
pytest tests/

# Run with coverage
pytest --cov=app tests/
```

### Integration Tests
```bash
# Test search pipeline
pytest tests/test_search.py -v

# Test evaluation metrics
pytest tests/test_evaluation.py -v
```

---

## Deployment

### Production Checklist
- [ ] Environment variables configured (.env)
- [ ] Database initialized and migrated
- [ ] FAISS indexes built and validated
- [ ] API endpoints tested
- [ ] Frontend built and optimized
- [ ] Docker images created
- [ ] Docker Compose tested
- [ ] Logging and monitoring configured
- [ ] Security hardened (API keys, CORS, etc.)

### Deploy with Docker
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## Troubleshooting

### Common Issues

**1. CUDA Out of Memory**
- Reduce embedding batch size in config
- Use smaller embedding model

**2. FAISS Index Corruption**
- Rebuild index from backup
- Clear cache and restart

**3. OCR Fails on Images**
- Check Tesseract is installed
- Try image preprocessing (contrast, brightness)
- Use EasyOCR as fallback

**4. API Timeouts**
- Increase timeout in frontend config
- Optimize search/embedding latency
- Scale horizontally with load balancer

---

## Next Steps

1. **Week 1:** Implement document ingestion
2. **Week 2:** Build embeddings and vector store
3. **Week 3:** Implement search and re-ranker
4. **Week 4:** Add LLM integration and evaluation
5. **Week 5:** Develop React frontend
6. **Week 6:** Testing, optimization, and deployment

Good luck! 🚀
