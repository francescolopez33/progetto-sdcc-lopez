from fastapi import APIRouter, HTTPException
from app.services.finance_service import valida_ticker, ottieni_prezzo_live, ottieni_storico

router = APIRouter(
    prefix="/finance",
    tags=["Finance"]
)

@router.get("/search/{ticker}")
def cerca_ticker(ticker: str):
    #Cerca un ticker sul mercato. Se non esiste, restituisce errore 
    risultato = valida_ticker(ticker)
    
    if not risultato["valido"]:
        raise HTTPException(status_code=404, detail=risultato["errore"])
        
    return {
        "ticker": risultato["ticker"],
        "nome": risultato["nome"]
    }


@router.get("/price/{ticker}")
def prezzo_live(ticker: str):
    #Restituisce il prezzo attuale di mercato 
   
    risultato = ottieni_prezzo_live(ticker)
    
    if not risultato["valido"]:
        #Usiamo 400 Bad Request se c'è un problema a recuperare 
        raise HTTPException(status_code=400, detail=risultato["errore"])
        
    return {
        "ticker": risultato["ticker"],
        "prezzo": risultato["prezzo"]
    }


@router.get("/history/{ticker}")
def storico_prezzi(ticker: str, period: str = "1mo"):
 
    #Recupera l'array storico dei prezzi. Il parametro 'period' è opzionale, di default vale '1mo'.
   
    risultato = ottieni_storico(ticker, period)
    if not risultato["valido"]:
        raise HTTPException(status_code=400, detail=risultato["errore"])
        
    #restituisce direttamente l'array JSON coi dati
    return risultato["dati"]