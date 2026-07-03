from sqlalchemy import Column,Integer,String,Float,ForeignKey, Date
from sqlalchemy.orm import relationship

from app.database.db import Base


class Stock(Base):

    # Nome tabella
    __tablename__ = "stocks"

    #Chiave primaria
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    #Ticker azione
    ticker = Column(
        String,
        nullable=False
    )

    #qta posseduta
    quantita = Column(
        Float,
        nullable=False
    )

    #Prezzo medio di acquisto
    prezzo_acquisto = Column(
        Float,
        nullable=False
    )

    #Portfolio proprietario
    portfolio_id = Column(
        Integer,
        ForeignKey("portfolios.id")
    )

    #Relazione con portfolio
    portfolio = relationship(
        "Portfolio",
        back_populates="stocks"
    )

    

    data_acquisto = Column(
        Date,
        nullable=True
    )

    settore = Column(
        String,
        nullable=True
    )

    mercato = Column(
        String,
        nullable=True
    )