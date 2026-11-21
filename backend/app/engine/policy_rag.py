"""ChromaDB Compliance Policy Retrieval Engine (RAG) for DETRIX.

Indexes AML, KYC, SAR, and Freeze compliance policies into ChromaDB vector store
and performs top-k semantic retrieval so decisions cite authoritative regulatory
rules and internal standards.
"""

from typing import Any, Dict, List, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

COMPLIANCE_POLICIES_COLLECTION = "compliance_policies"

# Standard baseline institutional compliance policies
SAMPLE_COMPLIANCE_POLICIES: List[Dict[str, Any]] = [
    {
        "id": "POL-AML-001",
        "title": "Anti-Money Laundering - Rapid Fund Layering & Mule Patterns",
        "category": "AML",
        "authority": "FinCEN / BSA Section 352",
        "severity": "CRITICAL",
        "text": (
            "Mandates immediate operational scrutiny and transaction holds when an account exhibits "
            "money mule indicators: rapid multi-source deposits (fan-in from >= 3 distinct senders) "
            "followed by swift dispersal (> 80% volume disbursed within 24 hours). "
            "Such accounts must be escalated for Suspicious Activity Report (SAR) filing."
        ),
    },
    {
        "id": "POL-AML-002",
        "title": "Anti-Money Laundering - Circular Fund Routing & Wash Trading",
        "category": "AML",
        "authority": "FATF Recommendation 20",
        "severity": "HIGH",
        "text": (
            "Detecting circular fund routing (transfers where capital originates and returns to the "
            "initial entity through intermediary accounts A -> B -> C -> A) constitutes prima facie "
            "evidence of fund layering or volume inflation. Mandates account restriction and SAR preparation."
        ),
    },
    {
        "id": "POL-KYC-101",
        "title": "Know Your Customer - Enhanced Due Diligence (EDD) Trigger",
        "category": "KYC",
        "authority": "Customer Due Diligence (CDD) Final Rule",
        "severity": "MEDIUM",
        "text": (
            "Accounts with UNVERIFIED, PENDING, or basic tier KYC status transacting above cumulative "
            "thresholds must be placed on temporary administrative hold (HOLD_REQUEST_DOCS). "
            "Transaction capabilities are suspended until verified government ID and proof of address are validated."
        ),
    },
    {
        "id": "POL-SEC-201",
        "title": "Information Security - Device Farm & Proxy Collusion",
        "category": "CYBER_FRAUD",
        "authority": "FFIEC Authentication Guidance",
        "severity": "HIGH",
        "text": (
            "Concurrent access of distinct user accounts from a single rooted mobile device, "
            "hardware emulator (Nox/BlueStacks), or known Tor/bulletproof proxy IP address indicates "
            "syndicate collusion or automated credential stuffing. Accounts must be held pending re-authentication."
        ),
    },
    {
        "id": "POL-OPS-301",
        "title": "Account Freeze & Asset Restraint Execution Criteria",
        "category": "OPERATIONS",
        "authority": "Internal Risk Governance Standard",
        "severity": "CRITICAL",
        "text": (
            "Immediate account freeze (FREEZE_ESCALATE) is recommended only when composite Bayesian "
            "fraud probability P(fraud) >= 0.70 with corroborated structural graph evidence (mule, ring, or cycle). "
            "Freezing is a recommended action that requires explicit dual-authorization by a Senior Investigator "
            "or Operations Manager and must be recorded in the append-only audit trail."
        ),
    },
]


class PolicyRAG:
    """Manages compliance policy storage and retrieval using ChromaDB."""

    def __init__(self, persist_directory: Optional[str] = None) -> None:
        settings = get_settings()
        self.persist_dir = persist_directory or settings.CHROMA_PERSIST_DIRECTORY
        try:
            self.client = chromadb.PersistentClient(
                path=self.persist_dir,
                settings=ChromaSettings(allow_reset=True, anonymized_telemetry=False),
            )
            self.collection = self.client.get_or_create_collection(
                name=COMPLIANCE_POLICIES_COLLECTION,
                metadata={"hnsw:space": "cosine"},
            )
            self._is_ready = True
        except Exception as exc:
            logger.warning(
                f"ChromaDB initialization failed: {exc}. Operating with in-memory policy fallback.",
                extra={"error": str(exc)},
            )
            self.client = None
            self.collection = None
            self._is_ready = False

    def index_policies(self, policies: Optional[List[Dict[str, Any]]] = None) -> int:
        """Upsert policies into the vector collection."""
        docs_to_index = policies or SAMPLE_COMPLIANCE_POLICIES
        if not self._is_ready or self.collection is None:
            logger.info("ChromaDB not ready; policies stored in fallback memory.")
            return len(docs_to_index)

        ids = [p["id"] for p in docs_to_index]
        documents = [f"{p['title']}: {p['text']}" for p in docs_to_index]
        metadatas = [
            {
                "policy_id": p["id"],
                "title": p["title"],
                "category": p["category"],
                "authority": p.get("authority", ""),
                "severity": p.get("severity", "MEDIUM"),
            }
            for p in docs_to_index
        ]

        self.collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
        )
        logger.info(f"Successfully indexed {len(ids)} policies in ChromaDB")
        return len(ids)

    def retrieve_relevant_policies(
        self,
        query: str,
        top_k: int = 3,
        category: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        """Retrieve top-k compliance policies relevant to an investigation trigger or evidence."""
        if not self._is_ready or self.collection is None or self.collection.count() == 0:
            return self._fallback_keyword_retrieval(query, top_k)

        where_filter = {"category": category} if category else None

        try:
            results = self.collection.query(
                query_texts=[query],
                n_results=min(top_k, self.collection.count()),
                where=where_filter,
            )

            citations: List[Dict[str, Any]] = []
            if results and results.get("ids") and results["ids"][0]:
                ids = results["ids"][0]
                docs = results["documents"][0] if results.get("documents") else []
                metas = results["metadatas"][0] if results.get("metadatas") else []
                distances = results["distances"][0] if results.get("distances") else []

                for i, p_id in enumerate(ids):
                    meta = metas[i] if i < len(metas) else {}
                    dist = distances[i] if i < len(distances) else 0.5
                    # Cosine distance to similarity: sim = 1.0 - distance
                    sim = round(max(0.0, 1.0 - dist), 4)

                    citations.append({
                        "policy_id": p_id,
                        "title": meta.get("title", p_id),
                        "category": meta.get("category", "GENERAL"),
                        "authority": meta.get("authority", ""),
                        "severity": meta.get("severity", "MEDIUM"),
                        "text": docs[i] if i < len(docs) else "",
                        "relevance_score": sim,
                    })

            return citations

        except Exception as exc:
            logger.warning(f"ChromaDB query failed: {exc}. Using fallback retrieval.", extra={"error": str(exc)})
            return self._fallback_keyword_retrieval(query, top_k)

    def _fallback_keyword_retrieval(self, query: str, top_k: int) -> List[Dict[str, Any]]:
        """Deterministic keyword matching fallback when vector store is unpopulated or offline."""
        query_words = set(query.lower().split())
        scored_policies = []

        for p in SAMPLE_COMPLIANCE_POLICIES:
            text_corpus = f"{p['title']} {p['category']} {p['text']}".lower()
            match_count = sum(1 for w in query_words if w in text_corpus)
            score = round(match_count / max(1, len(query_words)), 4)
            scored_policies.append((score, p))

        scored_policies.sort(key=lambda x: x[0], reverse=True)
        return [
            {
                "policy_id": p["id"],
                "title": p["title"],
                "category": p["category"],
                "authority": p.get("authority", ""),
                "severity": p.get("severity", "MEDIUM"),
                "text": p["text"],
                "relevance_score": max(0.5, score),
            }
            for score, p in scored_policies[:top_k]
        ]


_policy_rag_instance: Optional[PolicyRAG] = None


def get_policy_rag() -> PolicyRAG:
    """Retrieve or initialize the active PolicyRAG singleton."""
    global _policy_rag_instance
    if _policy_rag_instance is None:
        _policy_rag_instance = PolicyRAG()
    return _policy_rag_instance
