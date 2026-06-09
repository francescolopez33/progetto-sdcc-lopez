import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Card from "../components/Card";
import { getMe } from "../services/authService";

function Dashboard() {
    //per salvare i dati dell'utente
    const [utente, setUtente] = useState(null);

    //Sostitui il test /health con il recupero dell'utente vero
    useEffect(() => {
        const caricaUtente = async () => {
            try {
                const datiUtente = await getMe();
                setUtente(datiUtente);
            } catch (error) {
                console.error("Errore nel recupero utente:", error);
            }
        };

        caricaUtente();
    }, []);

    return (
        <Layout>
            <h1>Dashboard</h1>

            {/*Mostra il nome utente e l'email SOLO se ci soni */}
            {utente && (
                <div style={{ backgroundColor: "#e0f7fa", padding: "15px", borderRadius: "8px", marginBottom: "20px" }}>
                    <h3 style={{ margin: "0 0 10px 0" }}>
                        Benvenuto {utente.username}! 👋
                    </h3>
                    <p style={{ margin: "0" }}>
                        Email: <strong>{utente.email}</strong>
                    </p>
                </div>
            )}

            <p>
                Questo è il tuo pannello di controllo del Portfolio Cloud Manager.
            </p>

            <Card
                titolo="Portfolio"
                contenuto="Gestisci i tuoi portfolio finanziari."
            />

            <Card
                titolo="Upload"
                contenuto="Importa file CSV o JSON."
            />

            <Card
                titolo="Analytics"
                contenuto="Visualizza statistiche e grafici."
            />
        </Layout>
    );
}

export default Dashboard;