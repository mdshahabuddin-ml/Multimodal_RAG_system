# API Reference: Multimodal RAG System

Base URL: `http://localhost:8000/api/v1`

## Health Check

### Get System Status
```
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "version": "0.1.0",
  "environment": "development"
}
```

---

## Document Management

### Upload Document
```
POST /documents/upload
Content-Type: multipart/form-data

file: <binary file data>
```

**Response:**
```json
{
  "document_id": "uuid-string",
  "filename": "document.pdf",
  "num_chunks": 45,
  "status": "processing",
  "message": "Document uploaded successfully. Processing in background..."
}
```

**Supported Types:**
- PDF (.pdf)
- Images (.png, .jpg, .jpeg)
- Text (.txt, .md)

**Max Size:** 50MB

---

### List Documents
```
GET /documents/list?skip=0&limit=10
```

**Response:**
```json
{
  "total": 5,
  "documents": [
    {
      "document_id": "doc-1",
      "filename": "sample.pdf",
      "file_type": "pdf",
      "num_chunks": 45,
      "upload_date": "2024-01-15T10:30:00Z",
      "file_size_mb": 2.5,
      "status": "indexed"
    }
  ],
  "skip": 0,
  "limit": 10
}
```

---

### Get Document Details
```
GET /documents/{document_id}
```

**Response:**
```json
{
  "document_id": "doc-1",
  "filename": "sample.pdf",
  "file_type": "pdf",
  "num_chunks": 45,
  "upload_date": "2024-01-15T10:30:00Z",
  "file_size_mb": 2.5,
  "status": "indexed"
}
```

---

### Delete Document
```
DELETE /documents/{document_id}
```

**Response:**
```json
{
  "status": "deleted",
  "document_id": "doc-1",
  "message": "Document successfully deleted"
}
```

---

## Search Operations

### Semantic Search
```
POST /search/semantic

{
  "query": "What is climate change?",
  "top_k": 5,
  "include_scores": true,
  "filters": null
}
```

**Response:**
```json
{
  "query": "What is climate change?",
  "num_results": 5,
  "total_retrieved": 10,
  "results": [
    {
      "rank": 1,
      "chunk_text": "Climate change refers to long-term shifts in global temperatures...",
      "relevance_score": 0.92,
      "document_id": "doc-1",
      "source_file": "climate-guide.pdf",
      "page_number": 5,
      "metadata": {
        "chunk_index": 12,
        "extracted_date": "2024-01-15"
      }
    },
    {
      "rank": 2,
      "chunk_text": "Global warming is primarily caused by human activities...",
      "relevance_score": 0.88,
      "document_id": "doc-2",
      "source_file": "environment.txt",
      "page_number": null,
      "metadata": {}
    }
  ],
  "processing_time_ms": 65.4,
  "model_used": "text-embedding-ada-002"
}
```

---

### Hybrid Search
```
POST /search/hybrid

{
  "query": "climate change impact",
  "top_k": 5,
  "vector_weight": 0.7,
  "keyword_weight": 0.3
}
```

**Response:** Same as semantic search

**Weights Note:**
- `vector_weight + keyword_weight` should equal 1.0
- Vector search: semantic similarity
- Keyword search: BM25 term matching
- Higher vector_weight: More semantic focus
- Higher keyword_weight: More exact term matching

---

### Advanced Search
```
POST /search/advanced

{
  "query": "machine learning tutorial",
  "top_k": 10,
  "filters": {
    "file_type": "pdf",
    "source": "textbooks"
  },
  "include_reranked": true
}
```

**Query Syntax:**
- `source:filename` - Filter by filename
- `type:pdf|image|text` - Filter by type
- `date>2024-01-01` - Date filtering

---

### Re-ranked Search
```
POST /search/reranked

{
  "query": "best practices in software engineering",
  "top_k": 5,
  "include_scores": true
}
```

**Note:** Internally retrieves top-50 candidates and re-ranks to top-5

**Response:** Same as semantic search but with improved Precision@K

---

### Query Suggestions
```
GET /search/suggestions?q=climate&limit=5
```

**Response:**
```json
{
  "query": "climate",
  "suggestions": [
    "climate change",
    "climate science",
    "climate policy",
    "climate models",
    "climate impacts"
  ]
}
```

---

## Evaluation Endpoints

### Calculate Metrics
```
POST /evaluation/metrics

{
  "dataset_id": "dataset-1",
  "use_reranker": true,
  "num_queries": null
}
```

**Response:**
```json
{
  "precision_at_1": 0.95,
  "precision_at_5": 0.87,
  "precision_at_10": 0.80,
  "recall_at_5": 0.85,
  "recall_at_10": 0.92,
  "ndcg_at_5": 0.75,
  "ndcg_at_10": 0.78,
  "mrr": 0.80,
  "map": 0.78
}
```

---

### Run Full Evaluation
```
POST /evaluation/run

{
  "dataset_id": "dataset-1",
  "use_reranker": true,
  "num_queries": 100
}
```

**Response:**
```json
{
  "evaluation_id": "eval-uuid",
  "dataset_id": "dataset-1",
  "timestamp": "2024-01-15T10:30:00Z",
  "metrics": {
    "precision_at_5": 0.87,
    "ndcg_at_5": 0.75,
    "mrr": 0.80,
    "map": 0.78
  },
  "num_queries_evaluated": 100,
  "queries_evaluated": ["q001", "q002", "q003", ...]
}
```

---

### Create Evaluation Dataset
```
POST /evaluation/datasets

{
  "name": "Custom Dataset",
  "queries": [
    {
      "query_id": "q001",
      "query_text": "What is machine learning?",
      "relevant_doc_ids": ["doc-1", "doc-5", "doc-9"],
      "relevance_grades": {
        "doc-1": 5,
        "doc-5": 4,
        "doc-9": 3
      }
    }
  ]
}
```

**Response:**
```json
{
  "dataset_id": "dataset-uuid",
  "dataset_name": "Custom Dataset",
  "num_queries": 1,
  "queries": [...],
  "created_date": "2024-01-15T10:30:00Z"
}
```

---

### List Evaluation Datasets
```
GET /evaluation/datasets?skip=0&limit=10
```

**Response:**
```json
{
  "total": 3,
  "datasets": [
    {
      "dataset_id": "dataset-1",
      "dataset_name": "MS MARCO (1K subset)",
      "num_queries": 1000,
      "created_date": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### Get Evaluation Results
```
GET /evaluation/results/{evaluation_id}
```

**Response:**
```json
{
  "evaluation_id": "eval-uuid",
  "dataset_id": "dataset-1",
  "timestamp": "2024-01-15T10:30:00Z",
  "metrics": {...},
  "num_queries_evaluated": 100,
  "per_query_results": [
    {
      "query_id": "q001",
      "precision_at_5": 1.0,
      "recall_at_10": 0.75,
      "ndcg_at_5": 0.85,
      "mrr": 1.0,
      "map": 0.9
    }
  ]
}
```

---

### Dashboard Data
```
GET /evaluation/dashboard
```

**Response:**
```json
{
  "latest_metrics": {
    "precision_at_5": 0.87,
    "ndcg_at_5": 0.75,
    "mrr": 0.80,
    "map": 0.78
  },
  "metrics_history": [
    {
      "date": "2024-01-15",
      "precision_at_5": 0.85,
      "ndcg_at_5": 0.73,
      "mrr": 0.78,
      "map": 0.76
    }
  ],
  "system_performance": {
    "total_documents": 150,
    "total_queries": 5000,
    "avg_search_latency_ms": 65.5,
    "uptime_hours": 168
  }
}
```

---

### Run Benchmark
```
POST /evaluation/benchmark?dataset_id=dataset-1
```

**Response:**
```json
{
  "benchmark_id": "bench-uuid",
  "dataset_id": "dataset-1",
  "timestamp": "2024-01-15T10:30:00Z",
  "results": [
    {
      "configuration": "Vector only",
      "precision_at_5": 0.75,
      "ndcg_at_5": 0.68,
      "processing_time_ms": 50
    },
    {
      "configuration": "Hybrid search",
      "precision_at_5": 0.80,
      "ndcg_at_5": 0.72,
      "processing_time_ms": 60
    },
    {
      "configuration": "With re-ranker",
      "precision_at_5": 0.87,
      "ndcg_at_5": 0.75,
      "processing_time_ms": 150
    }
  ]
}
```

---

### Get Sample Datasets
```
GET /evaluation/sample-datasets
```

**Response:**
```json
{
  "sample_datasets": [
    {
      "name": "MS MARCO (1K subset)",
      "description": "1000 queries from MS MARCO dataset",
      "num_queries": 1000,
      "download_url": "/api/v1/evaluation/datasets/ms-marco-1k"
    },
    {
      "name": "Natural Questions (500 subset)",
      "description": "500 QA pairs from Natural Questions",
      "num_queries": 500,
      "download_url": "/api/v1/evaluation/datasets/nq-500"
    }
  ]
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "detail": "Document not found",
  "error_code": "DOC_NOT_FOUND",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Common Status Codes
- `200` - Success
- `400` - Bad request (invalid parameters)
- `404` - Not found (document, dataset, etc.)
- `422` - Validation error
- `500` - Server error

---

## Rate Limiting

Current limits (adjust in production):
- Search: 100 requests/minute
- Upload: 20 requests/minute
- Evaluation: 10 requests/minute

---

## Authentication (Future)

When deploying to production, add JWT authentication:
```
Authorization: Bearer <jwt_token>
```

---

## Example Usage

### Python with Requests
```python
import requests

BASE_URL = "http://localhost:8000/api/v1"

# Search
response = requests.post(
    f"{BASE_URL}/search/semantic",
    json={"query": "machine learning", "top_k": 5}
)
results = response.json()

# Evaluate
response = requests.post(
    f"{BASE_URL}/evaluation/metrics",
    json={"dataset_id": "dataset-1", "use_reranker": True}
)
metrics = response.json()
```

### JavaScript/Fetch
```javascript
const BASE_URL = "http://localhost:8000/api/v1";

// Search
const response = await fetch(`${BASE_URL}/search/semantic`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: "machine learning",
    top_k: 5
  })
});
const results = await response.json();
```

---

## WebSocket Support (Future)

For streaming responses:
```
WS ws://localhost:8000/ws/search?query=...
```

Message format:
```json
{
  "type": "chunk_received",
  "chunk": {...},
  "progress": "33%"
}
```

---

For complete documentation, see the interactive Swagger UI at:
**http://localhost:8000/docs**
