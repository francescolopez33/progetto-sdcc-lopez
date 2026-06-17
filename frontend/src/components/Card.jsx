import "./Card.css";

function Card({ titolo, contenuto, children, className = "" }) {
  return (
    <section className={`card content-card ${className}`.trim()}>
      {titolo && <h3 className="content-card__title">{titolo}</h3>}
      {contenuto && <p className="content-card__text">{contenuto}</p>}
      {children}
    </section>
  );
}

export default Card;