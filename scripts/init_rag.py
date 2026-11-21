"""Initialize ChromaDB with standard DETRIX compliance policies."""

import sys
from pathlib import Path

# Ensure backend is on sys.path
backend_path = Path(__file__).resolve().parent.parent / "backend"
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

from app.core.config import get_settings
from app.engine.policy_rag import PolicyRAG, SAMPLE_COMPLIANCE_POLICIES


def main() -> None:
    settings = get_settings()
    print("=" * 60)
    print("DETRIX Compliance Policy RAG Initializer")
    print(f"Persist Directory: {settings.CHROMA_PERSIST_DIRECTORY}")
    print("=" * 60)

    rag = PolicyRAG()
    count = rag.index_policies(SAMPLE_COMPLIANCE_POLICIES)
    print(f"[+] Successfully indexed {count} compliance policies into ChromaDB.")

    # Verification query
    test_query = "rapid fan-in mule account cashout freeze"
    print(f"\n[*] Running verification query: '{test_query}'")
    results = rag.retrieve_relevant_policies(test_query, top_k=2)

    for i, res in enumerate(results, 1):
        print(f"\nMatch #{i}:")
        print(f"  Policy ID: {res['policy_id']}")
        print(f"  Title:     {res['title']}")
        print(f"  Category:  {res['category']}")
        print(f"  Relevance: {res['relevance_score']}")
        print(f"  Summary:   {res['text'][:120]}...")

    print("\n[+] Policy RAG initialization complete!")


if __name__ == "__main__":
    main()
