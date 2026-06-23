import { useState } from "react";
import Layout from "../components/Layout";
import { financeApi } from "../services/financeApi";
import "./UploadPage.css";

function UploadPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ tipo: "", messaggio: "" });

  //LEGGIAMO L'ID DINAMICO
  const activePortfolioId = localStorage.getItem("activePortfolioId");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setStatus({ tipo: "", messaggio: "" });
  };

  const handleUpload = async () => {
    if (!activePortfolioId) {
        setStatus({ tipo: "errore", messaggio: "Seleziona un portafoglio dal menu in alto prima di caricare." });
        return;
    }
    if (!file) {
      setStatus({ tipo: "errore", messaggio: "Per favore, seleziona un file CSV o JSON." });
      return;
    }

    setLoading(true);
    setStatus({ tipo: "", messaggio: "" });

    try {
      // USIAMO L'ID DINAMICO
      const risultato = await financeApi.uploadPortfolioFile(activePortfolioId, file);

      setStatus({
        tipo: "successo",
        messaggio: `${risultato.message} (Aggiunte: ${risultato.azioni_aggiunte_nuove}, Aggiornate: ${risultato.azioni_aggiornate})`,
      });

      setFile(null);
      const input = document.getElementById("fileInput");
      if (input) input.value = "";
    } catch (error) {
      console.error("Errore upload:", error);
      const erroreServer = error.response?.data?.detail || "Errore sconosciuto durante l'upload.";
      setStatus({ tipo: "errore", messaggio: `Errore: ${erroreServer}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="upload-page">
        <div className="upload-page__header">
          <span className="upload-page__eyebrow">Portfolio import</span>
          <h1 className="upload-page__title">Importa dati nel Portafoglio #{activePortfolioId || '?'}</h1>
          <p className="upload-page__description">
            Carica un file <strong>.csv</strong> o <strong>.json</strong> per aggiornare
            le posizioni in modo rapido.
          </p>
        </div>

        <div className="upload-page__grid">
          <div className="upload-card">
            <div className="upload-card__icon">↑</div>

            <div className="upload-card__content">
              <h2 className="upload-card__title">Carica file portafoglio</h2>
              <p className="upload-card__subtitle">
                Supporto per file CSV e JSON con ticker, quantità e prezzo di acquisto.
              </p>

              <label htmlFor="fileInput" className="file-picker">
                <div className="file-picker__main">
                  <span className="file-picker__button">Scegli file</span>
                  <span className="file-picker__name">
                    {file ? file.name : "Nessun file selezionato"}
                  </span>
                </div>
                <span className="file-picker__hint">Formati supportati: .csv, .json</span>
              </label>

              <input
                id="fileInput"
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
                className="file-input-hidden"
              />

              <button
                onClick={handleUpload}
                disabled={!file || loading || !activePortfolioId}
                className="upload-button"
              >
                {loading ? "Caricamento in corso..." : "Carica file"}
              </button>

              {status.messaggio && (
                <div
                  className={`upload-alert ${
                    status.tipo === "successo" ? "upload-alert--success" : "upload-alert--error"
                  }`}
                >
                  {status.messaggio}
                </div>
              )}
            </div>
          </div>

          <aside className="upload-rules">
            <div className="upload-rules__badge">Regole</div>
            <h3 className="upload-rules__title">Formato richiesto</h3>
            <p className="upload-rules__text">
              Il file deve rispettare una struttura minima per essere elaborato.
            </p>
            <ul className="upload-rules__list">
              <li>Colonne richieste: ticker, quantita, prezzo_acquisto.</li>
              <li>I ticker devono essere validi, ad esempio AAPL o MSFT.</li>
              <li>Le quantità devono essere maggiori di zero.</li>
              <li>I prezzi di acquisto devono essere valori numerici validi.</li>
            </ul>
          </aside>
        </div>
      </section>
    </Layout>
  );
}

export default UploadPage;