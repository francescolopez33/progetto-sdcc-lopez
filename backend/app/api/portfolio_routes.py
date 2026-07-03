from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session
from app.services.finance_service import ottieni_prezzo_live
from app.database.db import SessionLocal
from app.models.portfolio_models import Portfolio
from app.models.user_model import User
from app.models.stock_model import Stock
from datetime import datetime
from app.schemas.stock_schema import (
    StockCreate,
    StockUpdate,
    StockResponse
)
import csv
import json
import io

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
def calcola_valutazione_portafoglio(
    id: int, 
    utente: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """
    Calcola il valore totale di mercato di un portafoglio sommando il valore di tutte le sue azioni.
    """
    #Recupero il portafoglio CONTROLLANDO CHE SIA DELL'UTENTE LOGGATO
    portafoglio = db.query(Portfolio).filter(
        Portfolio.id == id,
        Portfolio.user_id == utente.id
    ).first()
    
    if not portafoglio:
        raise HTTPException(status_code=404, detail="Portafoglio non trovato o accesso negato.")
        
    valore_totale = 0.0
    dettaglio_azioni = []

    #Ciclo su tutte le azioni associate 
    for azione in portafoglio.stocks:
        ticker = azione.ticker
        quantita = azione.quantita 
        
        dati_mercato = ottieni_prezzo_live(ticker)
        
        if dati_mercato["valido"]:
            prezzo_attuale = dati_mercato["prezzo"]
            valore_asset = quantita * prezzo_attuale
            valore_totale += valore_asset
            
            dettaglio_azioni.append({
                "ticker": ticker,
                "quantita": quantita,
                "prezzo_attuale": prezzo_attuale,
                "valore_totale_asset": round(valore_asset, 2)
            })

    return {
        "portfolio_id": id,
        "nome_portfolio": portafoglio.name,
        "valore_totale": round(valore_totale, 2),
        "assets": dettaglio_azioni
    }


@router.get("/{id}/profit-loss")
def calcola_profitto_perdita_portafoglio(
    id: int, 
    utente: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """
    Calcola il profitto/perdita (P&L) sia delle singole azioni sia complessivo del portafoglio
    """
    #Recupero il portafoglio CONTROLLANDO CHE SIA DELL'UTENTE LOGGATO
    portafoglio = db.query(Portfolio).filter(
        Portfolio.id == id,
        Portfolio.user_id == utente.id 
    ).first()
    
    if not portafoglio:
        raise HTTPException(status_code=404, detail="Portafoglio non trovato o accesso negato.")
        
    totale_acquisto = 0.0
    totale_attuale = 0.0
    breakdown_azioni = []

    for azione in portafoglio.stocks:
        ticker = azione.ticker
        quantita = azione.quantita
        prezzo_acquisto = azione.prezzo_acquisto
        
        dati_mercato = ottieni_prezzo_live(ticker)
        
        if dati_mercato["valido"]:
            prezzo_attuale = dati_mercato["prezzo"]
            
            valore_acquisto = quantita * prezzo_acquisto
            valore_attuale = quantita * prezzo_attuale
            profit_loss_assoluto = valore_attuale - valore_acquisto
            variazione_percentuale = ((prezzo_attuale - prezzo_acquisto) / prezzo_acquisto) * 100 if prezzo_acquisto > 0 else 0.0
            
            totale_acquisto += valore_acquisto
            totale_attuale += valore_attuale
            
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

    profit_loss_complessivo = totale_attuale - totale_acquisto
    performance_totale_percentuale = (profit_loss_complessivo / totale_acquisto) * 100 if totale_acquisto > 0 else 0.0

    return {
        "portfolio_id": id,
        "nome_portfolio": portafoglio.name,
        "capitale_investito_totale": round(totale_acquisto, 2),
        "valore_di_mercato_attuale": round(totale_attuale, 2),
        "profit_loss_complessivo": round(profit_loss_complessivo, 2),
        "performance_complessiva_percentuale": round(performance_totale_percentuale, 2),
        "analisi_dettagliata_asset": breakdown_azioni
    }

@router.post("/{portfolio_id}/upload")
async def upload_portfolio_file(
        portfolio_id: int,
        file: UploadFile = File(...),
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):
  
    #Verifica Portafoglio
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if portfolio is None:
        raise HTTPException(status_code=404, detail="Portfolio non trovato.")

    #Lettura del file in memoria
    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Formato file non supportato. Usa la codifica UTF-8.")

    #parsing
    dati_estratti = []
    filename = file.filename.lower()

    try:
        if filename.endswith(".json"):
            dati_estratti = json.loads(text)
            if not isinstance(dati_estratti, list):
                raise ValueError("Il file JSON deve contenere una lista di oggetti (array).")
        
        elif filename.endswith(".csv"):
            # CSV convertendo in una lista di dizionari
            reader = csv.DictReader(io.StringIO(text))
            dati_estratti = [row for row in reader]
            
        else:
            raise HTTPException(status_code=400, detail="Estensione non supportata. Carica solo .csv o .json")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Errore nella lettura del file: {str(e)}")

    #VALIDAZIONE 
    azioni_valide = []
    
    if len(dati_estratti) == 0:
        raise HTTPException(status_code=400, detail="Il file è vuoto.")

    for riga in dati_estratti:
        #Standardizziamo le chiavi 
        riga_pulita = {k.strip().lower(): str(v).strip() for k, v in riga.items() if k}
        
        if "ticker" not in riga_pulita or "quantita" not in riga_pulita or "prezzo_acquisto" not in riga_pulita:
            raise HTTPException(status_code=400, detail="Formato errato. Ogni riga deve avere 'ticker', 'quantita' e 'prezzo_acquisto'.")
            
        try:
            ticker = riga_pulita["ticker"].upper()
            quantita = float(riga_pulita["quantita"])
            prezzo_acquisto = float(riga_pulita["prezzo_acquisto"])
            
            if quantita <= 0 or prezzo_acquisto < 0:
                raise ValueError
                
# LETTURA CAMPI OPZIONALI AGGIUNTI PER SODDISFARE LA TRACCIA
            # 1. Data di acquisto (parsing da YYYY-MM-DD a oggetto Date)
            data_acquisto_str = riga_pulita.get("data_acquisto")
            data_acquisto_obj = None
            if data_acquisto_str and data_acquisto_str != "None":
                try:
                    data_acquisto_obj = datetime.strptime(data_acquisto_str, "%Y-%m-%d").date()
                except ValueError:
                    pass # Se la data è malformata, la ignoriamo per non bloccare l'upload
            
            # 2. Settore e Mercato
            settore = riga_pulita.get("settore")
            mercato = riga_pulita.get("mercato")
                
            azioni_valide.append({
                "ticker": ticker,
                "quantita": quantita,
                "prezzo_acquisto": prezzo_acquisto,
                "data_acquisto": data_acquisto_obj,
                "settore": settore if settore and settore != "None" else None,
                "mercato": mercato if mercato and mercato != "None" else None
            })
        except ValueError:
            raise HTTPException(
                status_code=400, 
                detail=f"Dati non validi per '{riga_pulita.get('ticker', 'Sconosciuto')}'. Controlla numeri e date."
            )


    #SALVATAGGIO NEL DATABASE 
    azioni_aggiunte = 0
    azioni_aggiornate = 0

    for dati in azioni_valide:
        #Controll se l'azione esiste già in questo portafoglio
        stock_esistente = db.query(Stock).filter(
            Stock.portfolio_id == portfolio.id,
            Stock.ticker == dati["ticker"]
        ).first()

        if stock_esistente:
            #Se esiste, la AGGIORNIAMO con i nuovi dati del file
            stock_esistente.quantita = dati["quantita"]
            stock_esistente.prezzo_acquisto = dati["prezzo_acquisto"]
            stock_esistente.data_acquisto = dati["data_acquisto"]
            stock_esistente.settore = dati["settore"]
            stock_esistente.mercato = dati["mercato"]
            azioni_aggiornate += 1
        else:
            #Se non esiste, CREIAMO una nuova riga nel DB
            nuovo_stock = Stock(
                portfolio_id=portfolio.id,
                ticker=dati["ticker"],
                quantita=dati["quantita"],
                prezzo_acquisto=dati["prezzo_acquisto"],
                data_acquisto=dati["data_acquisto"],
                settore=dati["settore"],
                mercato=dati["mercato"]
            )
            db.add(nuovo_stock)
            azioni_aggiunte += 1

    # Salviamo definitivamente le modifiche nel db
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Errore durante il salvataggio nel database: {str(e)}")

    #Risposta finale 
    return {
        "message": "Upload completato con successo!",
        "azioni_aggiunte_nuove": azioni_aggiunte,
        "azioni_aggiornate": azioni_aggiornate,
        "totale_azioni_valide": len(azioni_valide)
    
    }


@router.post("/{portfolio_id}/stocks")
def aggiungi_azione_manuale(
        portfolio_id: int,
        dati_azione: StockCreate, # Usa lo schema che hai aggiornato prima!
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):
    # Verifica che il portafoglio esista e appartenga all'utente
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio non trovato o accesso negato.")
        
    # Controlla se l'azione esiste già per aggiornarla, altrimenti la crea
    stock_esistente = db.query(Stock).filter(
        Stock.portfolio_id == portfolio.id,
        Stock.ticker == dati_azione.ticker.upper()
    ).first()

    if stock_esistente:
        stock_esistente.quantita += dati_azione.quantita # Aggiungiamo alla quantità esistente
        # Calcolo del nuovo prezzo medio di carico (semplificato)
        stock_esistente.prezzo_acquisto = ((stock_esistente.prezzo_acquisto * (stock_esistente.quantita - dati_azione.quantita)) + (dati_azione.prezzo_acquisto * dati_azione.quantita)) / stock_esistente.quantita
        
        # Aggiorna i campi opzionali se forniti
        if dati_azione.data_acquisto: stock_esistente.data_acquisto = dati_azione.data_acquisto
        if dati_azione.settore: stock_esistente.settore = dati_azione.settore
        if dati_azione.mercato: stock_esistente.mercato = dati_azione.mercato
    else:
        nuovo_stock = Stock(
            portfolio_id=portfolio.id,
            ticker=dati_azione.ticker.upper(),
            quantita=dati_azione.quantita,
            prezzo_acquisto=dati_azione.prezzo_acquisto,
            data_acquisto=dati_azione.data_acquisto,
            settore=dati_azione.settore,
            mercato=dati_azione.mercato
        )
        db.add(nuovo_stock)

    db.commit()
    return {"message": f"Azione {dati_azione.ticker.upper()} inserita manualmente con successo."}