import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./LoginPage.css";

function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [errore, setErrore] = useState("");
  const [successo, setSuccesso] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrore("");
    setSuccesso(false);

    if (
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password.trim()
    ) {
      setErrore("Compila tutti i campi richiesti.");
      return;
    }

    try {
      setLoading(true);

      await registerUser(
        formData.username,
        formData.email,
        formData.password
      );

      setSuccesso(true);

      setTimeout(() => {
        navigate("/login");
      }, 1800);
    } catch (error) {
      console.error("Errore registrazione:", error);
      const msg =
        error.response?.data?.detail || "Errore durante la registrazione.";

      setErrore(Array.isArray(msg) ? msg[0]?.msg || "Errore di validazione." : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-page__panel">
        <div className="auth-page__hero">
          <div className="auth-page__badge">Portfolio Manager</div>
          <h1 className="auth-page__title">Crea il tuo account</h1>
          <p className="auth-page__description">
            Registrati per iniziare a gestire portafogli, importare dati e monitorare le performance.
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-card__header">
            <h2>Registrazione</h2>
            <p>Inserisci i dati richiesti per creare un nuovo account.</p>
          </div>

          <form onSubmit={handleRegister} className="auth-form">
            <div className="auth-form__field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                name="username"
                placeholder="Scegli uno username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="nome@email.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Crea una password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            {errore && <div className="auth-form__error">{errore}</div>}

            {successo && (
              <div className="auth-form__success">
                Registrazione completata. Reindirizzamento al login...
              </div>
            )}

            <button type="submit" className="auth-form__submit" disabled={loading}>
              {loading ? "Registrazione..." : "Registrati"}
            </button>
          </form>

          <div className="auth-card__footer">
            <span>Hai già un account?</span>
            <Link to="/login">Accedi qui</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;