from pydantic import BaseModel
from datetime import date


class StockCreate(BaseModel):

    ticker: str

    quantita: float

    prezzo_acquisto: float

    portfolio_id: int

    data_acquisto: date | None = None

    settore: str | None = None

    mercato: str | None = None


class StockUpdate(BaseModel):

    ticker: str

    quantita: float

    prezzo_acquisto: float

    data_acquisto: date | None = None

    settore: str | None = None

    mercato: str | None = None


class StockResponse(BaseModel):

    id: int

    ticker: str

    quantita: float

    prezzo_acquisto: float

    portfolio_id: int

    data_acquisto: date | None = None

    settore: str | None = None

    mercato: str | None = None

    class Config:
        from_attributes = True