import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../services/authService";
import "./LoginPage.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrore("");

    if (!email.trim() || !password.trim()) {
      setErrore("Inserisci email e password.");
      return;
    }

    try {
      setLoading(true);

      const data = await login(email, password);
      localStorage.setItem("token", data.access_token);

      navigate("/dashboard");
    } catch (error) {
      console.error("Errore durante il login:", error);
      setErrore("Credenziali errate. Controlla email e password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-page__panel">
        <div className="auth-page__hero">
          <div className="auth-page__badge">Portfolio Manager</div>
          <h1 className="auth-page__title">Accedi al tuo workspace</h1>
          <p className="auth-page__description">
            Monitora portafogli, analizza performance e importa dati in un’unica area riservata.
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-card__header">
            <h2>Login</h2>
            <p>Inserisci le tue credenziali per continuare.</p>
          </div>

          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-form__field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="nome@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Inserisci la password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {errore && <div className="auth-form__error">{errore}</div>}

            <button type="submit" className="auth-form__submit" disabled={loading}>
              {loading ? "Accesso in corso..." : "Accedi"}
            </button>
          </form>

          <div className="auth-card__footer">
            <span>Non hai un account?</span>
            <Link to="/register">Registrati qui</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;