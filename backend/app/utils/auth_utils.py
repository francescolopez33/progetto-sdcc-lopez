from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.user_model import User
from app.utils.security import (
    oauth2_scheme,
    decodifica_token
)


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


def get_current_user(
        token: str = Depends(oauth2_scheme),
        db: Session = Depends(get_db)
):

    payload = decodifica_token(token)

    if payload is None:

        raise HTTPException(
            status_code=401,
            detail="Token non valido."
        )

    email = payload.get("sub")

    utente = db.query(User).filter(
        User.email == email
    ).first()

    if utente is None:

        raise HTTPException(
            status_code=404,
            detail="Utente non trovato."
        )

    return utente