import os
from dotenv import load_dotenv

load_dotenv()

groq_key = os.getenv("GROQ_API_KEY")
print(f"GROQ_API_KEY loaded: {'Yes' if groq_key else 'No'}")
if groq_key:
    print(f"Key starts with: {groq_key[:10]}...")
else:
    print("ERROR: GROQ_API_KEY not found!")

# Test Groq connection
try:
    from langchain_groq import ChatGroq
    llm = ChatGroq(model_name="llama3-8b-8192", temperature=0)
    response = llm.invoke("Say 'Hello, I am working!'")
    print(f"\nGroq API Test: SUCCESS")
    print(f"Response: {response.content}")
except Exception as e:
    print(f"\nGroq API Test: FAILED")
    print(f"Error: {str(e)}")
