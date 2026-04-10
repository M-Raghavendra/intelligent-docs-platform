from typing import List
from dotenv import load_dotenv
from langchain_core.documents import Document
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

# Load environment variables
load_dotenv()

def summarize_documents(docs: List[Document], length: str = "medium"):
    """
    Summarize documents using Groq Llama 3 with a direct approach.
    Compatible with langchain 0.3+ versions.
    """
    # Use Groq Llama 3.1 (updated model)
    llm = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0)
    
    # Determine max words based on length
    if length == "short":
        max_words = 100
    elif length == "long":
        max_words = 500
    else:
        max_words = 250
    
    # Combine all document content
    combined_text = "\n\n".join([doc.page_content for doc in docs])
    
    # Create prompt template
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful assistant that creates concise summaries."),
        ("user", f"Write a concise summary of the following text in approximately {max_words} words:\n\n{{text}}\n\nCONCISE SUMMARY:")
    ])
    
    # Create chain and invoke
    chain = prompt | llm
    response = chain.invoke({"text": combined_text})
    
    # Extract content from response
    if hasattr(response, 'content'):
        return response.content
    else:
        return str(response)
