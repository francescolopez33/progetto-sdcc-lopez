# 1. Usa un mini-computer Linux con Python già installato
FROM python:3.10-slim

# 2. Crea una cartella chiamata /app dentro il container e spostati lì
WORKDIR /app

# 3. Copia il file delle librerie dal tuo PC al container
COPY requirements.txt .

# 4. Installa tutte le librerie
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copia tutto il resto del tuo codice sorgente
COPY . .

# 6. Dichiara che il container ascolterà sulla porta 8000
EXPOSE 8000

# 7. Il comando per avviare il server quando il container si accende
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]




