# test_models.py - versione aggiornata
import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY)

def list_available_models():
    try:
        # Nella nuova API, i modelli si listano così
        models = client.models.list()
        print("\n📋 MODELLI DISPONIBILI:\n")
        for model in models:
            # Stampa tutto quello che sappiamo del modello
            print(f"📌 Nome: {model.name}")
            
            # Alcuni modelli hanno attributi diversi
            if hasattr(model, 'display_name'):
                print(f"   Display Name: {model.display_name}")
            if hasattr(model, 'description'):
                print(f"   Description: {model.description[:100]}...")
            
            # Verifica se supporta generateContent (in modi diversi)
            if hasattr(model, 'supported_generation_methods'):
                if 'generateContent' in model.supported_generation_methods:
                    print(f"   ✅ Supporta generateContent")
            elif hasattr(model, 'generation_methods'):
                if 'generateContent' in model.generation_methods:
                    print(f"   ✅ Supporta generateContent")
            else:
                # Se non sappiamo, proviamo a vedere il nome
                if 'flash' in model.name or 'pro' in model.name:
                    print(f"   ⚠️  Potrebbe supportare generateContent (verifica manuale)")
            
            print("-" * 50)
            
    except Exception as e:
        print(f"Errore nel listare i modelli: {e}")
        print("\nTentativo metodo alternativo...")
        
        # Metodo alternativo usando la lista hardcoded dei modelli più comuni
        try_models = [
            "gemini-2.5-flash",
            "gemini-2.5-pro",
            "gemini-2.0-flash",
            "gemini-2.0-pro",
            "gemini-1.5-flash",
            "gemini-1.5-pro",
            "gemini-1.5-flash-8b"
        ]
        
        print("\n🔍 Testo modelli noti...")
        for model_name in try_models:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents="Say hello"
                )
                print(f"✅ {model_name} FUNZIONA!")
                if response.text:
                    print(f"   Risposta: {response.text[:50]}...")
            except Exception as e:
                if "404" in str(e) or "NOT_FOUND" in str(e):
                    print(f"❌ {model_name} NON DISPONIBILE")
                else:
                    print(f"⚠️  {model_name} - Errore: {e}")

if __name__ == "__main__":
    list_available_models()