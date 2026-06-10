from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from rag_chain import query_legal
from fastapi.middleware.cors import CORSMiddleware  # ← ajoute

app = FastAPI(
    title="Legal RAG Italy API",
    description="RAG system for Italian legal documents",
    version="1.0.0"
)




# ← ajoute tout ce bloc
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionRequest(BaseModel):
    question: str

class AnswerResponse(BaseModel):
    question: str
    answer: str
    sources: list[str]


@app.get("/")
def root():
    return {"status": "ok", "message": "Legal RAG Italy API is running"}


@app.post("/ask", response_model=AnswerResponse)
def ask_question(request: QuestionRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    
    try:
        result = query_legal(request.question)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "healthy"}