# ⚖️ Legal RAG Italy

A production-ready *Retrieval-Augmented Generation (RAG)* system specialized in Italian legal documents. Ask questions in Italian and get precise, source-cited answers grounded in the Codice Civile.

---

## 🏗️ Architecture
legal-rag-italy/
├── data/               # Italian legal PDFs
├── chroma_db/          # Persistent vector store
├── ingest.py           # Document loading, chunking & embedding
├── rag_chain.py        # RAG chain (LangChain + Groq/Llama)
├── api.py              # FastAPI REST API
├── frontend/           # React UI
├── requirements.txt
└── .env
## ⚙️ Tech Stack

| Layer | Technology |
|---|---|
| LLM | Groq — llama-3.1-8b-instant |
| Embeddings | sentence-transformers/all-MiniLM-L6-v2 |
| Vector Store | ChromaDB |
| RAG Framework | LangChain LCEL |
| API | FastAPI + Uvicorn |
| Frontend | React + Vite |

## 🚀 Getting Started

### 1. Install
```bash
git clone https://github.com/1997narjes/legal-rag-italy
cd legal-rag-italy
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt