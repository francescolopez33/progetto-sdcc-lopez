from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.db import engine, Base

from app.api.auth_routes import router as auth_router
from app.api.portfolio_routes import router as portfolio_router
from app.api.stock_routes import router as stock_router
from app.api.finance_routes import router as finance_router
from app.api.ai_routes import router as ai_router

import app.models.portfolio_models
import app.models.user_model
import app.models.stock_model


Base.metadata.create_all(bind=engine) #x creare tutte le tabelle dei models

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"  #Qui diciamo di accettare richieste da React
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth_router)
app.include_router(portfolio_router)
app.include_router(stock_router)
app.include_router(finance_router)
app.include_router(ai_router)


@app.get("/")
def root():
    return {"message": "Backend running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}