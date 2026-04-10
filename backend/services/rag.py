import os
from typing import List
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

# Load environment variables
load_dotenv()

# Initialize Embeddings
# Using HuggingFace (local) for embeddings as Groq is LLM-only usually
def get_embeddings():
    return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# Initialize Vector Store
PERSIST_DIRECTORY = "chroma_db"

def get_vector_store():
    embeddings = get_embeddings()
    vector_store = Chroma(
        persist_directory=PERSIST_DIRECTORY,
        embedding_function=embeddings
    )
    return vector_store

def clear_database():
    """Clear all documents from the vector database"""
    try:
        embeddings = get_embeddings()
        vector_store = Chroma(
            persist_directory=PERSIST_DIRECTORY,
            embedding_function=embeddings
        )
        
        # Get all document IDs and delete them
        collection = vector_store._collection
        all_docs = collection.get()
        if all_docs and all_docs['ids']:
            collection.delete(ids=all_docs['ids'])
            print(f"Cleared {len(all_docs['ids'])} documents from vector database")
        else:
            print("Vector database is already empty")
    except Exception as e:
        print(f"Note: Could not clear existing database (it may not exist yet): {e}")

def add_documents_to_db(chunks: List[Document], clear_first: bool = True):
    """
    Add documents to the vector database.
    By default, clears existing data first (single document mode).
    Set clear_first=False to accumulate multiple documents.
    """
    if clear_first:
        clear_database()
        print("Database cleared - starting fresh with new document")
    
    vector_store = get_vector_store()
    vector_store.add_documents(chunks)
    print(f"Added {len(chunks)} chunks to vector database")
    # Note: persist() is deprecated in Chroma 0.4+, docs are auto-persisted

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

def get_answer(query: str, k: int = 4):
    try:
        vector_store = get_vector_store()
        
        # Check if vector store has any documents
        try:
            collection = vector_store._collection
            count = collection.count()
            print(f"Vector store has {count} documents")
            
            if count == 0:
                return {
                    "result": "I don't have any documents to answer from. Please upload a document first.",
                    "source_documents": []
                }
        except Exception as e:
            print(f"Warning: Could not check vector store count: {e}")
        
        retriever = vector_store.as_retriever(search_kwargs={"k": k})
        
        # Professional RAG prompt with clear instructions for concise, well-formatted answers
        prompt = ChatPromptTemplate.from_template("""You are a professional AI assistant helping users understand documents.

**Instructions:**
1. Answer the question CONCISELY and CLEARLY based on the provided context
2. Use bullet points or numbered lists when appropriate for readability
3. DO NOT repeat the same information multiple times
4. If information is missing or unclear, just say so - don't speculate or loop
5. Keep your answer focused and professional
6. Format your response in a clean, easy-to-read manner

**Context from documents:**
{context}

**Question:** 
{question}

**Your Answer:**""")
        
        # Use Groq Llama 3.1 (updated model)
        llm = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0)
        
        # Create RAG chain using LCEL (LangChain Expression Language)
        rag_chain = (
            {"context": retriever | format_docs, "question": RunnablePassthrough()}
            | prompt
            | llm
            | StrOutputParser()
        )
        
        # Get the answer
        answer = rag_chain.invoke(query)
        
        # Get source documents separately
        source_docs = retriever.invoke(query)
        
        # Return in the same format as before
        return {
            "result": answer,
            "source_documents": source_docs
        }
    except Exception as e:
        print(f"Error in get_answer: {str(e)}")
        import traceback
        traceback.print_exc()
        raise
