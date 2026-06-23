import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { financeApi } from "../services/financeApi";
import PortfolioAllocationChart from "../components/PortfolioAllocationChart";
import StockHistoryChart from "../components/StockHistoryChart";
import "./AnalyticsPage.css";

function AnalyticsPage() {
  const [portfolioDati, setPortfolioDati] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState(null);
  const [selectedTicker, setSelectedTicker] = useState("");

  // Recuperiamo l'ID del portafoglio attivo dal localStorage
  const activePortfolioId = localStorage.getItem("activePortfolioId");

  useEffect(() => {
    const caricaDatiAnalytics = async () => {
      if (!activePortfolioId) {
        setErrore("Nessun portafoglio selezionato. Creane o selezionane uno dal menu in alto.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrore(null);
        // Recuperiamo i dati di calcolo profit/loss complessi
        const data = await financeApi.getProfitLoss(activePortfolioId);
        setPortfolioDati(data);
        
        // Impostiamo di default il primo ticker disponibile per il grafico storico
        if (data?.analisi_dettagliata_asset?.length > 0) {
          setSelectedTicker(data.analisi_dettagliata_asset[0].ticker);
        }
      } catch (error) {
        console.error("Errore nel caricamento di Analytics:", error);
        setErrore("Impossibile caricare i dati finanziari per l'analisi di questo portafoglio.");
      } finally {
        setLoading(false);
      }
    };

    caricaDatiAnalytics();
  }, [activePortfolioId]);

  if (loading) {
    return (
      <Layout>
        <div style={{ padding: "40px", textAlign: "center", color: "#64748b", fontWeight: "600" }}>
          🔄 Elaborazione metriche e analisi di mercato in corso...
        </div>
      </Layout>
    );
  }

  if (errore) {
    return (
      <Layout>
        <div style={{ padding: "30px", margin: "20px", backgroundColor: "#fff1f2", color: "#e11d48", borderRadius: "12px", border: "1px solid #fecdd3", fontWeight: "700" }}>
          ❌ {errore}
        </div>
      </Layout>
    );
  }

  const assets = portfolioDati?.analisi_dettagliata_asset || [];

  return (
    <Layout>
      <section className="analytics-page" style={{ padding: "24px", maxWidth: "1180px", margin: "0 auto" }}>
        
        {/* HEADER DI PAGINA */}
        <div className="analytics-page__header" style={{ marginBottom: "40px" }}>
          <span className="analytics-page__eyebrow" style={{ textTransform: "uppercase", fontSize: "12px", fontWeight: "800", color: "#0f766e", letterSpacing: "0.05em" }}>
            Insights & reporting
          </span>
          <h1 className="analytics-page__title" style={{ fontSize: "30px", fontWeight: "800", color: "#0f172a", margin: "4px 0 8px 0" }}>
            Analytics — {portfolioDati?.nome_portfolio}
          </h1>
          <p className="analytics-page__description" style={{ color: "#64748b", margin: 0, fontSize: "15px" }}>
            Analisi dettagliata sulla scomposizione dei pesi degli asset, performance storiche dei singoli titoli e andamento dei rendimenti.
          </p>
        </div>

        {/* VERIFICA PORTAFOGLIO VUOTO */}
        {assets.length === 0 ? (
          <div className="analytics-empty card" style={{ padding: "40px", textAlign: "center", backgroundColor: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "16px" }}>
            <h3 style={{ color: "#334155", marginBottom: "8px" }}>Nessun dato da analizzare</h3>
            <p style={{ color: "#64748b", margin: 0 }}>
              Questo portafoglio è attualmente vuoto. Vai nella sezione <strong>Upload</strong> per importare un file CSV o JSON e sbloccare la reportistica avanzata.
            </p>
          </div>
        ) : (
          /* AUMENTATO IL GAP A 48px PER DISTANZIARE MAGGIORMENTE LE DUE SEZIONI */
          <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
            
            {/* SEZIONE 1: ALLOCAZIONE DETTAGLIATA (GRAFICO A TORTA) */}
            <div className="card" style={{ padding: "24px", backgroundColor: "white", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <h3 style={{ margin: "0 0 4px 0", color: "#0f172a", fontSize: "18px", fontWeight: "800" }}>📊 Bilanciamento e Peso delle Posizioni</h3>
              <p style={{ margin: "0 0 24px 0", color: "#64748b", fontSize: "14px" }}>
                Rappresentazione percentuale della quota occupata da ciascun investimento sul valore totale di mercato.
              </p>
              <div style={{ width: "100%", height: "350px", minHeight: "350px", position: "relative" }}>
                <PortfolioAllocationChart assets={assets} />
              </div>
            </div>

            {/* SEZIONE 2: TREND STORICI CON SELETTORE DINAMICO */}
            <div className="card" style={{ padding: "24px", backgroundColor: "white", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "24px" }}>
                <div>
                  <h3 style={{ margin: "0 0 4px 0", color: "#0f172a", fontSize: "18px", fontWeight: "800" }}>📈 Monitoraggio Storico dell'Asset</h3>
                  <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
                    Esplora l'evoluzione e i prezzi di chiusura dell'ultimo mese per i singoli titoli presenti nelle tue posizioni.
                  </p>
                </div>
                
                {/* Select Interattivo */}
                <select 
                  value={selectedTicker} 
                  onChange={(e) => setSelectedTicker(e.target.value)}
                  style={{ padding: "10px 16px", borderRadius: "12px", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc", fontWeight: "700", color: "#1e293b", cursor: "pointer", fontSize: "14px", outline: "none" }}
                >
                  {assets.map(asset => (
                    <option key={asset.ticker} value={asset.ticker}>
                      {asset.ticker} ({asset.performance_percentuale >= 0 ? "+" : ""}{asset.performance_percentuale}%)
                    </option>
                  ))}
                </select>
              </div>

              {/* ABBIAMO AGGIUNTO IL CONTENITORE DEDICATO E LA CHIAVE DINAMICA PER SBLOCCARE RECHARTS */}
              <div style={{ width: "100%", height: "350px", display: "block", position: "relative" }}>
                {selectedTicker && (
                  <StockHistoryChart 
                    key={selectedTicker} 
                    ticker={selectedTicker} 
                  />
                )}
              </div>
            </div>

          </div>
        )}
      </section>
    </Layout>
  );
}

export default AnalyticsPage;