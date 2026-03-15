import os
from dotenv import load_dotenv

load_dotenv(override=True)

# Function to get the latest key
def get_gemini_api_key():
    return os.getenv("GEMINI_API_KEY")
# Reload for model identifier fix

