from passlib.context import CryptContext
from jose import jwt, JWTError
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
import os

load_dotenv()

#Configurazione algoritmo per hash password
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


#Endpoint login usato da Swagger OAuth2
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)

# Config JWT
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")


def genera_hash_password(password: str):
    #Trasforma password normale in password hashata.

    return pwd_context.hash(password)



def verifica_password(password_normale, password_hashata):
    #Controlla se password inserita coincide con quella salvata nel DB.

    return pwd_context.verify(
        password_normale,
        password_hashata
    )



#creare il token jwt
def crea_token_accesso(dati: dict):


    return jwt.encode(
        dati,
        SECRET_KEY,
        algorithm=ALGORITHM
    )



#decodificare il token di JWT
def decodifica_token(token: str):
 
    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        return payload

    except JWTError:

        return None