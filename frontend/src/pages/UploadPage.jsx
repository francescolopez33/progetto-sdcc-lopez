import { useState } from "react";
import Layout from "../components/Layout";
import { financeApi } from "../services/financeApi";
import "./UploadPage.css";

function UploadPage() {
  // Stati Generali
  const [activeTab, setActiveTab] = useState("file"); // 'file' o 'manual'
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ tipo: "", messaggio: "" });
  const activePortfolioId = localStorage.getItem("activePortfolioId");

  // Stati per Upload File
  const [file, setFile] = useState(null);

  // Stati per Inserimento Manuale
  const [manualData, setManualData] = useState({
    ticker: "",
    quantita: "",
    prezzo_acquisto: "",
    data_acquisto: "",
    settore: "",
    mercato: ""
  });

  // --- LOGICA FILE UPLOAD ---
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setStatus({ tipo: "", messaggio: "" });
  };

  const handleUpload = async () => {
    if (!activePortfolioId) return setStatus({ tipo: "errore", messaggio: "Seleziona un portafoglio in alto." });
    if (!file) return setStatus({ tipo: "errore", messaggio: "Seleziona un file CSV o JSON." });

    setLoading(true);
    try {
      const risultato = await financeApi.uploadPortfolioFile(activePortfolioId, file);
      setStatus({ tipo: "successo", messaggio: `${risultato.message} (Aggiunte: ${risultato.azioni_aggiunte_nuove})` });
      setFile(null);
    } catch (error) {
      setStatus({ tipo: "errore", messaggio: `Errore: ${error.response?.data?.detail || "Sconosciuto"}` });
    } finally {
      setLoading(false);
    }
  };

  // --- LOGICA INSERIMENTO MANUALE ---
  const handleManualInputChange = (e) => {
    const { name, value } = e.target;
    setManualData({ ...manualData, [name]: value });
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!activePortfolioId) return setStatus({ tipo: "errore", messaggio: "Seleziona un portafoglio in alto." });
    
    // Preparazione Dati (converte i numeri)
    const payload = {
        ticker: manualData.ticker,
        quantita: parseFloat(manualData.quantita),
        prezzo_acquisto: parseFloat(manualData.prezzo_acquisto),
        portfolio_id: parseInt(activePortfolioId),
        data_acquisto: manualData.data_acquisto || null,
        settore: manualData.settore || null,
        mercato: manualData.mercato || null
    };

    setLoading(true);
    try {
      const risultato = await financeApi.addManualStock(activePortfolioId, payload);
      setStatus({ tipo: "successo", messaggio: risultato.message });
      // Resetta il form
      setManualData({ticker: "", quantita: "", prezzo_acquisto: "", data_acquisto: "", settore: "", mercato: ""});
    } catch (error) {
      setStatus({ tipo: "errore", messaggio: `Errore: ${error.response?.data?.detail || "Sconosciuto"}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="upload-page">
        <div className="upload-page__header">
          <span className="upload-page__eyebrow">Portfolio import</span>
          <h1 className="upload-page__title">Aggiungi Dati al Portafoglio #{activePortfolioId || '?'}</h1>
          
          {/* TABS DI NAVIGAZIONE */}
          <div className="upload-tabs">
            <button 
                className={`tab-btn ${activeTab === 'file' ? 'active' : ''}`}
                onClick={() => { setActiveTab('file'); setStatus({tipo:"", messaggio:""}); }}
            >
                Caricamento Massivo (CSV/JSON)
            </button>
            <button 
                className={`tab-btn ${activeTab === 'manual' ? 'active' : ''}`}
                onClick={() => { setActiveTab('manual'); setStatus({tipo:"", messaggio:""}); }}
            >
                Inserimento Manuale
            </button>
          </div>
        </div>

        <div className="upload-page__grid">
          {/* TAB 1: FILE UPLOAD */}
          {activeTab === 'file' && (
              <div className="upload-card">
                <div className="upload-card__icon">↑</div>
                <div className="upload-card__content">
                  <h2 className="upload-card__title">Carica file portafoglio</h2>
                  <p className="upload-card__subtitle">Supporto per CSV e JSON.</p>
                  
                  <label htmlFor="fileInput" className="file-picker">
                    <div className="file-picker__main">
                      <span className="file-picker__button">Scegli file</span>
                      <span className="file-picker__name">{file ? file.name : "Nessun file selezionato"}</span>
                    </div>
                  </label>
                  <input id="fileInput" type="file" accept=".csv,.json" onChange={handleFileChange} className="file-input-hidden" />
                  
                  <button onClick={handleUpload} disabled={!file || loading || !activePortfolioId} className="upload-button">
                    {loading ? "Caricamento in corso..." : "Carica file"}
                  </button>
                </div>
              </div>
          )}

          {/* TAB 2: INSERIMENTO MANUALE */}
          {activeTab === 'manual' && (
             <div className="upload-card">
                <div className="upload-card__icon">✎</div>
                <div className="upload-card__content">
                  <h2 className="upload-card__title">Inserisci Azione</h2>
                  
                  <form onSubmit={handleManualSubmit} className="manual-form">
                    <div className="form-group-row">
                        <input type="text" name="ticker" placeholder="Ticker (es. AAPL)" value={manualData.ticker} onChange={handleManualInputChange} required />
                        <input type="number" name="quantita" placeholder="Quantità" step="0.01" min="0.01" value={manualData.quantita} onChange={handleManualInputChange} required />
                        <input type="number" name="prezzo_acquisto" placeholder="Prezzo (USD)" step="0.01" min="0" value={manualData.prezzo_acquisto} onChange={handleManualInputChange} required />
                    </div>
                    
                    <p className="form-hint">Campi Opzionali (Dettagli aggiuntivi):</p>
                    <div className="form-group-row opzionali">
                        <input type="date" name="data_acquisto" value={manualData.data_acquisto} onChange={handleManualInputChange} />
                        <input type="text" name="settore" placeholder="Settore (es. Tech)" value={manualData.settore} onChange={handleManualInputChange} />
                        <input type="text" name="mercato" placeholder="Mercato (es. NASDAQ)" value={manualData.mercato} onChange={handleManualInputChange} />
                    </div>
                    
                    <button type="submit" disabled={loading || !activePortfolioId} className="upload-button">
                        {loading ? "Salvataggio..." : "Aggiungi al Portafoglio"}
                    </button>
                  </form>
                </div>
             </div>
          )}

          {/* AREA REGOLE E ALERT */}
          <aside className="upload-rules">
            {status.messaggio && (
                <div className={`upload-alert ${status.tipo === "successo" ? "upload-alert--success" : "upload-alert--error"}`} style={{marginBottom: '20px'}}>
                  {status.messaggio}
                </div>
            )}
            
            <div className="upload-rules__badge">Info</div>
            <h3 className="upload-rules__title">Struttura Dati</h3>
            <p className="upload-rules__text">Campi obbligatori: <strong>Ticker, Quantità, Prezzo</strong>.</p>
            <p className="upload-rules__text" style={{marginTop: '10px'}}>
              Campi aggiuntivi supportati : <strong>Data di Acquisto, Settore, Mercato</strong>.
            </p>
          </aside>
        </div>
      </section>
    </Layout>
  );
}

export default UploadPage;