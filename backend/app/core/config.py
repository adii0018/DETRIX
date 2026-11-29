"""DETRIX Application Configuration.

Uses Pydantic Settings (v2) to parse and validate environment variables
with .env support.
"""

from functools import lru_cache
from typing import Optional
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration for DETRIX backend."""

    # Environment & Server
    ENV: str = Field(default="development", description="Environment: development, test, production")
    DEBUG: bool = Field(default=True, description="Enable debug logging and OpenAPI docs")
    DEMO_MODE: bool = Field(
        default=True,
        description="Explicit demo mode with synthetic fixtures when live services are unavailable. "
                    "When enabled, all responses and events MUST carry 'synthetic': true.",
    )
    API_PREFIX: str = Field(default="/api/v1", description="Global API prefix")
    HOST: str = Field(default="0.0.0.0", description="Server bind host")
    PORT: int = Field(default=8000, description="Server bind port")

    # CORS Configuration
    CORS_ORIGINS: str = Field(
        default="http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173",
        description="Comma-separated allowed CORS origins",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        """Return parsed list of CORS origins."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    # MongoDB Atlas
    MONGODB_URL: str = Field(default="mongodb://localhost:27017", description="Mongo connection string")
    MONGODB_DB_NAME: str = Field(default="detrix", description="Primary Mongo database name")
    MONGODB_TIMEOUT_MS: int = Field(default=5000, description="Connection timeout in milliseconds")

    # TigerGraph Savanna / TG Cloud
    TIGERGRAPH_HOST: str = Field(default="http://localhost", description="TigerGraph host address")
    TIGERGRAPH_REST_PORT: int = Field(default=9000, description="TigerGraph REST++ port")
    TIGERGRAPH_GRAPH_NAME: str = Field(default="FraudNet", description="Target graph name")
    TIGERGRAPH_USERNAME: str = Field(default="tigergraph", description="TigerGraph username")
    TIGERGRAPH_PASSWORD: str = Field(default="tigergraph", description="TigerGraph password")
    TIGERGRAPH_SECRET: Optional[str] = Field(default=None, description="TigerGraph secret for token generation")
    TIGERGRAPH_API_TOKEN: Optional[str] = Field(default=None, description="TigerGraph API token")
    TIGERGRAPH_TIMEOUT_SECONDS: int = Field(default=15, description="TigerGraph REST query timeout in seconds")
    TIGERGRAPH_MAX_RETRIES: int = Field(default=3, description="Maximum retry attempts on transient network errors")

    # Security & Auth
    JWT_SECRET_KEY: str = Field(
        default="detrix-super-secret-key-for-development-mode-min-32-chars",
        description="Cryptographic secret key for signing JWT tokens",
    )
    JWT_ALGORITHM: str = Field(default="HS256", description="JWT algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60, description="Access token lifetime in minutes")
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7, description="Refresh token lifetime in days")
    COOKIE_SAMESITE: str = Field(
        default="lax",
        description="Cookie SameSite policy ('lax' for same-origin/dev, 'none' for cross-origin Vercel->Render)",
    )

    @property
    def effective_cookie_samesite(self) -> str:
        """Use 'none' in production for cross-origin Vercel->Render cookies unless overridden."""
        if self.ENV == "production" and self.COOKIE_SAMESITE == "lax":
            return "none"
        return self.COOKIE_SAMESITE

    @property
    def effective_cookie_secure(self) -> bool:
        """Cookies with SameSite=None or production mode must be marked Secure."""
        return self.ENV == "production" or not self.DEBUG or self.effective_cookie_samesite == "none"

    # LLM & RAG
    LLM_PROVIDER: str = Field(default="anthropic", description="LLM provider: anthropic, openai, gemini")
    ANTHROPIC_API_KEY: Optional[str] = Field(default=None, description="Anthropic API key")
    CHROMA_PERSIST_DIRECTORY: str = Field(default="./chroma_db", description="ChromaDB vector store storage path")

    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )


@lru_cache()
def get_settings() -> Settings:
    """Return a cached Settings singleton."""
    return Settings()
