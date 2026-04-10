import sys
try:
    import langchain
    print(f"LangChain version: {langchain.__version__}")
    print(f"LangChain file: {langchain.__file__}")
except ImportError:
    print("LangChain not installed")

try:
    from langchain.chains import RetrievalQA
    print("Successfully imported RetrievalQA from langchain.chains")
except ImportError as e:
    print(f"Failed to import RetrievalQA from langchain.chains: {e}")

try:
    from langchain.chains import retrieval_qa
    print("Successfully imported retrieval_qa from langchain.chains")
except ImportError as e:
    print(f"Failed to import retrieval_qa from langchain.chains: {e}")
