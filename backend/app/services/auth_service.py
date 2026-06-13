from datetime import datetime, timedelta
from jose import jwt
from dotenv import load_dotenv
import os

load_dotenv()

# Config JWT presa da .env
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES")
)


#ricava i dati dall'utente
def crea_access_token(dati: dict):
    #Genera JWT token per utente autenticato.
    

    dati_da_codificare = dati.copy()

    scadenza = datetime.utcnow() + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    dati_da_codificare.update(
        {"exp": scadenza}
    )

    token = jwt.encode(
        dati_da_codificare,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return token


