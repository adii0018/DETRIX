# ==============================================================================
# DETRIX Agentic Fraud Investigation Platform - Developer Automation Makefile
# ==============================================================================

.PHONY: help install dev run test test-unit test-e2e test-cov seed init-rag create-admin docker-up docker-down docker-build clean

PYTHON ?= python
UVICORN ?= uvicorn
PYTEST ?= pytest

help:
	@echo "DETRIX Development Commands:"
	@echo "  make install       Install backend dependencies"
	@echo "  make dev           Start local FastAPI development server with hot-reload"
	@echo "  make test          Run all unit and integration test suites"
	@echo "  make test-e2e      Run end-to-end integration tests"
	@echo "  make test-cov      Run pytest with test coverage report"
	@echo "  make seed          Generate synthetic fraud graphs and seed data"
	@echo "  make init-rag      Initialize compliance policy vector store (ChromaDB)"
	@echo "  make create-admin  Provision default OPS_MANAGER administrative account"
	@echo "  make docker-up     Start API and MongoDB via Docker Compose"
	@echo "  make docker-down   Stop Docker Compose containers"
	@echo "  make docker-build  Build Docker production images"
	@echo "  make clean         Clean Python cache and temporary test artifacts"

install:
	$(PYTHON) -m pip install -r backend/requirements.txt

dev:
	cd backend && $(UVICORN) app.main:app --host 0.0.0.0 --port 8000 --reload

run:
	cd backend && $(UVICORN) app.main:app --host 0.0.0.0 --port 8000 --workers 4

test:
	$(PYTHON) -m $(PYTEST) tests/ -v

test-unit:
	$(PYTHON) -m $(PYTEST) tests/test_noisy_or.py tests/test_evidence.py tests/test_decision.py tests/test_audit_chain.py tests/test_auth_rbac.py -v

test-e2e:
	$(PYTHON) -m $(PYTEST) tests/test_integration_e2e.py -v

test-cov:
	$(PYTHON) -m $(PYTEST) tests/ --cov=backend/app --cov-report=term-missing

seed:
	$(PYTHON) scripts/seed_data.py

init-rag:
	$(PYTHON) scripts/init_rag.py

create-admin:
	$(PYTHON) scripts/create_admin.py

docker-up:
	docker compose up -d

docker-down:
	docker compose down

docker-build:
	docker compose build

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
