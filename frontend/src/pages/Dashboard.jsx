import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import { getMe } from "../services/authService";
import { financeApi } from "../services/financeApi";
import StockHistoryChart from "../components/StockHistoryChart";
import PortfolioAllocationChart from "../components/PortfolioAllocationChart";
import "./Dashboard.css";

function Dashboard() {
  const [utente, setUtente] = useState(null);
  const [portfolioDati, setPortfolioDati] = useState(null);
  const [erroreFinanza, setErroreFinanza] = useState(null);

  // LEGGIAMO L'ID DINAMICO DAL LOCALSTORAGE (Nessun ID fisso!)
  const activePortfolioId = localStorage.getItem("activePortfolioId");

  useEffect(() => {
    const caricaDatiDashboard = async () => {
      try {
        const datiUtente = await getMe();
        setUtente(datiUtente);
      } catch (error) {
        console.error("Errore nel recupero utente:", error);
      }

      try {
        if (!activePortfolioId) {
            setErroreFinanza("Nessun portafoglio selezionato. Creane uno nella pagina Portfolio.");
            return;
        }
        // USIAMO L'ID DINAMICO NELLA CHIAMATA API
        const datiFinanza = await financeApi.getProfitLoss(activePortfolioId);
        setPortfolioDati(datiFinanza);
      } catch (error) {
        console.error("Errore finanza:", error);
        setErroreFinanza("Nessun portafoglio trovato o errore di connessione.");
      }
    };

    caricaDatiDashboard();
  }, [activePortfolioId]); // Aggiungiamo activePortfolioId nelle dipendenze

  const bestAsset = useMemo(() => {
    if (!portfolioDati?.analisi_dettagliata_asset?.length) return null;
    return [...portfolioDati.analisi_dettagliata_asset].sort(
      (a, b) => b.performance_percentuale - a.performance_percentuale
    )[0];
  }, [portfolioDati]);

  const worstAsset = useMemo(() => {
    if (!portfolioDati?.analisi_dettagliata_asset?.length) return null;
    return [...portfolioDati.analisi_dettagliata_asset].sort(
      (a, b) => a.performance_percentuale - b.performance_percentuale
    )[0];
  }, [portfolioDati]);

  return (
    <Layout>
      <section className="dashboard-page">
        <div className="dashboard-page__header">
          <div>
            <span className="dashboard-page__eyebrow">Overview</span>
            <h1 className="dashboard-page__title">Dashboard</h1>
            <p className="dashboard-page__description">
              Panoramica del tuo portafoglio, con andamento di mercato e dettaglio delle posizioni.
            </p>
          </div>

          {utente && (
            <div className="dashboard-welcome">
              <span className="dashboard-welcome__label">Account attivo</span>
              <h3>Benvenuto {utente.username} 👋</h3>
              <p>
                Email: <strong>{utente.email}</strong>
              </p>
            </div>
          )}
        </div>

        {erroreFinanza ? (
          <div className="dashboard-feedback dashboard-feedback--error">
            {erroreFinanza}
          </div>
        ) : portfolioDati ? (
          <>
            <div className="dashboard-stats">
              <StatCard
                titolo="Valore attuale"
                valore={`$${portfolioDati.valore_di_mercato_attuale}`}
              />
              <StatCard
                titolo="Capitale investito"
                valore={`$${portfolioDati.capitale_investito_totale}`}
              />
              <StatCard
                titolo="Profitto / Perdita"
                valore={`$${portfolioDati.profit_loss_complessivo}`}
                sottotitolo={`${portfolioDati.performance_complessiva_percentuale}%`}
                isPositive={portfolioDati.profit_loss_complessivo >= 0}
              />
              <StatCard
                titolo="Asset in portafoglio"
                valore={portfolioDati.analisi_dettagliata_asset.length}
              />
            </div>

            <section className="dashboard-section">
              <StockHistoryChart ticker="AAPL" />
            </section>

            <section className="dashboard-section dashboard-allocation">
              <div className="dashboard-allocation__chart">
                <PortfolioAllocationChart assets={portfolioDati.analisi_dettagliata_asset} />
              </div>

              <div className="dashboard-allocation__side">
                <article className="card dashboard-highlight">
                  <span className="dashboard-highlight__eyebrow">Top performer</span>
                  <h3 className="dashboard-highlight__title">Migliore performance</h3>
                  <p className="dashboard-highlight__text">
                    L’asset con il rendimento più alto nel portafoglio.
                  </p>

                  {bestAsset ? (
                    <div className="dashboard-highlight__value dashboard-highlight__value--positive">
                      <span>{bestAsset.ticker}</span>
                      <strong>+{bestAsset.performance_percentuale}%</strong>
                    </div>
                  ) : (
                    <p className="dashboard-highlight__empty">Nessun dato disponibile.</p>
                  )}
                </article>

                <article className="card dashboard-highlight">
                  <span className="dashboard-highlight__eyebrow">Worst performer</span>
                  <h3 className="dashboard-highlight__title">Peggiore performance</h3>
                  <p className="dashboard-highlight__text">
                    L’asset con il rendimento più debole nel portafoglio.
                  </p>

                  {worstAsset ? (
                    <div
                      className={`dashboard-highlight__value ${
                        worstAsset.performance_percentuale >= 0
                          ? "dashboard-highlight__value--positive"
                          : "dashboard-highlight__value--negative"
                      }`}
                    >
                      <span>{worstAsset.ticker}</span>
                      <strong>
                        {worstAsset.performance_percentuale > 0 ? "+" : ""}
                        {worstAsset.performance_percentuale}%
                      </strong>
                    </div>
                  ) : (
                    <p className="dashboard-highlight__empty">Nessun dato disponibile.</p>
                  )}
                </article>
              </div>
            </section>

            <section className="dashboard-section">
              <div className="card dashboard-table-card">
                <div className="dashboard-table-card__header">
                  <h3>Dettaglio posizioni</h3>
                  <p>Vista completa di quantità, prezzi e profit/loss per ogni asset.</p>
                </div>

                <div className="dashboard-table-wrap">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th>Ticker</th>
                        <th>Quantità</th>
                        <th>Prezzo medio</th>
                        <th>Prezzo attuale</th>
                        <th>Valore totale</th>
                        <th>P/L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portfolioDati.analisi_dettagliata_asset.map((asset, index) => (
                        <tr key={index}>
                          <td className="dashboard-table__ticker">{asset.ticker}</td>
                          <td>{asset.quantita}</td>
                          <td>${asset.prezzo_acquisto}</td>
                          <td>${asset.prezzo_attuale}</td>
                          <td className="dashboard-table__strong">${asset.valore_attuale_totale}</td>
                          <td
                            className={
                              asset.profit_loss >= 0
                                ? "dashboard-table__pl dashboard-table__pl--positive"
                                : "dashboard-table__pl dashboard-table__pl--negative"
                            }
                          >
                            {asset.profit_loss >= 0 ? "+" : ""}${asset.profit_loss}
                            <span>({asset.performance_percentuale}%)</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        ) : (
          <div className="dashboard-feedback">Caricamento dati di mercato in corso...</div>
        )}

        <section className="dashboard-shortcuts">
          <div className="dashboard-shortcuts__header">
            <h2>Scorciatoie</h2>
            <p>Accessi rapidi alle sezioni principali della piattaforma.</p>
          </div>

          <div className="dashboard-shortcuts__grid">
            <Card titolo="Portfolio" contenuto="Gestisci i tuoi portfolio finanziari." />
            <Card titolo="Upload" contenuto="Importa file CSV o JSON." />
            <Card titolo="Analytics" contenuto="Visualizza statistiche e grafici." />
          </div>
        </section>
      </section>
    </Layout>
  );
}

export default Dashboard;