from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database.db import Base


class Portfolio(Base):
    __tablename__ = "portfolios"

    #chiave primaria
    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)#nome del portafolio


    #proprietario del portfolio
    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )


    #Relazione verso Utente
    utente = relationship(
        "User",
        back_populates="portfolios"
    )


    #Relazione verso Stock
    stocks = relationship(
        "Stock",
        back_populates="portfolio"
    )