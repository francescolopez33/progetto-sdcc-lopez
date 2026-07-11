from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm

from app.models.user_model import User
from app.schemas.user_schema import UserRegister, UserResponse
from app.utils.security import verifica_password, crea_token_accesso, genera_hash_password
from app.utils.auth_utils import get_db, get_current_user

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/register", response_model=UserResponse)
def registra_utente(utente: UserRegister, db: Session = Depends(get_db)):
    
    #controllo email duplicata
    email_esistente = db.query(User).filter(User.email == utente.email).first()
    if email_esistente:
        raise HTTPException(status_code=400, detail="Email già registrata.")
    
    password_hashata = genera_hash_password(utente.password)
    nuovo_utente = User(username=utente.username, email=utente.email, hashed_password=password_hashata)
    db.add(nuovo_utente)
    db.commit()
    db.refresh(nuovo_utente)
    return nuovo_utente


@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    utente = db.query(User).filter(User.email == form_data.username).first()
    if not utente:
        raise HTTPException(status_code=401, detail="Credenziali non valide.")
    
    password_valida = verifica_password(form_data.password, utente.hashed_password)
    if not password_valida:
        raise HTTPException(status_code=401, detail="Credenziali non valide.")
    
    token = crea_token_accesso({"sub": utente.email, "id": utente.id})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
def dati_utente_corrente(utente_corrente: User = Depends(get_current_user)):
    return {
        "id": utente_corrente.id,
        "username": utente_corrente.username,
        "email": utente_corrente.email
    }