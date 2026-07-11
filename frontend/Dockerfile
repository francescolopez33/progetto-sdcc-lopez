#Usa immagine ufficiale di Node.js 
FROM node:20-alpine

#Imposta cartella di lavoro nel cont
WORKDIR /app

#Copia i file delle dipendenze
COPY package*.json ./

#Installa le librerie di React
RUN npm install

#Copia tutto il codice del frontend nel container
COPY . .

#porta di ascolto
EXPOSE 5173

#Avvia il server 

CMD ["npm", "run", "dev", "--", "--host"]


