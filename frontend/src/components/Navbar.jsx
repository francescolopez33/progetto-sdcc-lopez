import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        //Cancelliamo il token dal browser
        localStorage.removeItem("token");
        
        //Rispediamo l'utente alla pagina di login
        navigate("/login");
    };

    return (
        <nav>
            <h2>Portfolio Cloud Manager</h2>
            <ul>
                <li>
                    <Link to="/dashboard">Dashboard</Link>
                </li>
                <li>
                    <Link to="/portfolio">Portfolio</Link>
                </li>
                <li>
                    <Link to="/upload">Upload</Link>
                </li>
                <li>
                    <Link to="/analytics">Analytics</Link>
                </li>
                {/*Aggiungiamo il bottone Esci */}
                <li>
                    <button 
                        onClick={handleLogout} 
                        style={{ padding: "5px 15px", cursor: "pointer", backgroundColor: "#ff4d4f", color: "white", border: "none", borderRadius: "4px" }}
                    >
                        Esci
                    </button>
                </li>
            </ul>
        </nav>
    );
}

export default Navbar;