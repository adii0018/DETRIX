"""Unit Tests for ChromaDB Compliance Policy RAG."""

from app.engine.policy_rag import PolicyRAG, SAMPLE_COMPLIANCE_POLICIES


def test_policy_rag_indexing_and_retrieval(tmp_path):
    """Verify policies are indexed and retrieved with IDs and relevance scores."""
    persist_dir = str(tmp_path / "chroma_test")
    rag = PolicyRAG(persist_directory=persist_dir)

    count = rag.index_policies(SAMPLE_COMPLIANCE_POLICIES)
    assert count == 5

    # Query for circular transaction policy
    results = rag.retrieve_relevant_policies("circular fund routing structuring A B C A", top_k=2)
    assert len(results) >= 1

    top_match = results[0]
    assert "policy_id" in top_match
    assert "title" in top_match
    assert "text" in top_match
    assert "relevance_score" in top_match
    assert top_match["relevance_score"] > 0.0

    # Verify AML or Freeze policy is retrieved
    retrieved_ids = {r["policy_id"] for r in results}
    assert ("POL-AML-002" in retrieved_ids) or ("POL-AML-001" in retrieved_ids) or ("POL-OPS-301" in retrieved_ids)


def test_policy_rag_fallback_retrieval():
    """Verify fallback keyword matcher functions properly."""
    rag = PolicyRAG()
    results = rag._fallback_keyword_retrieval("enhanced due diligence unverified KYC document", top_k=2)

    assert len(results) == 2
    assert any(r["policy_id"] == "POL-KYC-101" for r in results)
