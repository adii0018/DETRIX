"""Deterministic Bayesian Noisy-OR Confidence Scoring Engine for DETRIX.

Implements the canonical Noisy-OR formulation:
    P(fraud) = 1 - (1 - p0) * PRODUCT_i (1 - w_i * e_i)

Where:
    - p0 in [0, 1): Prior probability of fraud.
    - e_i in {0, 1}: Binary indicator whether evidence item i is present.
    - w_i in [0, 1]: Configurable causal power / weight of evidence item i.

Adheres strictly to Non-negotiable Rule 1:
"The LLM plans and explains. It NEVER computes the confidence score. Python does."
"""

from typing import Any, Dict, List, Optional, Union
from pydantic import BaseModel, Field


class EvidenceInput(BaseModel):
    """Input evidence item for Noisy-OR calculation."""

    name: str = Field(..., description="Unique evidence name, e.g. shared_device, circular_flow")
    present: bool = Field(..., description="Whether evidence was positively detected (e_i in {0, 1})")
    weight: float = Field(..., ge=0.0, le=1.0, description="Configurable weight/causal strength w_i in [0, 1]")
    source_query_ref: Optional[Dict[str, Any]] = Field(
        default=None,
        description="GSQL query provenance metadata (query_name, params, timestamp, result_ref)",
    )


class NoisyOrItemBreakdown(BaseModel):
    """Detailed analytical breakdown of a single evidence item's contribution."""

    name: str = Field(..., description="Evidence name")
    present: bool = Field(..., description="Whether evidence is present (0 or 1)")
    weight: float = Field(..., description="Weight w_i applied")
    contribution: float = Field(
        ...,
        description="Marginal increase in fraud probability contributed by this evidence: P(all) - P(all \\ {i})",
    )
    source_query_ref: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Audit trace link to GSQL execution",
    )


class NoisyOrBreakdown(BaseModel):
    """Complete, auditable Noisy-OR calculation result."""

    prior: float = Field(..., ge=0.0, lt=1.0, description="Baseline prior probability p0")
    items: List[NoisyOrItemBreakdown] = Field(..., description="Per-item contribution breakdown")
    final_confidence: float = Field(..., ge=0.0, le=1.0, description="Computed fraud probability P(fraud)")
    engine_version: str = Field(default="noisy-or-v1.0", description="Engine version identifier")


def compute_noisy_or(
    prior: float,
    evidence_items: List[Union[EvidenceInput, Dict[str, Any]]],
    engine_version: str = "noisy-or-v1.0",
) -> NoisyOrBreakdown:
    """Calculate deterministic fraud probability via Bayesian Noisy-OR.

    Pure, side-effect-free function with strict input validation.

    Formula:
        P(fraud) = 1 - (1 - p0) * PRODUCT_i (1 - w_i * e_i)

    Raises:
        ValueError: If prior or any weight is out of valid bounds, or if inputs are malformed.
    """
    # 1. Validate prior
    if not isinstance(prior, (int, float)):
        raise ValueError(f"Prior must be a numeric float, got {type(prior).__name__}")
    if prior < 0.0 or prior >= 1.0:
        raise ValueError(f"Prior probability p0 must be in [0, 1), got {prior}")

    # 2. Normalize and validate evidence items
    validated_items: List[EvidenceInput] = []
    for idx, item in enumerate(evidence_items):
        if isinstance(item, dict):
            try:
                item_obj = EvidenceInput(**item)
            except Exception as exc:
                raise ValueError(f"Invalid evidence item at index {idx}: {exc}") from exc
        elif isinstance(item, EvidenceInput):
            item_obj = item
        else:
            raise ValueError(f"Expected EvidenceInput or dict at index {idx}, got {type(item).__name__}")

        if item_obj.weight < 0.0 or item_obj.weight > 1.0:
            raise ValueError(
                f"Weight for '{item_obj.name}' must be in [0, 1], got {item_obj.weight}"
            )
        validated_items.append(item_obj)

    # 3. Calculate full product: PRODUCT_i (1 - w_i * e_i)
    # When e_i == False, e_i = 0, so factor is (1 - 0) = 1.0
    product_all = 1.0
    factors: List[float] = []

    for item in validated_items:
        e_i = 1.0 if item.present else 0.0
        w_i = float(item.weight)
        factor_i = 1.0 - (w_i * e_i)
        factors.append(factor_i)
        product_all *= factor_i

    # P(fraud) = 1 - (1 - p0) * product_all
    unrounded_p_fraud = 1.0 - ((1.0 - float(prior)) * product_all)
    final_confidence = round(max(0.0, min(1.0, unrounded_p_fraud)), 4)

    # 4. Calculate marginal contribution of each evidence item
    # Delta P_i = P(all) - P(all without item_i)
    breakdown_items: List[NoisyOrItemBreakdown] = []
    for idx, item in enumerate(validated_items):
        if not item.present or item.weight == 0.0:
            marginal_contrib = 0.0
        else:
            # Recompute product excluding item i
            factor_i = factors[idx]
            if factor_i > 0.0:
                prod_without_i = product_all / factor_i
            else:
                # If factor_i is 0 (i.e. weight == 1.0 and present == True), recompute manually
                prod_without_i = 1.0
                for j_idx, f_j in enumerate(factors):
                    if j_idx != idx:
                        prod_without_i *= f_j

            p_without_i = 1.0 - ((1.0 - float(prior)) * prod_without_i)
            marginal_contrib = max(0.0, unrounded_p_fraud - p_without_i)

        breakdown_items.append(
            NoisyOrItemBreakdown(
                name=item.name,
                present=item.present,
                weight=round(item.weight, 4),
                contribution=round(marginal_contrib, 4),
                source_query_ref=item.source_query_ref,
            )
        )

    return NoisyOrBreakdown(
        prior=round(float(prior), 4),
        items=breakdown_items,
        final_confidence=final_confidence,
        engine_version=engine_version,
    )
