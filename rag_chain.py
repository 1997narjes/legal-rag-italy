import os
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

load_dotenv()

CHROMA_DIR = "./chroma_db"

# ✅ Chargement unique au démarrage
print("🔄 Chargement des embeddings...")
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"},
    encode_kwargs={"normalize_embeddings": True}
)

vectorstore = Chroma(
    persist_directory=CHROMA_DIR,
    embedding_function=embeddings
)

retriever = vectorstore.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 4}
)

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0.1,
    api_key=os.getenv("GROQ_API_KEY")
)

prompt = PromptTemplate.from_template("""Sei un esperto legale italiano.
Usa il seguente contesto per rispondere in modo preciso e professionale.
Se non sai, dì che non hai informazioni sufficienti.

Contesto: {context}

Domanda: {question}

Risposta:""")

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

print("✅ RAG chain prête !")


def query_legal(question: str) -> dict:
    answer = chain.invoke(question)
    docs = retriever.invoke(question)
    sources = list(set([
        doc.metadata.get("source", "unknown") for doc in docs
    ]))
    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }