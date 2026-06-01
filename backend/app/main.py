from fastapi import FastAPI
from app.database.db import engine, Base
from app.api.auth_routes import router as auth_router

import app.models.portfolio_models
import app.models.user_model

from app.api.auth_routes import (
    router as auth_router
)

Base.metadata.create_all(bind=engine) #x creare tutte le tabelle dei models

app = FastAPI()
app.include_router(auth_router)


@app.get("/")
def root():
    return {"message": "Backend running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}