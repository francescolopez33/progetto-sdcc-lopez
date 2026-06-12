import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import StatCard from "../components/StatCard"; 
import { getMe } from "../services/authService";
import { financeApi } from "../services/financeApi"; 
import StockHistoryChart from "../components/StockHistoryChart";
import PortfolioAllocationChart from "../components/PortfolioAllocationChart";

function Dashboard() {
    const [utente, setUtente] = useState(null);
    const [portfolioDati, setPortfolioDati] = useState(null);
    const [erroreFinanza, setErroreFinanza] = useState(null);

    
    const PORTFOLIO_TEST_ID = 2;

    useEffect(() => {
        const caricaDatiDashboard = async () => {
            
            try {
                const datiUtente = await getMe();
                setUtente(datiUtente);
            } catch (error) {
                console.error("Errore nel recupero utente:", error);
            }

            //dati finanziari
            try {
                const datiFinanza = await financeApi.getProfitLoss(PORTFOLIO_TEST_ID);
                setPortfolioDati(datiFinanza);
            } catch (error) {
                console.error("Errore finanza:", error);
                setErroreFinanza("Nessun portafoglio trovato o errore di connessione.");
            }
        };

        caricaDatiDashboard();
    }, []);

    
    const gridStyle = {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "20px",
        marginBottom: "30px"
    };

    return (
        <Layout>
            <h1>Dashboard</h1>

            {}
            {utente && (
                <div style={{ backgroundColor: "#e0f7fa", padding: "15px", borderRadius: "8px", marginBottom: "30px" }}>
                    <h3 style={{ margin: "0 0 10px 0" }}>Benvenuto {utente.username}! 👋</h3>
                    <p style={{ margin: "0" }}>Email: <strong>{utente.email}</strong></p>
                </div>
            )}

            <p style={{ marginBottom: "20px", color: "#666" }}>
                Panoramica del tuo portafoglio principale.
            </p>

            {}
            {erroreFinanza ? (
                <p style={{ color: "red" }}>{erroreFinanza}</p>
            ) : portfolioDati ? (
                <div style={gridStyle}>
                    <StatCard 
                        titolo="Valore Attuale" 
                        valore={`$${portfolioDati.valore_di_mercato_attuale}`} 
                    />
                    <StatCard 
                        titolo="Capitale Investito" 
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
            ) : (
                <p>Caricamento dati di mercato in corso...</p>
            )}

            {}
            <div style={{ marginBottom: "40px" }}>
                <StockHistoryChart ticker="AAPL" />
            </div>

            {/*GRAFICO A TORTA*/}
            {portfolioDati && (
                <>
                    <div style={{ marginTop: "40px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "20px", marginBottom: "40px" }}>
                        {/* Grafico a Torta */}
                        <PortfolioAllocationChart assets={portfolioDati.analisi_dettagliata_asset} />
                        
                        {/* Colonna per le due Card (Migliore e Peggiore) */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            {/* Card TOP Performer */}
                            <div className="card" style={{ padding: "20px", flex: 1 }}>
                                <h3 style={{ color: "#555", marginTop: 0 }}>Top Performer 🚀</h3>
                                <p style={{ fontSize: "14px", color: "#666" }}>L'asset con la migliore performance.</p>
                                {(() => {
                                    const best = [...portfolioDati.analisi_dettagliata_asset].sort((a, b) => b.performance_percentuale - a.performance_percentuale)[0];
                                    if (!best) return <p>Nessun dato disponibile</p>;
                                    return (
                                        <div style={{ marginTop: "20px" }}>
                                            <span style={{ fontSize: "28px", fontWeight: "bold", color: "#2e7d32" }}>{best.ticker}</span>
                                            <span style={{ marginLeft: "15px", fontSize: "20px", color: "#2e7d32", fontWeight: "600" }}>+{best.performance_percentuale}%</span>
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* Card WORST Performer */}
                            <div className="card" style={{ padding: "20px", flex: 1 }}>
                                <h3 style={{ color: "#555", marginTop: 0 }}>Worst Performer 📉</h3>
                                <p style={{ fontSize: "14px", color: "#666" }}>L'asset con la peggiore performance.</p>
                                {(() => {
                                    const worst = [...portfolioDati.analisi_dettagliata_asset].sort((a, b) => a.performance_percentuale - b.performance_percentuale)[0];
                                    if (!worst) return <p>Nessun dato disponibile</p>;
                                    const colore = worst.performance_percentuale >= 0 ? "#2e7d32" : "#d32f2f";
                                    const segno = worst.performance_percentuale > 0 ? "+" : "";
                                    return (
                                        <div style={{ marginTop: "20px" }}>
                                            <span style={{ fontSize: "28px", fontWeight: "bold", color: colore }}>{worst.ticker}</span>
                                            <span style={{ marginLeft: "15px", fontSize: "20px", color: colore, fontWeight: "600" }}>{segno}{worst.performance_percentuale}%</span>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* Tabella Riassuntiva di tutti gli Asset */}
                    <div className="card" style={{ padding: "20px", overflowX: "auto", marginBottom: "40px" }}>
                        <h3 style={{ color: "#555", marginTop: 0, marginBottom: "20px" }}>Dettaglio Posizioni</h3>
                        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead>
                                <tr style={{ borderBottom: "2px solid #eee" }}>
                                    <th style={{ padding: "10px", color: "#666" }}>Ticker</th>
                                    <th style={{ padding: "10px", color: "#666" }}>Quantità</th>
                                    <th style={{ padding: "10px", color: "#666" }}>Prezzo Medio</th>
                                    <th style={{ padding: "10px", color: "#666" }}>Prezzo Attuale</th>
                                    <th style={{ padding: "10px", color: "#666" }}>Valore Totale</th>
                                    <th style={{ padding: "10px", color: "#666" }}>P/L</th>
                                </tr>
                            </thead>
                            <tbody>
                                {portfolioDati.analisi_dettagliata_asset.map((asset, index) => (
                                    <tr key={index} style={{ borderBottom: "1px solid #f9f9f9" }}>
                                        <td style={{ padding: "10px", fontWeight: "bold" }}>{asset.ticker}</td>
                                        <td style={{ padding: "10px" }}>{asset.quantita}</td>
                                        <td style={{ padding: "10px" }}>${asset.prezzo_acquisto}</td>
                                        <td style={{ padding: "10px" }}>${asset.prezzo_attuale}</td>
                                        <td style={{ padding: "10px", fontWeight: "bold" }}>${asset.valore_attuale_totale}</td>
                                        <td style={{ padding: "10px", color: asset.profit_loss >= 0 ? "#2e7d32" : "#d32f2f", fontWeight: "bold" }}>
                                            {asset.profit_loss >= 0 ? "+" : ""}${asset.profit_loss} <span style={{ fontSize: "12px", opacity: 0.8 }}>({asset.performance_percentuale}%)</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {/*VECCHIE CARD DI NAVIGAZIONE */}
            <h2 style={{ fontSize: "18px", marginTop: "40px" }}>Scorciatoie</h2>
            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}><Card titolo="Portfolio" contenuto="Gestisci i tuoi portfolio finanziari." /></div>
                <div style={{ flex: 1 }}><Card titolo="Upload" contenuto="Importa file CSV o JSON." /></div>
                <div style={{ flex: 1 }}><Card titolo="Analytics" contenuto="Visualizza statistiche e grafici." /></div>
            </div>

        </Layout>
    );
}

export default Dashboard;