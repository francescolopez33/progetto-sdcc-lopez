import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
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
          <NavLink
            to="/dashboard"
            className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/portfolio"
            className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}
          >
            Portfolio
          </NavLink>

          <NavLink
            to="/upload"
            className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}
          >
            Upload
          </NavLink>

          <NavLink
            to="/analytics"
            className={({ isActive }) => isActive ? "app-nav__link active" : "app-nav__link"}
          >
            Analytics
          </NavLink>
        </nav>

        <div className="app-header__actions">
          <button className="logout-button" onClick={handleLogout}>
            Esci
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;