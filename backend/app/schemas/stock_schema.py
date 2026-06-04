from pydantic import BaseModel


class StockCreate(BaseModel):

    ticker: str

    quantita: float

    prezzo_acquisto: float

    portfolio_id: int


class StockUpdate(BaseModel):

    ticker: str

    quantita: float

    prezzo_acquisto: float


class StockResponse(BaseModel):

    id: int

    ticker: str

    quantita: float

    prezzo_acquisto: float

    portfolio_id: int

    class Config:
        from_attributes = True