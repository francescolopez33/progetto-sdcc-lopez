from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.db import Base

#per la creazione della tabelle utente che ha id, username, email, pass, data
class User(Base):

    #Nome tabella nel database
    __tablename__ = "users"

    #Chiave primaria
    id = Column(Integer, primary_key=True, index=True)

    #username utente
    username = Column(
        String,
        nullable=False
    )

    #Email login
    email = Column(
        String,
        unique=True, #perchè deve essere unica
        nullable=False
    )

    #Password hashata
    hashed_password = Column(
        String,
        nullable=False
    )

    #Data di creazione dell account
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    #un utente può avere più portfolio
    portfolios = relationship(
        "Portfolio",
        back_populates="utente"
    )