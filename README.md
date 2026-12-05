# Stock Portfolio Cloud
Un'applicazione web full-stack per la gestione di portafogli azionari personali, il monitoraggio dei dati di mercato e l'analisi delle performance tramite dashboard interattive e approfondimenti generati dall'intelligenza artificiale.

## Panoramica

Stock Portfolio Cloud consente a un utente registrato di creare e gestire uno o più portafogli di investimento, aggiungere posizioni azionarie manualmente o importarle da file CSV/JSON, e consultare la valutazione del portafoglio insieme alle metriche di profitto/perdita. L'interfaccia web include dashboard e grafici, mentre il backend espone API REST e si integra con servizi esterni per i dati di mercato e l'IA generativa.

## Funzionalità principali

### Account utente e controllo degli accessi
- Registrazione e login degli utenti.
- Hashing delle password prima del salvataggio nel database.
- Autenticazione basata su JWT.
- Accesso ai portafogli e alle relative posizioni azionarie limitato al singolo utente proprietario.

### Gestione di portafogli e posizioni
- Creazione, elenco, rinomina ed eliminazione dei portafogli.
- Aggiunta manuale di posizioni azionarie.
- Importazione di posizioni azionarie da file CSV o JSON.
- Memorizzazione di ticker, quantità, prezzo di acquisto e, facoltativamente, data di acquisto, settore e mercato.
- Aggiornamento di una posizione esistente quando si importa un ticker già presente nel portafoglio selezionato.

### Dati di mercato e analisi del portafoglio
- Ricerca e validazione dei ticker azionari.
- Recupero dei prezzi delle azioni e dei dati storici di chiusura tramite `yfinance` (fonte dati Yahoo Finance).
- Calcolo del valore attuale del portafoglio, del capitale investito, del profitto/perdita assoluto e della performance percentuale.
- Analisi delle performance a livello di singola posizione e identificazione degli asset con rendimento migliore e peggiore.
- Visualizzazione dell'allocazione del portafoglio e dell'andamento storico dei prezzi tramite grafici.

### Funzionalità di IA generativa
- Generazione di un riepilogo testuale del portafoglio, incluse osservazioni su performance e diversificazione.
- Richiesta di analisi su un singolo ticker basata sui prezzi storici recenti e sulle notizie disponibili.
- Ricezione di descrizioni generate dall'IA e suggerimenti su titoli simili.

Le funzionalità di IA utilizzano le API Gemini di Google tramite l'SDK Python Google Gen AI. La loro disponibilità dipende da una chiave API valida e dal servizio esterno.

## Stack tecnologico

| Area | Tecnologie |
|---|---|
| Frontend | React, Vite, JavaScript, React Router, Axios, Recharts |
| Backend | Python 3.10, FastAPI, Pydantic, SQLAlchemy, Uvicorn |
| Database | PostgreSQL 15, driver PostgreSQL (`psycopg2-binary`) |
| Autenticazione | JWT (`python-jose`), Passlib, bcrypt |
| Dati di mercato | `yfinance` |
| IA generativa | Google Gen AI SDK, Gemini API |
| Containerizzazione | Docker, Docker Compose |

## Architettura

L'applicazione è suddivisa in tre servizi orchestrati localmente tramite Docker Compose:

```text
Browser
   |
   v
Frontend React + Vite (localhost:5173)
   |
   | HTTP / API REST
   v
Backend FastAPI (localhost:8000)
   |                     |
   v                     v
PostgreSQL           Servizi esterni
(porta 5432)         - Dati Yahoo Finance tramite yfinance
                     - Gemini API
```

Il frontend comunica con il backend FastAPI tramite richieste HTTP. Il backend gestisce l'autenticazione, le operazioni sui portafogli, i calcoli finanziari e le integrazioni con i servizi esterni. PostgreSQL memorizza gli account utente, i portafogli e le posizioni azionarie. Docker Compose avvia i container del frontend, del backend e del database.

## Struttura del repository

```text
.
├── backend/
│   ├── app/
│   │   ├── api/          # Rotte delle API REST
│   │   ├── database/     # Engine e sessioni SQLAlchemy
│   │   ├── models/       # Modelli del database
│   │   ├── schemas/      # Schemi Pydantic per richieste e risposte
│   │   ├── services/     # Servizi di autenticazione, finanza e IA
│   │   ├── utils/        # Utility per autenticazione e sicurezza
│   │   └── main.py       # Entry point dell'applicazione FastAPI
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Componenti UI condivisi e grafici
│   │   ├── pages/        # Dashboard, portafogli, caricamento, analisi, IA, login/registrazione
│   │   └── services/     # Client API e helper di autenticazione
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Requisiti

- Docker Engine o Docker Desktop.
- Docker Compose v2 (`docker compose`).
- Una chiave API di Google Gemini per utilizzare le funzionalità di IA generativa.

La configurazione Compose fornita è pensata per lo sviluppo locale. Consulta le note di sicurezza riportate di seguito prima di pubblicare o distribuire il progetto.

## Configurazione

Il file Compose fa riferimento a due file di ambiente non inclusi nel repository. Creali prima di avviare l'applicazione.

### 1. File di ambiente del backend

Crea `backend/.env` con le seguenti variabili:

```dotenv
SECRET_KEY=replace_with_a_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=your_gemini_api_key
```

Genera un valore sicuro per `SECRET_KEY`, ad esempio con Python:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Non effettuare il commit di questo file e non condividere la chiave API. Il file `.gitignore` nella root esclude già i file `.env`.

### 2. File di ambiente del frontend

Crea un file vuoto `frontend/.env`. L'attuale configurazione Compose lo dichiara come `env_file`, sebbene il codice del frontend al momento non legga alcuna variabile d'ambiente `VITE_`.

### 3. Nota sulla configurazione del database — obbligatoria prima della pubblicazione

L'attuale `docker-compose.yml` contiene una password PostgreSQL fissa per lo sviluppo e la ripete nella `DATABASE_URL` del backend. Non pubblicare né distribuire il progetto con questi valori. Sostituiscili con l'interpolazione delle variabili d'ambiente di Compose prima di rendere pubblico il repository.

Crea un file `.env` nella directory principale (deve restare non tracciato da Git):

```dotenv
POSTGRES_USER=portfolio_user
POSTGRES_PASSWORD=replace_with_a_unique_dev_password
POSTGRES_DB=portfolio_db
```

Aggiorna poi la sezione `environment` del servizio `db` in `docker-compose.yml`:

```yaml
environment:
  POSTGRES_USER: ${POSTGRES_USER}
  POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
  POSTGRES_DB: ${POSTGRES_DB}
```

Aggiorna la voce `DATABASE_URL` del servizio `backend`:

```yaml
environment:
- DATABASE_URL=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
```

Mantieni i valori reali esclusivamente nel file `.env` non tracciato nella root. Usa una password univoca e non riutilizzare password di account reali. Il file `.env` del backend resta separato e contiene le impostazioni JWT e Gemini mostrate sopra.

Inoltre, il file Compose avvia il backend dopo l'avvio del container del database, ma non definisce un health check per quest'ultimo. Al primo avvio, il backend potrebbe tentare di connettersi prima che PostgreSQL sia pronto. Se accade, controlla i log e riavvia il backend una volta che il database è operativo; l'aggiunta di un health check in Compose con `depends_on: condition: service_healthy` è il miglioramento consigliato.

## Avvio con Docker Compose

Dalla root del repository, dopo aver creato `.env`, `backend/.env` e il file vuoto `frontend/.env`, e aver applicato la modifica alla configurazione del database indicata sopra:

```bash
docker compose up --build
```

I servizi sono esposti ai seguenti indirizzi:

| Servizio | Indirizzo |
|---|---|
| Frontend React | http://localhost:5173 |
| Backend FastAPI | http://localhost:8000 |
| Documentazione interattiva API (Swagger UI) | http://localhost:8000/docs |
| Endpoint di stato API (health) | http://localhost:8000/health |

Registra un utente tramite l'interfaccia web, effettua l'accesso, crea un portafoglio e aggiungi le posizioni manualmente oppure importa un file CSV/JSON. Le funzionalità legate ai dati di mercato e all'IA richiedono una connessione Internet; le funzionalità di IA richiedono inoltre una `GEMINI_API_KEY` valida.

Per fermare i container mantenendo il volume del database:

```bash
docker compose down
```

Per fermare i container ed eliminare anche il volume del database e i relativi dati salvati:

```bash
docker compose down --volumes
```

## Formato dei file di importazione

L'endpoint di importazione del portafoglio accetta file `.csv` e `.json`. Ogni record deve includere questi campi:

- `ticker`
- `quantita`
- `prezzo_acquisto`

I seguenti campi sono facoltativi:

- `data_acquisto` (data nel formato `YYYY-MM-DD`)
- `settore`
- `mercato`

Esempio CSV:

```csv
ticker,quantita,prezzo_acquisto,data_acquisto,settore,mercato
AAPL,5,170.50,2025-01-15,Technology,NASDAQ
MSFT,3,410.00,2025-02-10,Technology,NASDAQ
```

Esempio JSON:

```json
[
  {
    "ticker": "AAPL",
    "quantita": 5,
    "prezzo_acquisto": 170.50,
    "data_acquisto": "2025-01-15",
    "settore": "Technology",
    "mercato": "NASDAQ"
  },
  {
    "ticker": "MSFT",
    "quantita": 3,
    "prezzo_acquisto": 410.00,
    "data_acquisto": "2025-02-10",
    "settore": "Technology",
    "mercato": "NASDAQ"
  }
]
```

## Principali gruppi di API

Il backend espone endpoint REST raggruppati per area funzionale:

| Prefisso | Scopo |
|---|---|
| `/auth` | Registrazione, login e informazioni sull'utente corrente |
| `/portfolio` | Operazioni CRUD sui portafogli, valutazione, profitto/perdita, importazione e inserimento manuale delle posizioni |
| `/stocks` | Operazioni CRUD sulle posizioni azionarie |
| `/finance` | Ricerca ticker, recupero prezzi e dati storici |
| `/ai` | Analisi e approfondimenti sul portafoglio e sui singoli titoli |

Per gli schemi di richiesta e risposta, consulta la documentazione interattiva all'indirizzo `http://localhost:8000/docs` mentre il backend è in esecuzione.

## Test e verifica

Il repository include due script esplorativi per le API Gemini (`backend/test_gemini.py` e `backend/test_models.py`) che richiedono una chiave API valida e accesso a Internet. Si tratta di verifiche di integrazione per il servizio esterno Gemini, non di una suite completa di test automatizzati per l'applicazione.

Una verifica completa end-to-end richiede Docker, PostgreSQL, l'accesso funzionante ai dati di mercato esterni e (per le funzionalità di IA) una chiave API Gemini valida. Il repository non è stato validato qui avviando l'intero stack.

## Sicurezza, limitazioni e uso responsabile

- **Progetto di sviluppo:** la configurazione Docker Compose fornita è destinata allo sviluppo locale e non è pronta per la produzione così com'è.
- **Credenziali:** sostituisci le credenziali fisse del database in `docker-compose.yml`; non effettuare mai il commit di file `.env`, chiavi API, segreti JWT o credenziali reali.
- **Endpoint di test IA:** `/ai/test` attualmente accetta un prompt senza richiedere autenticazione. Proteggi o rimuovi questo endpoint prima di esporre pubblicamente il backend per evitare usi non autorizzati dell'integrazione Gemini.
- **Memorizzazione dell'autenticazione:** il frontend salva il token JWT nel `localStorage` del browser. Si tratta di una soluzione semplice a scopo didattico; valuta una strategia più sicura per la gestione di sessioni e token prima di un utilizzo in produzione.
- **CORS e URL delle API:** il backend consente attualmente l'origine locale di Vite e i client API del frontend puntano a `127.0.0.1:8000`. Configura questi valori per qualsiasi deployment non locale.
- **Dati di mercato:** `yfinance` recupera i dati da Yahoo Finance; disponibilità, completezza e frequenza di aggiornamento dipendono dal provider esterno. Il progetto non gestisce un feed proprietario di dati di mercato.
- **Output dell'IA:** i riepiloghi e i suggerimenti sui titoli generati possono essere incompleti o imprecisi. Sono funzionalità informative sperimentali e non costituiscono consulenza finanziaria né raccomandazioni di investimento personalizzate.
- **Deployment cloud:** in questo repository non sono inclusi script di deployment AWS, definizioni di infrastruttura o risorse cloud. Lo stato attuale supporta l'esecuzione locale containerizzata tramite Docker Compose, non un servizio distribuito in cloud.
- **Schema del database:** le tabelle vengono create da SQLAlchemy all'avvio dell'applicazione; non è incluso alcun flusso di migrazione del database.

## Contesto del progetto

Questo repository fa parte di un progetto universitario di gruppo. Quando lo presenti in un CV o in un portfolio, descrivilo come un progetto collaborativo e specifica con precisione il tuo contributo individuale.
