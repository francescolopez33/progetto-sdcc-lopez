import React from 'react';
import { 
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import "./Card.css";

function PortfolioAllocationChart({ assets }) {
    if (!assets || assets.length === 0) return null;

    //colori
    const COLORS = ['#00FFC2', '#00D2FF', '#3A0CA3', '#706fd3', '#EF5777', '#FF8042'];

    //Calcolo del totale complessivo
    const valoreTotalePortafoglio = assets.reduce((acc, curr) => acc + curr.valore_attuale_totale, 0);

    return (
        <div className="card" style={{ padding: "20px", height: "100%" }}>
            <h3 style={{ marginTop: 0, marginBottom: "25px", color: "#555", textAlign: "center" }}>
                Allocazione Asset (%)
            </h3>
            
            <div style={{ width: "100%", height: "350px" }}>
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
                            paddingAngle={5}
                            stroke="none"
                        >
                            {assets.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        
                        <Tooltip 
                            formatter={(value, name) => {
                                const percentuale = ((value / valoreTotalePortafoglio) * 100).toFixed(1);
                                return [`$${value.toLocaleString()} (${percentuale}%)`, name];
                            }}
                            contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default PortfolioAllocationChart;