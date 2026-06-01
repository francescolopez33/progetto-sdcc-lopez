from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv
import os

load_dotenv() #per caricare le var ambiente

DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL) #apre connessione con il datab

SessionLocal = sessionmaker( #crea le sessioni sqlAlchemy
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base() #base per i models