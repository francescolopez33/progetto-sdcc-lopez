import "./Card.css";

function Card({ titolo, contenuto }) {

    return (

        <div className="card">

            <h3>{titolo}</h3>

            <p>{contenuto}</p>

        </div>

    );

}

export default Card;