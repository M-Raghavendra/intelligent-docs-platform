# Install these packages to fix deprecation warnings:
# pip install langchain-huggingface langchain-chroma

import os
from typing import List
from dotenv import load_dotenv
from langchain_groq import ChatGroq

# Use new imports to avoid deprecation warnings
try:
    from langchain_huggingface import HuggingFaceEmbeddings
except ImportError:
    from langchain_community.embeddings import HuggingFaceEmbeddings
    
try:
    from langchain_chroma import Chroma
except ImportError:
    from langchain_community.vectorstores import Chroma

from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

# Load environment variables
load_dotenv()

# Initialize Embeddings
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

def add_documents_to_db(chunks: List[Document]):
    vector_store = get_vector_store()
    vector_store.add_documents(chunks)
    # Note: persist() is deprecated in Chroma 0.4+, docs are auto-persisted

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

def get_answer(query: str, k: int = 4):
    try:
        vector_store = get_vector_store()
        
        # Check if vector store has any documents
        collection = vector_store._collection
        count = collection.count()
        print(f"Vector store has {count} documents")
        
        if count == 0:
            return {
                "result": "I don't have any documents to answer from. Please upload a document first.",
                "source_documents": []
            }
        
        retriever = vector_store.as_retriever(search_kwargs={"k": k})
        
        # Use Groq Llama 3
        llm = ChatGroq(model_name="llama3-8b-8192", temperature=0)
        
        # Custom Prompt using ChatPromptTemplate
        prompt = ChatPromptTemplate.from_template("""Use the following pieces of context to answer the question at the end. 
If you don't know the answer, just say that you don't know, don't try to make up an answer.

Context: {context}

Question: {question}

Answer:""")
        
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
