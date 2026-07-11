from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import yfinance as yf

from app.utils.auth_utils import get_current_user, get_db
from app.utils.auth_utils import get_current_user
from app.models.user_model import User
from app.api.portfolio_routes import calcola_profitto_perdita_portafoglio
from app.services.ai_service import genera_risposta_semplice, genera_portfolio_insights, genera_analisi_singolo_titolo

router = APIRouter(
    prefix="/ai",
    tags=["Intelligenza Artificiale"]
)

class AiTestRequest(BaseModel):
    prompt: str


@router.post("/test")
def test_gemini(request: AiTestRequest):
    risposta = genera_risposta_semplice(request.prompt)
    return {"status": "successo", "risposta_ai": risposta}


@router.get("/portfolio/{id}/insights")
def get_ai_portfolio_insights(
    id: int, 
    utente: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Restituisce 3 insights AI strutturati: summary, performance e diversificazione.
    """
    #Recupero Dati reali
    dati_finanziari = calcola_profitto_perdita_portafoglio(id=id, utente=utente, db=db)
    
    #Passo i dati all'AI
    insights = genera_portfolio_insights(dati_finanziari)
    
    return {
        "portfolio_id": id,
        "insights": insights # <--  restituisce  blocco suddiviso!
    }


@router.get("/stock/{ticker}/analysis")
def get_ai_stock_analysis(
    ticker: str,
    utente: User = Depends(get_current_user) #lo usano solo i loggati
):
    """
    Recupera dati di mercato reali (trend e news) per un singolo ticker e usa l'AI 
    per spiegare il trend, riassumere le notizie e suggerire titoli simili.
    """
    stock = yf.Ticker(ticker)

    #Recupero dati storici dell'ultimo mese 
    history = stock.history(period="1mo")
    trend_mensile = "Dati storici non disponibili."
    if not history.empty:
        #Estraggo il primo e l'ultimo prezzo per capire se è salito o sceso
        prezzo_inizio = round(history['Close'].iloc[0], 2)
        prezzo_fine = round(history['Close'].iloc[-1], 2)
        trend_mensile = f"Prezzo a inizio mese: ${prezzo_inizio}, Prezzo attuale: ${prezzo_fine}"

    #Recupero i titoli delle ultime notizie (yfinance)
    news_data = stock.news
    titoli_notizie = []
    if news_data:
        #Prendo solo i titoli delle prime 5 notizie
        titoli_notizie = [n.get('title', '') for n in news_data[:5]]

    #Mando tutto all'IA
    analisi = genera_analisi_singolo_titolo(
        ticker=ticker.upper(), 
        trend_mensile=trend_mensile, 
        titoli_notizie=titoli_notizie
    )

    return {
        "ticker": ticker.upper(),
        "ai_analysis": analisi
    }