import { useState } from "react";
import { financeApi } from "../services/financeApi";
import Navbar from "../components/Navbar";

function AiInsightsPage() {
    const [portfolioInsights, setPortfolioInsights] = useState(null);
    const [loadingPortfolio, setLoadingPortfolio] = useState(false);
    
    const [ticker, setTicker] = useState("");
    const [stockAnalysis, setStockAnalysis] = useState(null);
    const [loadingStock, setLoadingStock] = useState(false);
    
    const [error, setError] = useState(null);

    
    const activePortfolioId = localStorage.getItem("activePortfolioId");

    const handleGeneratePortfolioReport = async () => {
        if (!activePortfolioId) {
            setError("Nessun portafoglio selezionato nel menu in alto.");
            return;
        }
        setLoadingPortfolio(true);
        setError(null);
        try {
            const data = await financeApi.getPortfolioInsights(activePortfolioId); // ID DINAMICO
            setPortfolioInsights(data.insights);
        } catch (err) {
            console.error(err);
            setError("Errore durante la generazione del report. Controlla di aver caricato dati nel portafoglio.");
        } finally {
            setLoadingPortfolio(false);
        }
    };

    const handleAnalyzeStock = async () => {
        if (!ticker) return;
        setLoadingStock(true);
        setError(null);
        setStockAnalysis(null);
        try {
            const data = await financeApi.getStockAnalysis(ticker);
            setStockAnalysis(data.ai_analysis);
        } catch (err) {
            console.error(err);
            setError("Errore durante l'analisi del titolo. Verifica che il ticker esista.");
        } finally {
            setLoadingStock(false);
        }
    };

    return (
        <> 
            <Navbar /> 
            
            <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
                <h1 style={{ color: "#2c3e50" }}>AI Financial Assistant</h1>
                <p style={{ color: "#7f8c8d", marginBottom: "30px" }}>
                    Sfrutta l'Intelligenza Artificiale Generativa per analizzare i tuoi investimenti.
                </p>

                {error && (
                    <div style={{ backgroundColor: "#ffdddd", color: "#d8000c", padding: "10px", borderRadius: "5px", marginBottom: "20px" }}>
                        ❌ {error}
                    </div>
                )}

                <div className="card" style={{ padding: "20px", marginBottom: "40px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #e9ecef" }}>
                    <h2>Report del Portafoglio {activePortfolioId ? `#${activePortfolioId}` : ''}</h2>
                    <button 
                        onClick={handleGeneratePortfolioReport} 
                        disabled={loadingPortfolio || !activePortfolioId}
                        style={{ backgroundColor: "#0088FE", color: "white", padding: "10px 20px", border: "none", borderRadius: "5px", cursor: (loadingPortfolio || !activePortfolioId) ? "not-allowed" : "pointer", fontWeight: "bold" }}
                    >
                        {loadingPortfolio ? "Generazione in corso (può richiedere 10-20s)..." : "Genera Report Completo"}
                    </button>

                    {portfolioInsights && (
                        <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "15px" }}>
                            <div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #0088FE" }}>
                                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Sintesi</h4>
                                <p style={{ margin: 0 }}>{portfolioInsights.summary}</p>
                            </div>
                            <div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #00C49F" }}>
                                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Analisi Performance</h4>
                                <p style={{ margin: 0 }}>{portfolioInsights.performance_analysis}</p>
                            </div>
                            <div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #FFBB28" }}>
                                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Diversificazione</h4>
                                <p style={{ margin: 0 }}>{portfolioInsights.diversification_warning}</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="card" style={{ padding: "20px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #e9ecef" }}>
                    <h2>Analizza un Titolo (News & Trend)</h2>
                    <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                        <input 
                            type="text" 
                            placeholder="Es. AAPL, MSFT, TSLA..." 
                            value={ticker}
                            onChange={(e) => setTicker(e.target.value.toUpperCase())}
                            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc", flex: 1 }}
                        />
                        <button 
                            onClick={handleAnalyzeStock}
                            disabled={loadingStock || !ticker}
                            style={{ backgroundColor: "#8884d8", color: "white", padding: "10px 20px", border: "none", borderRadius: "5px", cursor: (loadingStock || !ticker) ? "not-allowed" : "pointer", fontWeight: "bold" }}
                        >
                            {loadingStock ? "Ricerca in corso..." : "Analizza"}
                        </button>
                    </div>

                    {stockAnalysis && (
                        <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "15px" }}>
                            <div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #8884d8" }}>
                                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Trend Mensile</h4>
                                <p style={{ margin: 0 }}>{stockAnalysis.trend_explanation}</p>
                            </div>
                            <div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #ff8042" }}>
                                <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Notizie Recenti</h4>
                                <p style={{ margin: 0 }}>{stockAnalysis.news_summary}</p>
                            </div>
                           {}
<div style={{ padding: "15px", backgroundColor: "white", borderRadius: "8px", borderLeft: "5px solid #FFBB28" }}>
    <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>Titoli Simili Consigliati</h4>
    
    {Array.isArray(stockAnalysis.similar_stocks) ? (
        <ul style={{ margin: 0, paddingLeft: "20px" }}>
            {stockAnalysis.similar_stocks.map((item, index) => (
                <li key={index} style={{ marginBottom: "5px" }}>
                    <strong>{item.ticker}</strong>: {item.reason}
                </li>
            ))}
        </ul>
    ) : (
        <p style={{ margin: 0 }}>{stockAnalysis.similar_stocks}</p>
    )}
</div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

export default AiInsightsPage;