from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv
from typing import Optional
from pydantic import BaseModel

from services.ingestion import save_upload_file, process_file
from services.rag import add_documents_to_db, get_answer
from services.summarizer import summarize_documents

load_dotenv()

app = FastAPI(
    title="Intelligent Doc Summarizer API",
    description="API for Document Summarization and Q&A using RAG",
    version="1.0.0"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str

class SummaryRequest(BaseModel):
    length: str = "medium"  # short, medium, long

@app.get("/")
async def root():
    return {"message": "Intelligent Document Summarization API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        file_path = await save_upload_file(file)
        chunks = process_file(file_path)
        add_documents_to_db(chunks)  # Automatically clears old data first
        return {
            "message": "File processed successfully! Previous documents cleared.", 
            "filename": file.filename, 
            "chunks": len(chunks),
            "mode": "single_document"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/summarize")
async def summarize_document(request: SummaryRequest):
    # In a real app, we might want to specify WHICH document to summarize.
    # For this MVP, we'll assume we summarize the content currently in the DB or pass the file again.
    # To keep it simple and stateless for now, we might need to rethink.
    # BETTER APPROACH: The user uploads a file, we process it. 
    # For summarization, we should probably summarize the *last uploaded* file or pass file_path.
    # Given the constraints, let's assume the user uploads, we get chunks. 
    # We can't easily "get all docs" from Chroma to summarize them all without metadata.
    
    # Let's change the flow slightly: 
    # 1. Upload -> Returns ID or just processes.
    # 2. Summarize -> We need the text. 
    
    # Alternative: The /upload endpoint returns the summary immediately? 
    # Or we have a separate /summarize endpoint that takes the file AGAIN?
    # Or we store the text in memory/temp file?
    
    # Let's go with: /summarize takes the file content? No, that's heavy.
    # Let's assume single-user session for MVP. We can store the "current_docs" in a global var (bad practice but fast) 
    # or just rely on the fact that we added it to Chroma.
    # But summarization usually runs on the *whole* doc, not retrieved chunks.
    
    # FIX: We will implement a simple "latest_file_path" global or similar for this MVP demo.
    # Or better, pass the filename and re-read it since it's on disk.
    return {"message": "Please provide filename to summarize"}

@app.post("/summarize/{filename}")
async def summarize_specific_file(filename: str, length: str = "medium"):
    """Summarize a specific uploaded file with the specified length"""
    file_path = os.path.join("uploads", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail=f"File '{filename}' not found")
    
    try:
        print(f"Summarizing file: {filename} with length: {length}")
        from services.ingestion import load_document
        docs = load_document(file_path)
        summary = summarize_documents(docs, length)
        return {"summary": summary}
    except Exception as e:
        print(f"Error summarizing file: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        print(f"Received chat request: {request.query}")
        response = get_answer(request.query)
        # print(f"Got response: {response}") # Commented out to prevent UnicodeEncodeError in Windows console
        # response is a dict with 'result' and 'source_documents'
        answer = response['result']
        sources = [doc.page_content[:200] + "..." for doc in response['source_documents']]
        return {"answer": answer, "sources": sources}
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
