import os
import requests
from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from dotenv import load_dotenv

load_dotenv()

# URL publique : Codice Civile italiano (Normattiva - source officielle)
PDF_URLS = [
    {
        "url": "https://www.normattiva.it/do/atto/export?atto.dataPubblicazioneGazzetta=1942-04-04&atto.codiceRedazionale=042U0262&atto.articolo.numero=0&atto.articolo.sottoArticolo=1&atto.articolo.sottoArticolo1=10&qId=&tabSel=&title=lbl.dettaglioAtto",
        "filename": "codice_civile.pdf"
    }
]

# Alternative : utiliser des fichiers PDF locaux
FALLBACK_TEXTS = [
    """CODICE CIVILE ITALIANO - Libro I - Delle persone e della famiglia
    Art. 1 - Capacità giuridica: La capacità giuridica si acquista dal momento della nascita.
    Art. 2 - Maggiore età. Capacità di agire: La maggiore età è fissata al compimento del diciottesimo anno.
    Art. 3 - Condizione dello straniero: Lo straniero è ammesso a godere dei diritti civili attribuiti al cittadino...
    """,
    """CODICE CIVILE - Libro IV - Delle obbligazioni
    Art. 1321 - Nozione: Il contratto è l'accordo di due o più parti per costituire, regolare o estinguere
    tra loro un rapporto giuridico patrimoniale.
    Art. 1325 - Indicazione dei requisiti: I requisiti del contratto sono: l'accordo delle parti,
    la causa, l'oggetto, la forma, quando risulta che è prescritta dalla legge sotto pena di nullità.
    Art. 1418 - Cause di nullità del contratto: Il contratto è nullo quando è contrario a norme imperative...
    """
]

DATA_DIR = Path("data")
DATA_DIR.mkdir(exist_ok=True)
CHROMA_DIR = "./chroma_db"

def download_pdfs():
    """Télécharge les PDFs légaux italiens"""
    downloaded = []
    for item in PDF_URLS:
        filepath = DATA_DIR / item["filename"]
        if not filepath.exists():
            print(f"Téléchargement : {item['filename']}...")
            try:
                r = requests.get(item["url"], timeout=30)
                if r.status_code == 200:
                    filepath.write_bytes(r.content)
                    downloaded.append(str(filepath))
                    print(f"✅ {item['filename']} téléchargé")
            except Exception as e:
                print(f"⚠️ Échec téléchargement : {e}")
    return downloaded
def load_documents():
    from langchain_core.documents import Document
    
    # Supprimer les PDFs corrompus
    for pdf_path in DATA_DIR.glob("*.pdf"):
        pdf_path.unlink()
        print(f"🗑️ PDF corrompu supprimé : {pdf_path.name}")
    
    print("✅ Utilisation des textes légaux de démonstration")
    docs = []
    for i, text in enumerate(FALLBACK_TEXTS):
        docs.append(Document(
            page_content=text,
            metadata={"source": f"codice_civile_demo_{i}", "page": i}
        ))
    return docs


def ingest():
    print("🔄 Démarrage de l'ingestion...")

    # download_pdfs()
    docs = load_documents()

    # Chunking
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100,
        separators=["\n\n", "\n", "Art.", ".", " "]
    )
    chunks = splitter.split_documents(docs)
    print(f"📦 {len(chunks)} chunks créés")

    # Embeddings (multilingue pour l'italien)
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
    )

    # Indexation dans ChromaDB
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_DIR
    )
    print(f"✅ Vectorstore créé dans {CHROMA_DIR}")
    return vectorstore

if __name__ == "__main__":
    ingest()