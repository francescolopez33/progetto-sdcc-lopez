import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { financeApi } from "../services/financeApi";
import "./Card.css";
import "./StockHistoryChart.css";

function StockHistoryChart({ ticker }) {
  const [datiGrafico, setDatiGrafico] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState(null);

  useEffect(() => {
    const caricaDatiStorici = async () => {
      try {
        setLoading(true);
        setErrore(null);
        const dati = await financeApi.getHistory(ticker, "1mo");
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
    return (
      <div className="card analytics-chart-card analytics-chart-state">
        Caricamento grafico {ticker}...
      </div>
    );
  }

  if (errore) {
    return (
      <div className="card analytics-chart-card analytics-chart-state analytics-chart-state--error">
        {errore}
      </div>
    );
  }

  return (
    <div className="card analytics-chart-card">
      <h3 className="analytics-chart-card__title">
        Andamento {ticker} (ultimo mese)
      </h3>

      <div className="analytics-chart-card__body analytics-chart-card__body--large">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={datiGrafico}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eef5" />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickFormatter={(tick) => tick.substring(5)}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              domain={["auto", "auto"]}
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickFormatter={(tick) => `$${tick}`}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              formatter={(value) => [`$${value}`, "Prezzo di chiusura"]}
              labelFormatter={(label) => `Data: ${label}`}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
              }}
            />

            <Line
              type="monotone"
              dataKey="close"
              stroke="#0f766e"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default StockHistoryChart;