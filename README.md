# Multimodal RAG System

A production-ready Retrieval-Augmented Generation (RAG) pipeline that handles **text, images, and PDFs** with custom re-ranking and evaluation metrics.

## 🎯 Project Overview

This system combines:
- **LangChain** for orchestration and LLM integration
- **FAISS** for fast vector similarity search
- **FastAPI** for the backend API
- **React** for the frontend interface
- **Custom Re-ranker** for improved relevance ranking
- **Evaluation Metrics** (Precision@K, NDCG, MRR)

### Key Features
✅ Multi-modal document ingestion (PDF, images, text)
✅ Intelligent chunking strategy for documents
✅ Vector embeddings with LLaMA or GPT-4
✅ Hybrid search (vector + keyword)
✅ Custom neural re-ranker
✅ Evaluation framework with metrics
✅ REST API with FastAPI
✅ Interactive React frontend

## 📁 Project Structure

```
Multimodal_RAG_system/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Configuration settings
│   │   ├── routers/
│   │   │   ├── documents.py     # Document upload & management
│   │   │   ├── search.py        # Search endpoints
│   │   │   └── eval.py          # Evaluation endpoints
│   │   ├── services/
│   │   │   ├── ingestion.py     # Document processing
│   │   │   ├── embeddings.py    # Embedding generation
│   │   │   ├── vector_store.py  # FAISS operations
│   │   │   ├── llm.py           # LLM integration
│   │   │   ├── reranker.py      # Custom re-ranker
│   │   │   └── evaluation.py    # Evaluation metrics
│   │   ├── models/
│   │   │   └── schemas.py       # Pydantic schemas
│   │   └── utils/
│   │       ├── logging.py       # Logging setup
│   │       └── preprocessing.py # Text preprocessing
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── DocumentUpload.jsx
│   │   │   └── EvaluationDashboard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Search.jsx
│   │   │   └── Evaluation.jsx
│   │   ├── services/
│   │   │   └── api.js          # API client
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── Dockerfile
├── docs/
│   ├── ARCHITECTURE.md          # System design
│   ├── API_REFERENCE.md         # API documentation
│   ├── IMPLEMENTATION_GUIDE.md  # Step-by-step guide
│   ├── CHUNKING_STRATEGY.md     # Document chunking approach
│   └── EVALUATION_METRICS.md    # Evaluation framework
├── notebooks/
│   ├── 01_exploration.ipynb     # Data exploration
│   ├── 02_embeddings.ipynb      # Embedding analysis
│   └── 03_evaluation.ipynb      # Evaluation analysis
├── tests/
│   ├── test_ingestion.py
│   ├── test_reranker.py
│   └── test_evaluation.py
├── docker-compose.yml
├── .gitignore
└── BUILD_PLAN.md               # Detailed timeline & tasks
```

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 16+
- Git

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app/main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### API
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Frontend: http://localhost:3000

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
├─────────────────────────────────────────────────────────┤
│                    FastAPI Backend                       │
├──────────────────────────────────────────────────────────┤
│  Document     │  Embeddings   │  Search    │  LLM      │
│  Ingestion    │  Service      │  Engine    │ Integration│
├──────────────────────────────────────────────────────────┤
│              FAISS Vector Store (Local)                  │
├──────────────────────────────────────────────────────────┤
│         LangChain Orchestration Layer                    │
├──────────────────────────────────────────────────────────┤
│  PDF Parser  │  Image OCR   │  Text    │  Re-ranker    │
│              │              │ Chunking │  Evaluation    │
└──────────────────────────────────────────────────────────┘
```

## 🔄 RAG Pipeline Flow

1. **Document Ingestion** → Extract text from PDF/images/text
2. **Chunking** → Split documents into semantic chunks
3. **Embedding** → Generate vector embeddings
4. **Indexing** → Store in FAISS
5. **Query** → User submits query
6. **Retrieval** → FAISS returns top-K candidates
7. **Re-ranking** → Custom neural re-ranker scores results
8. **Generation** → LLM generates response with context
9. **Evaluation** → Score results against metrics

## 📈 Evaluation Metrics

- **Precision@K** - What fraction of top-K results are relevant
- **Recall@K** - What fraction of all relevant docs appear in top-K
- **NDCG (Normalized DCG)** - Ranking quality with relevance grades
- **MRR (Mean Reciprocal Rank)** - Position of first relevant result
- **MAP (Mean Average Precision)** - Average precision across queries

## 🛠️ Tech Stack

### Backend
- **FastAPI** - High-performance web framework
- **LangChain** - LLM orchestration
- **FAISS** - Vector similarity search
- **Pydantic** - Data validation
- **PyPDF2/pdfplumber** - PDF processing
- **Pillow/Tesseract** - Image processing & OCR
- **Scikit-learn** - ML utilities
- **HuggingFace Transformers** - Embeddings & re-ranker

### Frontend
- **React** - UI framework
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Query** - Data fetching

## 📋 Implementation Timeline

**Phase 1 (Week 1):** Backend setup & document ingestion
**Phase 2 (Week 2):** Embeddings & vector store
**Phase 3 (Week 3):** Search & re-ranker
**Phase 4 (Week 4):** LLM integration & evaluation
**Phase 5 (Week 5):** Frontend development
**Phase 6 (Week 6):** Integration testing & optimization

## 📚 Documentation

See the `docs/` folder for detailed guides:
- [Architecture Details](docs/ARCHITECTURE.md)
- [Implementation Guide](docs/IMPLEMENTATION_GUIDE.md)
- [API Reference](docs/API_REFERENCE.md)
- [Chunking Strategy](docs/CHUNKING_STRATEGY.md)
- [Evaluation Framework](docs/EVALUATION_METRICS.md)

## 🤝 Contributing

See BUILD_PLAN.md for detailed tasks and milestones.

## 📄 License

MIT License
