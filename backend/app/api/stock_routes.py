from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session
from app.database.db import SessionLocal

from app.models.stock_model import Stock
from app.models.portfolio_models import Portfolio
from app.models.user_model import User

from app.schemas.stock_schema import (
    StockCreate,
    StockUpdate,
    StockResponse
)
from app.utils.auth_utils import (
    get_current_user
)

router = APIRouter(
    prefix="/stocks",
    tags=["Stocks"] #Crea la sezione Stocks su Swagger
)

#Funzione per aprire e chiudere la comunicazione col db
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "",
    response_model=StockResponse
)
def crea_stock(
        stock: StockCreate, #I dati inviati dall'utente 
        utente: User = Depends(get_current_user), #Verifica che l'utente abbia il Token
        db: Session = Depends(get_db)
):
    
    #cerchiamo nel DB se esiste un portafoglio con l'ID richiesto 
    #MA CHE APPARTENGA allo stesso utente che sta facendo la richiesta.
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == stock.portfolio_id,
        Portfolio.user_id == utente.id
    ).first()

    if portfolio is None:
        #Se non esiste, o se l'utente sta provando a modificare il portafoglio di un altro, blocchiamo la richiesta dando errore 404.
        raise HTTPException(
            status_code=404,
            detail="Portfolio non trovato."
        )

    
    #nuova azione da inserire nel database
    nuovo_stock = Stock(
        #Usiamo .upper() così se l'utente scrive "aapl", il DB salva "AAPL" in maiuscolo
        ticker=stock.ticker.upper(),
        quantita=stock.quantita,
        prezzo_acquisto=stock.prezzo_acquisto,
        portfolio_id=stock.portfolio_id
    )

    #SALVATAGGIO
    db.add(nuovo_stock) #Aggiunge alla sessione
    db.commit()         #Conferma la scritura nel db
    db.refresh(nuovo_stock) #Recupera i dati 

    #restituisce l'azione creata come risposta JSON
    return nuovo_stock


@router.get(
    "",
    response_model=list[StockResponse]
)
def lista_stock( #Restituisce tutti gli stock appartenenti ai portfolio dell'utente
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    stocks = db.query(Stock).join(
        Portfolio
    ).filter(
        Portfolio.user_id == utente.id
    ).all()

    return stocks

@router.get(
    "/{stock_id}",
    response_model=StockResponse
)
def dettaglio_stock( #dettaglio singolo stock
        stock_id: int,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    stock = db.query(Stock).join(
        Portfolio
    ).filter(
        Stock.id == stock_id,
        Portfolio.user_id == utente.id
    ).first()

    if stock is None:

        raise HTTPException(
            status_code=404,
            detail="Stock non trovato."
        )

    return stock


@router.put(
    "/{stock_id}",
    response_model=StockResponse
)
def modifica_stock(
        stock_id: int,
        dati: StockUpdate,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    stock = db.query(Stock).join(
        Portfolio
    ).filter(
        Stock.id == stock_id,
        Portfolio.user_id == utente.id
    ).first()

    if stock is None:

        raise HTTPException(
            status_code=404,
            detail="Stock non trovato."
        )

    stock.ticker = dati.ticker.upper()

    stock.quantita = dati.quantita

    stock.prezzo_acquisto = dati.prezzo_acquisto

    db.commit()

    db.refresh(stock)

    return stock


#elimina stock
@router.delete("/{stock_id}")
def elimina_stock(
        stock_id: int,
        utente: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):

    stock = db.query(Stock).join(
        Portfolio
    ).filter(
        Stock.id == stock_id,
        Portfolio.user_id == utente.id
    ).first()

    if stock is None:

        raise HTTPException(
            status_code=404,
            detail="Stock non trovato."
        )

    db.delete(stock)

    db.commit()

    return {
        "message": "Stock eliminato correttamente."
    }