import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import {
  getPortfolios,
  createPortfolio,
  deletePortfolio,
} from "../services/portfolioService";
import "./PortfolioPaage.css";

function PortfolioPage() {
  const [portfolios, setPortfolios] = useState([]);
  const [nuovoNome, setNuovoNome] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [errore, setErrore] = useState("");
  const [messaggio, setMessaggio] = useState("");

  const caricaPortafogli = async () => {
    try {
      setLoading(true);
      setErrore("");
      const data = await getPortfolios();
      setPortfolios(data);
    } catch (error) {
      console.error("Errore nel caricamento dei portafogli:", error);
      setErrore("Impossibile caricare i portafogli.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    caricaPortafogli();
  }, []);

  const handleCrea = async () => {
    if (!nuovoNome.trim()) return;

    try {
      setCreating(true);
      setErrore("");
      setMessaggio("");

      await createPortfolio(nuovoNome);
      setNuovoNome("");
      setMessaggio("Portafoglio creato correttamente.");
      caricaPortafogli();
    } catch (error) {
      console.error("Errore nella creazione:", error);
      setErrore("Errore durante la creazione del portafoglio.");
    } finally {
      setCreating(false);
    }
  };

  const handleElimina = async (id) => {
    try {
      setErrore("");
      setMessaggio("");
      await deletePortfolio(id);
      setMessaggio("Portafoglio eliminato correttamente.");
      caricaPortafogli();
    } catch (error) {
      console.error("Errore nell'eliminazione:", error);
      setErrore("Errore durante l'eliminazione del portafoglio.");
    }
  };

  return (
    <Layout>
      <section className="portfolio-page">
        <div className="portfolio-page__header">
          <span className="portfolio-page__eyebrow">Portfolio workspace</span>
          <h1 className="portfolio-page__title">I miei portafogli</h1>
          <p className="portfolio-page__description">
            Crea, organizza e gestisci i contenitori che userai per monitorare i tuoi asset.
          </p>
        </div>

        <div className="portfolio-create card">
          <div className="portfolio-create__content">
            <div>
              <h2 className="portfolio-create__title">Crea un nuovo portafoglio</h2>
              <p className="portfolio-create__text">
                Scegli un nome chiaro, ad esempio “ETF”, “Tech USA” o “Lungo termine”.
              </p>
            </div>

            <div className="portfolio-create__form">
              <input
                type="text"
                placeholder="Nome del portafoglio"
                value={nuovoNome}
                onChange={(e) => setNuovoNome(e.target.value)}
                className="portfolio-input"
              />

              <button
                onClick={handleCrea}
                disabled={!nuovoNome.trim() || creating}
                className="portfolio-button"
              >
                {creating ? "Creazione..." : "Crea portafoglio"}
              </button>
            </div>
          </div>
        </div>

        {errore && <div className="portfolio-alert portfolio-alert--error">{errore}</div>}
        {messaggio && <div className="portfolio-alert portfolio-alert--success">{messaggio}</div>}

        <div className="portfolio-list-section">
          <div className="portfolio-list-section__header">
            <h2>Portafogli attivi</h2>
            <span className="portfolio-counter">
              {loading ? "..." : `${portfolios.length} totali`}
            </span>
          </div>

          {loading ? (
            <div className="portfolio-empty card">
              <p>Caricamento in corso...</p>
            </div>
          ) : portfolios.length === 0 ? (
            <div className="portfolio-empty card">
              <h3>Nessun portafoglio disponibile</h3>
              <p>Crea il tuo primo portafoglio per iniziare a organizzare i tuoi investimenti.</p>
            </div>
          ) : (
            <div className="portfolio-grid">
              {portfolios.map((portafoglio) => (
                <article key={portafoglio.id} className="portfolio-item card">
                  <div className="portfolio-item__main">
                    <div className="portfolio-item__icon">P</div>
                    <div>
                      <h3 className="portfolio-item__name">{portafoglio.name}</h3>
                      <p className="portfolio-item__meta">ID portafoglio #{portafoglio.id}</p>
                    </div>
                  </div>

                  <div className="portfolio-item__actions">
                    <button
                      onClick={() => handleElimina(portafoglio.id)}
                      className="portfolio-delete-button"
                    >
                      Elimina
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

export default PortfolioPage;