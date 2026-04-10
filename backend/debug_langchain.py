import sys
import os
import importlib

print(f"Python executable: {sys.executable}")
print(f"Python version: {sys.version}")

try:
    import langchain
    print(f"langchain version: {langchain.__version__}")
    print(f"langchain path: {langchain.__file__}")
    print(f"langchain package dir: {os.path.dirname(langchain.__file__)}")
except ImportError:
    print("Could not import langchain")

try:
    import langchain.chains
    print(f"langchain.chains path: {langchain.chains.__file__}")
except ImportError as e:
    print(f"Could not import langchain.chains: {e}")

try:
    from langchain.chains import RetrievalQA
    print("Successfully imported RetrievalQA")
except ImportError as e:
    print(f"Failed to import RetrievalQA: {e}")

# Try to find where RetrievalQA might be
import pkgutil
if 'langchain' in sys.modules:
    package = sys.modules['langchain']
    print("Submodules of langchain:")
    if hasattr(package, '__path__'):
        for importer, modname, ispkg in pkgutil.iter_modules(package.__path__):
            print(f"  {modname}")
