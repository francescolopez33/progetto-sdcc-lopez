from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from fastapi.security import OAuth2PasswordRequestForm

from app.utils.security import (
    verifica_password,
    crea_token_accesso,
    oauth2_scheme,
    decodifica_token
)

from app.database.db import SessionLocal
from app.models.user_model import User
from app.schemas.user_schema import (
    UserRegister,
    UserResponse
)
from app.utils.security import genera_hash_password

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


#Dependency sessione database
def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


@router.post(
    "/register",
    response_model=UserResponse
)
def registra_utente(
        utente: UserRegister,
        db: Session = Depends(get_db)
):

    #Controllo dell email, se duplicata
    email_esistente = db.query(User).filter(
        User.email == utente.email
    ).first()

    if email_esistente:

        raise HTTPException(
            status_code=400,
            detail="Email già registrata."
        )

    #Creazione password hashata
    password_hashata = genera_hash_password(
        utente.password
    )

    #crea nuovo utente
    nuovo_utente = User(
        username=utente.username,
        email=utente.email,
        hashed_password=password_hashata
    )

    db.add(nuovo_utente)

    db.commit()

    db.refresh(nuovo_utente)

    return nuovo_utente



@router.post("/login")
def login(
        form_data: OAuth2PasswordRequestForm = Depends(),
        db: Session = Depends(get_db)
):

    #ricerca utente tramite email
    utente = db.query(User).filter(
        User.email == form_data.username
    ).first()

    if not utente:

        raise HTTPException(
            status_code=401,
            detail="Credenziali non valide."
        )

    #per verifica password
    password_valida = verifica_password(
        form_data.password,
        utente.hashed_password
    )

    if not password_valida:

        raise HTTPException(
            status_code=401,
            detail="Credenziali non valide."
        )

    #Genera JWT
    token = crea_token_accesso({

        "sub": utente.email,

        "id": utente.id
    })

    return {

        "access_token": token,

        "token_type": "bearer"
    }


@router.get("/me")
def dati_utente_corrente(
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

    return {

        "id": utente.id,

        "username": utente.username,

        "email": utente.email
    }