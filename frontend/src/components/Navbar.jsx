import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { getPortfolios } from "../services/portfolioService";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  
  //STATI PER IL MENU A TENDINA DEI PORTAFOGLI
  const [portfolios, setPortfolios] = useState([]);
  const [activePortfolioId, setActivePortfolioId] = useState(
    localStorage.getItem("activePortfolioId") || ""
  );

useEffect(() => {
    const fetchPortfolios = async () => {
      try {
        const data = await getPortfolios();
        setPortfolios(data);
        
        //Recuperare l'ID salvato nel browser
        const savedId = localStorage.getItem("activePortfolioId");
        
        //Controlliamo se questo ID esiste DAVVERO tra i portafogli di QUESTO utente
        const idAppartieneAUtente = data.some(p => p.id.toString() === savedId);
        
        //Se l'utente ha portafogli, ma l'ID nel browser è vuoto O appartiene a un altro utente...
        if (data.length > 0 && (!savedId || !idAppartieneAUtente)) {
          // Forziamo il primo portafoglio reale di questo specifico utente
          const firstId = data[0].id.toString();
          setActivePortfolioId(firstId);
          localStorage.setItem("activePortfolioId", firstId);
        } else if (data.length === 0) {
          // Se il nuovo utente non ha ancora nessun portafoglio, puliamo il browser
          localStorage.removeItem("activePortfolioId");
          setActivePortfolioId("");
        }
      } catch (error) {
        console.error("Errore recupero portafogli in Navbar:", error);
      }
    };
    fetchPortfolios();
  }, []);

  const handlePortfolioChange = (e) => {
    const selectedId = e.target.value;
    setActivePortfolioId(selectedId);
    localStorage.setItem("activePortfolioId", selectedId);
    // Ricarica la pagina per far aggiornare i dati delle altre pagine
    window.location.reload(); 
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("activePortfolioId"); 
    navigate("/login");
  };

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <div className="app-brand">
          <div className="app-brand__mark">P</div>
          <div className="app-brand__text">
            <span className="app-brand__title">Portfolio Manager</span>
            <span className="app-brand__subtitle">Finance workspace</span>
          </div>
        </div>

        <nav className="app-nav" aria-label="Navigazione principale">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}>
            Dashboard
          </NavLink>
          <NavLink to="/portfolio" className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}>
            Portfolio
          </NavLink>
          <NavLink to="/upload" className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}>
            Upload
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}>
            Analytics
          </NavLink>
          <NavLink to="/ai-insights" className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}>
            AI Insights ✨
          </NavLink>
        </nav>

        <div className="app-header__actions">
          
          {/* MENU A TENDINA PORTAFOGLI */}
          {portfolios.length > 0 && (
            <select 
              value={activePortfolioId} 
              onChange={handlePortfolioChange}
              style={{ marginRight: "15px", padding: "8px", borderRadius: "8px", border: "1px solid #e2e8f0", backgroundColor: "white" }}
            >
              {portfolios.map(p => (
                <option key={p.id} value={p.id}>{p.name} (ID: {p.id})</option>
              ))}
            </select>
          )}

          <button className="logout-button" onClick={handleLogout}>
            Esci
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;