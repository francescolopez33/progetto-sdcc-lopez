import yfinance as yf

def valida_ticker(ticker: str):
    #Contatta Yahoo Finance per verificare se il ticker esiste. Ritorna un dizionario con l'esito della ricerca.
    
    try:
        #yfinance vuole il ticker in maiuscolo 
        ticker_maiuscolo = ticker.upper()
        azione = yf.Ticker(ticker_maiuscolo)
        
        #Scarichiamo le informazioni di base
        info = azione.info
        
        #Se l'azienda esiste, Yahoo Finance restituisce 
        if "shortName" in info or "longName" in info:
            nome_azienda = info.get("shortName", info.get("longName", "Nome Sconosciuto"))
            return {
                "valido": True,
                "ticker": ticker_maiuscolo,
                "nome": nome_azienda
            }
        else:
            return {"valido": False, "errore": "Ticker non trovato."}
            
    except Exception as e:
        #errore di connessione con yfinance
        return {"valido": False, "errore": f"Errore di comunicazione col mercato: {str(e)}"}
    


def ottieni_prezzo_live(ticker: str):
    #x Recuperare l'ultimo prezzo di mercato disponibile per il ticker passato

    try:
        ticker_maiuscolo = ticker.upper()
        azione = yf.Ticker(ticker_maiuscolo)
        
        #Scarica lo storico di 1 giorno per avere il dato aggiornato
        storico = azione.history(period="1d")
        
        if storico.empty:
            return {"valido": False, "errore": "Nessun dato di prezzo trovato per questo ticker."}
            
        #l'ultimo prezzo disponibile
        prezzo_attuale = float(storico['Close'].iloc[-1])
        
        #Arrotonda a 2 decimali 
        prezzo_arrotondato = round(prezzo_attuale, 2)
        
        return {
            "valido": True,
            "ticker": ticker_maiuscolo,
            "prezzo": prezzo_arrotondato
        }
        
    except Exception as e:
        return {"valido": False, "errore": f"Errore nel recupero del prezzo: {str(e)}"}
    

def ottieni_storico(ticker: str, period: str = "1mo"):
    # Recupera lo storico dei prezzi di chiusura per un dato periodo.
    # Periodi supportati: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
    
    try:
        ticker_maiuscolo = ticker.upper()
        azione = yf.Ticker(ticker_maiuscolo)
        
        # Scarica lo storico 
        storico = azione.history(period=period)
        
        if storico.empty:
            return {"valido": False, "errore": "Nessun dato storico trovato."}
            
       
        storico = storico.dropna(subset=['Close'])
            
        dati_storici = []
        
        # Itera riga per riga la tabella restituita da yfinance
        for data, riga in storico.iterrows():
            # Convertire la data 
            data_formattata = data.strftime("%Y-%m-%d")
            
            # Estrae il prezzo di chiusura arrotondato
            prezzo_chiusura = round(float(riga['Close']), 2)
            
            dati_storici.append({
                "date": data_formattata,
                "close": prezzo_chiusura
            })
            
        return {"valido": True, "dati": dati_storici}
        
    except Exception as e:
        return {"valido": False, "errore": f"Errore nel recupero dello storico: {str(e)}"}