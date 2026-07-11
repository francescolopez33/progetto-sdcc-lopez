#Usa un mini-computer Linux con Python già installato
FROM python:3.10-slim

#Crea la cartella chiamata /app dentro il container e sposta
WORKDIR /app

#Copia il file delle librerie da PC a container
COPY requirements.txt .

#Installa tutte le librerie
RUN pip install --no-cache-dir -r requirements.txt

#Copia il resto del codice sorgente
COPY . .

#porta ascolto container
EXPOSE 8000

#comando per avviare il server quando il container si accende
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]




