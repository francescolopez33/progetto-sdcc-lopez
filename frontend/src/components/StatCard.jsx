import React from 'react';
import "./Card.css"; 

function StatCard({ titolo, valore, sottotitolo, isPositive }) {
    
    const coloreSottotitolo = isPositive === true ? '#2e7d32' : isPositive === false ? '#d32f2f' : '#666';

    return (
        <div className="card">
            <h3 style={{ margin: "0 0 10px 0", fontSize: "16px", color: "#555" }}>{titolo}</h3>
            <p style={{ margin: "0", fontSize: "28px", fontWeight: "bold" }}>{valore}</p>
            
            {sottotitolo && (
                <p style={{ margin: "10px 0 0 0", fontSize: "14px", color: coloreSottotitolo, fontWeight: "500" }}>
                    {sottotitolo}
                </p>
            )}
        </div>
    );
}

export default StatCard;