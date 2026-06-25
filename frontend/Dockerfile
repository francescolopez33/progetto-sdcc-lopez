# 1. Usa l'immagine ufficiale di Node.js (versione light)
FROM node:20-alpine

# 2. Imposta la cartella di lavoro nel container
WORKDIR /app

# 3. Copia i file di gestione delle dipendenze
COPY package*.json ./

# 4. Installa le librerie di React/Vite
RUN npm install

# 5. Copia tutto il codice del frontend nel container
COPY . .

# 6. Dichiara che il container ascolterà sulla porta di Vite (5173)
EXPOSE 5173

# 7. Avvia il server di sviluppo di Vite.
# NOTA CRUCIALE: "-- --host" serve a dire a Vite di accettare connessioni da fuori dal container!
CMD ["npm", "run", "dev", "--", "--host"]