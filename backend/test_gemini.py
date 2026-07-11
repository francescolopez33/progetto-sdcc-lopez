import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=API_KEY)

# Usa il modello che vedi nella dashboard
MODEL = "gemini-2.5-flash"  # <-- il modello corretto

try:
    response = client.models.generate_content(
        model=MODEL,
        contents="Say 'Hello World' in Italian, only the translation"
    )
    print(f"✅ SUCCESSO! Risposta: {response.text}")
except Exception as e:
    print(f"❌ ERRORE: {e}")