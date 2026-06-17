import React from "react";
import "./Card.css";

function StatCard({ titolo, valore, sottotitolo, isPositive }) {
  const subtitleClass =
    isPositive === true
      ? "stat-card__subtitle stat-card__subtitle--positive"
      : isPositive === false
      ? "stat-card__subtitle stat-card__subtitle--negative"
      : "stat-card__subtitle";

  return (
    <article className="card stat-card">
      <p className="stat-card__title">{titolo}</p>
      <p className="stat-card__value">{valore}</p>

      {sottotitolo && <p className={subtitleClass}>{sottotitolo}</p>}
    </article>
  );
}

export default StatCard;