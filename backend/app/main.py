from fastapi import FastAPI
from app.database.db import engine, Base

import app.models.portfolio_models

Base.metadata.create_all(bind=engine) #x creare tutte le tabelle dei models

app = FastAPI()


@app.get("/")
def root():
    return {"message": "Backend running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}