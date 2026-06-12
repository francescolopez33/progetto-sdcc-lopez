import { useState, useEffect } from 'react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { financeApi } from '../services/financeApi';

function StockHistoryChart({ ticker }) {
    const [datiGrafico, setDatiGrafico] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errore, setErrore] = useState(null);

    useEffect(() => {
        const caricaDatiStorici = async () => {
            try {
                setLoading(true);
                //Chiede al backend l'ultimo mese di dati
                const dati = await financeApi.getHistory(ticker, '1mo');
                setDatiGrafico(dati);
            } catch (error) {
                console.error("Errore grafico storico:", error);
                setErrore("Impossibile caricare il grafico per " + ticker);
            } finally {
                setLoading(false);
            }
        };

        if (ticker) {
            caricaDatiStorici();
        }
    }, [ticker]);

    if (loading) {
        return <div style={{ height: "300px", display: "flex", alignItems: "center", justifyContent: "center" }}>Caricamento grafico {ticker}...</div>;
    }

    if (errore) {
        return <p style={{ color: "red" }}>{errore}</p>;
    }

    return (
        <div className="card" style={{ padding: "20px" }}>
            <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#555" }}>
                Andamento {ticker} (Ultimo Mese)
            </h3>
            
            {/*assicura che il grafico si adatti alla larghezza dello schermo */}
            <div style={{ width: "100%", height: "300px" }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={datiGrafico}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                        
                        {/*Asse X: usiamo la data, formattandola per mostrare solo Mese-Giorno */}
                        <XAxis 
                            dataKey="date" 
                            tick={{ fontSize: 12 }} 
                            tickFormatter={(tick) => tick.substring(5)} 
                        />
                        
                        {/*Asse Y: auto-aggiusta la scala in base ai prezzi minimi e massimi */}
                        <YAxis 
                            domain={['auto', 'auto']} 
                            tick={{ fontSize: 12 }}
                            tickFormatter={(tick) => `$${tick}`}
                        />
                        
                        {}
                        <Tooltip 
                            formatter={(value) => [`$${value}`, "Prezzo di Chiusura"]}
                            labelFormatter={(label) => `Data: ${label}`}
                        />
                        
                        {}
                        <Line 
                            type="monotone" 
                            dataKey="close" 
                            stroke="#8884d8" 
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 8 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default StockHistoryChart;