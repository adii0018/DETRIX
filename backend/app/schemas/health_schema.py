"""Health check response models for DETRIX."""

from datetime import datetime
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field


class ComponentHealth(BaseModel):
    """Health status details of a downstream subsystem."""

    status: str = Field(..., description="'healthy', 'degraded', or 'unhealthy'")
    latency_ms: Optional[float] = Field(default=None, description="Response time in milliseconds")
    details: Dict[str, Any] = Field(default_factory=dict, description="Subsystem operational attributes")
    error: Optional[str] = Field(default=None, description="Error message if unhealthy")
    synthetic: bool = Field(default=False, description="Whether operating via synthetic fixtures")


class HealthResponse(BaseModel):
    """Overall system health payload."""

    status: str = Field(..., description="'healthy', 'degraded', or 'unhealthy'")
    version: str = Field(default="1.0.0", description="Backend service version")
    environment: str = Field(..., description="Operating environment: development, test, production")
    demo_mode: bool = Field(..., description="Whether DEMO_MODE is active")
    timestamp: datetime = Field(..., description="UTC timestamp of the health check")
    components: Dict[str, ComponentHealth] = Field(
        ...,
        description="Health states for MongoDB, TigerGraph, and other subsystems",
    )
