import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Serve per cambiare pagina
import { login } from "../services/authService"; // Importiamo la funzione che parla col backend

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            //Chiamiamo il backend passandogli email e password
            const data = await login(email, password);

            //Se va bene, il backend ci dà il Token. Lo salv nel localStorage
            localStorage.setItem("token", data.access_token);

            //Spostiamo l'utente direttamente sulla Dashboard
            console.log("Login riuscito! Token salvato.");
            navigate("/dashboard");

        } catch (error) {
            //Se password è sbagliata o utente non esiste
            console.error("Errore durante il login:", error);
            alert("Credenziali errate! Riprova.");
        }
    };

    return (
        <div>
            <h1>Login</h1>
            
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            
            <br /><br />
            
            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            
            <br /><br />
            
            {/*collegato il click del bottone alla funzione */}
            <button onClick={handleLogin}>
                Accedi
            </button>
        </div>
    );
}

export default LoginPage;