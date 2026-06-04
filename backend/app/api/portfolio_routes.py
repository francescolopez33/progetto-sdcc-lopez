from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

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