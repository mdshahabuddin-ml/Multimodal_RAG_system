"""
Configuration management for the RAG system
"""

from pydantic_settings import BaseSettings
from typing import List
import os
from pathlib import Path

# Get project root
BASE_DIR = Path(__file__).parent.parent.parent


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables
    """
    
    # API Configuration
    api_version: str = "0.1.0"
    host: str = os.getenv("HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", "8000"))
    debug: bool = os.getenv("DEBUG", "True").lower() == "true"
    environment: str = os.getenv("ENVIRONMENT", "development")
    
    # CORS Configuration
    cors_origins: List[str] = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
    ]
    
    # Document Processing
    max_upload_size_mb: int = 50
    allowed_file_types: List[str] = ["pdf", "png", "jpg", "jpeg", "txt", "md"]
    chunk_size: int = 512  # tokens
    chunk_overlap: int = 50  # tokens
    
    # Embedding Configuration
    embedding_model: str = os.getenv(
        "EMBEDDING_MODEL",
        "sentence-transformers/all-MiniLM-L6-v2"  # Fast, good for MVP
    )
    embedding_batch_size: int = 32
    embedding_cache_size: int = 10000  # Number of embeddings to cache
    
    # Vector Store (FAISS)
    vector_store_path: str = str(BASE_DIR / "data" / "vector_store")
    index_type: str = "Flat"  # Options: Flat, IVF, HNSW
    
    # Re-ranker Configuration
    reranker_model: str = os.getenv(
        "RERANKER_MODEL",
        "cross-encoder/ms-marco-MiniLM-L-6-v2"
    )
    reranker_threshold: float = 0.0  # Minimum score to include
    top_k_reranked: int = 5  # Top-K results after reranking
    
    # Search Configuration
    search_top_k: int = 10  # Initial retrieval from FAISS
    hybrid_search_enabled: bool = True
    bm25_weight: float = 0.3  # Weight for keyword search in hybrid
    vector_weight: float = 0.7  # Weight for vector search in hybrid
    
    # LLM Configuration
    llm_provider: str = os.getenv("LLM_PROVIDER", "openai")  # openai, huggingface, local
    llm_model: str = os.getenv("LLM_MODEL", "gpt-3.5-turbo")
    llm_temperature: float = 0.7
    llm_max_tokens: int = 1024
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    
    # Database Configuration
    database_url: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{BASE_DIR}/data/rag_system.db"
    )
    
    # Paths
    data_dir: str = str(BASE_DIR / "data")
    uploads_dir: str = str(BASE_DIR / "data" / "uploads")
    logs_dir: str = str(BASE_DIR / "logs")
    
    # Logging
    log_level: str = os.getenv("LOG_LEVEL", "INFO")
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Create global settings instance
settings = Settings()

# Create necessary directories
for directory in [settings.data_dir, settings.uploads_dir, settings.logs_dir, settings.vector_store_path]:
    os.makedirs(directory, exist_ok=True)
