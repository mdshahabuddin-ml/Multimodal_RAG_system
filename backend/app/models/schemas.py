"""
Pydantic models and schemas for request/response validation
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


# ==================== Document Models ====================

class DocumentMetadata(BaseModel):
    """Metadata for a document"""
    source_file: str
    file_type: str  # pdf, image, text
    num_pages: Optional[int] = None
    upload_date: datetime
    file_size_mb: float


class ChunkMetadata(BaseModel):
    """Metadata for a chunk"""
    document_id: str
    chunk_index: int
    page_number: Optional[int] = None
    source_file: str


class DocumentUploadResponse(BaseModel):
    """Response when uploading a document"""
    document_id: str
    filename: str
    num_chunks: int
    status: str
    message: str


class DocumentInfo(BaseModel):
    """Information about an indexed document"""
    document_id: str
    filename: str
    file_type: str
    num_chunks: int
    upload_date: datetime
    file_size_mb: float
    status: str


# ==================== Search Models ====================

class SearchResult(BaseModel):
    """A single search result"""
    rank: int
    chunk_text: str
    relevance_score: float  # 0-1
    document_id: str
    source_file: str
    page_number: Optional[int] = None
    metadata: Dict[str, Any]


class SearchRequest(BaseModel):
    """Search query request"""
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=100)
    include_scores: bool = True
    filters: Optional[Dict[str, Any]] = None


class SearchResponse(BaseModel):
    """Search response"""
    query: str
    num_results: int
    total_retrieved: int
    results: List[SearchResult]
    processing_time_ms: float
    model_used: str


class HybridSearchRequest(BaseModel):
    """Hybrid search request (vector + keyword)"""
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=100)
    vector_weight: float = Field(default=0.7, ge=0.0, le=1.0)
    keyword_weight: float = Field(default=0.3, ge=0.0, le=1.0)


# ==================== RAG/LLM Models ====================

class RAGRequest(BaseModel):
    """Request for RAG response generation"""
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=5, ge=1, le=20)
    use_reranker: bool = True
    stream: bool = False


class RAGResponse(BaseModel):
    """Response from RAG system"""
    query: str
    answer: str
    sources: List[SearchResult]
    model_used: str
    processing_time_ms: float
    confidence: Optional[float] = None


# ==================== Evaluation Models ====================

class EvaluationQuery(BaseModel):
    """A query with ground truth for evaluation"""
    query_id: str
    query_text: str
    relevant_doc_ids: List[str]
    relevance_grades: Optional[Dict[str, int]] = None  # doc_id -> grade


class EvaluationDataset(BaseModel):
    """Evaluation dataset"""
    dataset_id: str
    dataset_name: str
    num_queries: int
    queries: List[EvaluationQuery]
    created_date: datetime


class EvaluationMetrics(BaseModel):
    """Evaluation metrics for a set of results"""
    precision_at_1: float
    precision_at_5: float
    precision_at_10: float
    recall_at_5: float
    recall_at_10: float
    ndcg_at_5: float
    ndcg_at_10: float
    mrr: float  # Mean Reciprocal Rank
    map: float  # Mean Average Precision


class EvaluationRequest(BaseModel):
    """Request to evaluate system on a dataset"""
    dataset_id: str
    use_reranker: bool = True
    num_queries: Optional[int] = None  # If None, evaluate all


class EvaluationResult(BaseModel):
    """Result of evaluation on a dataset"""
    evaluation_id: str
    dataset_id: str
    timestamp: datetime
    metrics: EvaluationMetrics
    num_queries_evaluated: int
    queries_evaluated: List[str]


# ==================== Error Models ====================

class ErrorResponse(BaseModel):
    """Standard error response"""
    detail: str
    error_code: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
