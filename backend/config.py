import os
from dotenv import load_dotenv

load_dotenv()

# We can also put other global backend settings here if needed
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
# Reload for model identifier fix

