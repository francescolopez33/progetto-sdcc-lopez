import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./Card.css";
import "./PortfolioAllocationChart.css";

function PortfolioAllocationChart({ assets }) {
  if (!assets || assets.length === 0) return null;

  const COLORS = ["#0f766e", "#06b6d4", "#3b82f6", "#7c3aed", "#f43f5e", "#f59e0b"];

  const valoreTotalePortafoglio = assets.reduce(
    (acc, curr) => acc + curr.valore_attuale_totale,
    0
  );

  return (
    <div className="card analytics-chart-card">
      <h3 className="analytics-chart-card__title">Allocazione asset (%)</h3>

      <div className="analytics-chart-card__body analytics-chart-card__body--large">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={assets}
              dataKey="valore_attuale_totale"
              nameKey="ticker"
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={110}
              paddingAngle={4}
              stroke="none"
            >
              {assets.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => {
                const percentuale = ((value / valoreTotalePortafoglio) * 100).toFixed(1);
                return [`$${Number(value).toLocaleString()} (${percentuale}%)`, name];
              }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
              }}
            />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PortfolioAllocationChart;