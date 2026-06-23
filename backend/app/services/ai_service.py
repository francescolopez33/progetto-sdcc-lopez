import os
import json
from google import genai
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

#Preleviamo la chiave
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("ATTENZIONE: GEMINI_API_KEY non trovata ")

#Client di Google
try:
    client = genai.Client(api_key=GEMINI_API_KEY)
except Exception as e:
    print(f"Errore inizializzazione Client Gemini: {e}")

def genera_risposta_semplice(prompt: str) -> str:
    """
    Funzione di test per verificare che la nuova API di Gemini risponda.
    """
    try:
        # Chiamiamo il modello corretto usando la nuova sintassi
        response = client.models.generate_content(
            model='gemini-2.5-flash', 
            contents=prompt
        )
        return response.text
    except Exception as e:
        print(f"Errore Gemini API: {e}")
        raise HTTPException(status_code=500, detail="Errore di comunicazione con l'Intelligenza Artificiale.")
    



def genera_portfolio_insights(dati_portfolio: dict) -> dict:
    """
    Prepara i calcoli base in Python e chiede a Gemini di restituire un JSON strutturato
    con 3 insights dinamici separati.
    """
    assets = dati_portfolio.get('analisi_dettagliata_asset', [])
    
    # 1.Trovo il migliore e il peggiore in Python
    best_asset = None
    worst_asset = None
    
    if assets:
        # max e min cercano l'asset con la performance % più alta/bassa
        best_asset = max(assets, key=lambda x: x['performance_percentuale'])
        worst_asset = min(assets, key=lambda x: x['performance_percentuale'])

    # Prepariamo le variabili da passare nel testo
    num_assets = len(assets)
    best_text = f"{best_asset['ticker']} (+{best_asset['performance_percentuale']}%)" if best_asset else "N/A"
    worst_text = f"{worst_asset['ticker']} ({worst_asset['performance_percentuale']}%)" if worst_asset else "N/A"

    # 2.Chiediamo esplicitamente un JSON
    prompt = f"""
    Sei un consulente finanziario. Analizza questi dati e restituisci SOLO un oggetto JSON valido. 
    Non aggiungere formattazioni markdown come ```json, scrivi solo l'oggetto JSON puro.
    
    Usa queste ESATTE tre chiavi:
    1. "summary": Un riassunto generale dello stato del portafoglio (max 40 parole).
    2. "performance_analysis": Un commento mirato. Sappi che il miglior asset è {best_text} e il peggiore è {worst_text} (max 40 parole).
    3. "diversification_warning": Un commento sulla diversificazione, sapendo che ci sono {num_assets} asset totali in portafoglio (max 40 parole).

    DATI PORTAFOGLIO:
    - Capitale Investito: ${dati_portfolio.get('capitale_investito_totale', 0)}
    - Valore Attuale: ${dati_portfolio.get('valore_di_mercato_attuale', 0)}
    - P/L Complessivo: {dati_portfolio.get('performance_complessiva_percentuale', 0)}%
    """

    try:
        
        response = client.models.generate_content(
            model='gemini-2.0-flash', # o 2.5-flash se preferisci
            contents=prompt,
            config={
                "response_mime_type": "application/json", # <-- Magia per avere un JSON perfetto
            }
        )
        # Convertiamo la risposta testuale di Gemini in un vero dizionario Python
        dati_json = json.loads(response.text)
        return dati_json
    
    except Exception as e:
        print(f"Errore Gemini API o parsing JSON: {e}")
        # Se Gemini fa le bizze, mandiamo un fallback di emergenza per non rompere l'app
        return {
            "summary": "Analisi temporaneamente non disponibile.",
            "performance_analysis": "Riprova più tardi.",
            "diversification_warning": "Servizio AI in fase di elaborazione."
        }
    

def genera_analisi_singolo_titolo(ticker: str, trend_mensile: str, titoli_notizie: list) -> dict:
    """
    Analizza il trend di un titolo, riassume le notizie e suggerisce titoli simili.
    Restituisce un JSON strutturato per rispettare i requisiti del progetto.
    """
    prompt = f"""
    Sei un analista finanziario esperto. Analizza il titolo {ticker} e restituisci SOLO un oggetto JSON valido.
    Non aggiungere formattazioni markdown, scrivi solo l'oggetto JSON puro.
    
    Usa queste ESATTE tre chiavi:
    1. "trend_explanation": Spiegazione sintetica (max 50 parole) dell'andamento recente basato sui seguenti prezzi di chiusura dell'ultimo mese: {trend_mensile}.
    2. "news_summary": Un riassunto discorsivo (max 50 parole) delle seguenti recenti notizie di mercato: {titoli_notizie}. Se non ci sono notizie, scrivi "Nessuna notizia di rilievo recente."
    3. "similar_stocks": Suggerisci 3 titoli simili per settore o comportamento storico, spiegando brevemente il perché (max 40 parole).

    Ricorda: Output SOLO in formato JSON.
    """

    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash', # Usiamo il modello veloce e stabile
            contents=prompt,
            config={
                "response_mime_type": "application/json",
            }
        )
        return json.loads(response.text)
    
    except Exception as e:
        print(f"Errore Gemini API su analisi titolo: {e}")
        return {
            "trend_explanation": "Analisi del trend non disponibile.",
            "news_summary": "Impossibile recuperare il riassunto delle notizie.",
            "similar_stocks": "Suggerimenti temporaneamente non disponibili."
        }