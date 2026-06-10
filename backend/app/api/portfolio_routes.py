from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.services.finance_service import ottieni_prezzo_live
from app.database.db import SessionLocal
from app.models.portfolio_models import Portfolio
from app.models.user_model import User

from app.schemas.portfolio_schema import (
    PortfolioCreate,
    PortfolioResponse,
    PortfolioUpdate
)

from app.utils.auth_utils import (
    get_current_user
)

router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"]
)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


@router.post(
    "",
    response_model=PortfolioResponse
)
def crea_portfolio(
        portfolio: PortfolioCreate,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    nuovo_portfolio = Portfolio(

        name=portfolio.name,

        user_id=utente.id
    )

    db.add(nuovo_portfolio)

    db.commit()

    db.refresh(nuovo_portfolio)

    return nuovo_portfolio



@router.get(
    "",
    response_model=list[PortfolioResponse]
)
def lista_portfolio( #per avere la lista dei portfolio
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    portfolios = db.query(Portfolio).filter(
        Portfolio.user_id == utente.id
    ).all()

    return portfolios



#se si prova ad accedere ad un portafolio non personale=errore
@router.get(
    "/{portfolio_id}",
    response_model=PortfolioResponse
)
def dettaglio_portfolio(
        portfolio_id: int,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if portfolio is None:

        raise HTTPException(
            status_code=404,
            detail="Portfolio non trovato."
        )

    return portfolio


#PER RINOMINARE UN PORTFOLIO
@router.put(
    "/{portfolio_id}",
    response_model=PortfolioResponse
)
def modifica_portfolio(
        portfolio_id: int,
        dati: PortfolioUpdate,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if portfolio is None:

        raise HTTPException(
            status_code=404,
            detail="Portfolio non trovato."
        )

    portfolio.name = dati.name

    db.commit()

    db.refresh(portfolio)

    return portfolio



#ELIMINAZIONE PORTf
@router.delete("/{portfolio_id}")
def elimina_portfolio(
        portfolio_id: int,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if portfolio is None:

        raise HTTPException(
            status_code=404,
            detail="Portfolio non trovato."
        )

    db.delete(portfolio)

    db.commit()

    return {
        "message": "Portfolio eliminato correttamente."
    }


@router.get("/{id}/valuation")
def calcola_valutazione_portafoglio(id: int, db: Session = Depends(get_db)):
    """
    Calcola il valore totale di mercato di un portafoglio sommando il valore di tutte le sue azioni.
    """
    #Recuperiamo il portafoglio 
    portafoglio = db.query(Portfolio).filter(Portfolio.id == id).first()
    
    if not portafoglio:
        raise HTTPException(status_code=404, detail="Portafoglio non trovato.")
        
    valore_totale = 0.0
    dettaglio_azioni = []

    #Cicliamo su tutte le azioni associate 
    for azione in portafoglio.stocks:
        ticker = azione.ticker
        # (Usa .quantita perché è così che l'hai chiamato nel modello Stock)
        quantita = azione.quantita 
        
        #prezzo live da Yahoo Finance
        dati_mercato = ottieni_prezzo_live(ticker)
        
        if dati_mercato["valido"]:
            prezzo_attuale = dati_mercato["prezzo"]
            #Quantità x Prezzo
            valore_asset = quantita * prezzo_attuale
            
            # Aggiungiamo al totale
            valore_totale += valore_asset
            
            #per il frontend
            dettaglio_azioni.append({
                "ticker": ticker,
                "quantita": quantita,
                "prezzo_attuale": prezzo_attuale,
                "valore_totale_asset": round(valore_asset, 2)
            })
        else:
            print(f"Attenzione: Impossibile recuperare il prezzo per {ticker}")

    #JSON finale
    return {
        "portfolio_id": id,
        "nome_portfolio": portafoglio.name,
        "valore_totale": round(valore_totale, 2),
        "assets": dettaglio_azioni
    }


@router.get("/{id}/profit-loss")
def calcola_profitto_perdita_portafoglio(id: int, db: Session = Depends(get_db)):
    """
    Calcola il profitto/perdita (P&L) sia delle singole azioni sia complessivo del portafoglio
    """
    #Recuper il portafoglio dal Db
    portafoglio = db.query(Portfolio).filter(Portfolio.id == id).first()
    
    if not portafoglio:
        raise HTTPException(status_code=404, detail="Portafoglio non trovato.")
        
    totale_acquisto = 0.0
    totale_attuale = 0.0
    breakdown_azioni = []

    #Analizza ogni singola azione nel portafoglio
    for azione in portafoglio.stocks:
        ticker = azione.ticker
        quantita = azione.quantita
        prezzo_acquisto = azione.prezzo_acquisto
        
        #Recuperiamo il prezzo di mercato corrente
        dati_mercato = ottieni_prezzo_live(ticker)
        
        if dati_mercato["valido"]:
            prezzo_attuale = dati_mercato["prezzo"]
            
            #Formule per la singola azione
            valore_acquisto = quantita * prezzo_acquisto
            valore_attuale = quantita * prezzo_attuale
            profit_loss_assoluto = valore_attuale - valore_acquisto
            
            #Calcolo della variazione percentuale dell'asset
            variazione_percentuale = ((prezzo_attuale - prezzo_acquisto) / prezzo_acquisto) * 100 if prezzo_acquisto > 0 else 0.0
            
            
            totale_acquisto += valore_acquisto
            totale_attuale += valore_attuale
            
            # Aggiungiamo i dati analitici di questa azione alla lista
            breakdown_azioni.append({
                "ticker": ticker,
                "quantita": quantita,
                "prezzo_acquisto": prezzo_acquisto,
                "prezzo_attuale": prezzo_attuale,
                "valore_acquisto_totale": round(valore_acquisto, 2),
                "valore_attuale_totale": round(valore_attuale, 2),
                "profit_loss": round(profit_loss_assoluto, 2),
                "performance_percentuale": round(variazione_percentuale, 2)
            })
        else:
            print(f"Impossibile recuperare i dati correnti per il ticker: {ticker}")

    #Calcoli r complessivo
    profit_loss_complessivo = totale_attuale - totale_acquisto
    performance_totale_percentuale = (profit_loss_complessivo / totale_acquisto) * 100 if totale_acquisto > 0 else 0.0

    #Risposta 
    return {
        "portfolio_id": id,
        "nome_portfolio": portafoglio.name,
        "capitale_investito_totale": round(totale_acquisto, 2),
        "valore_di_mercato_attuale": round(totale_attuale, 2),
        "profit_loss_complessivo": round(profit_loss_complessivo, 2),
        "performance_complessiva_percentuale": round(performance_totale_percentuale, 2),
        "analisi_dettagliata_asset": breakdown_azioni
    }