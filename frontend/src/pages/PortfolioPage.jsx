import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { getPortfolios, createPortfolio, deletePortfolio } from "../services/portfolioService";

function PortfolioPage() {
    //Definiamo gli (state) per la lista dei portafogli e per il nome del nuovo
    const [portfolios, setPortfolios] = useState([]);
    const [nuovoNome, setNuovoNome] = useState("");

    //Funzione per scaricare i dati dal backend
    const caricaPortafogli = async () => {
        try {
            const data = await getPortfolios();
            setPortfolios(data); //Salviamo i dati nello state
        } catch (error) {
            console.error("Errore nel caricamento dei portafogli:", error);
        }
    };

    //Appena si apre la pagina, eseguiamo la funzione
    useEffect(() => {
        caricaPortafogli();
    }, []);

    //tasto "Crea"
    const handleCrea = async () => {
        if (!nuovoNome) return; // Se l'input è vuoto non fa nulla
        
        try {
            await createPortfolio(nuovoNome);
            setNuovoNome(""); //Svuotare input
            caricaPortafogli(); //Ricarichiamo la lista aggiornata dal backend
        } catch (error) {
            console.error("Errore nella creazione:", error);
        }
    };

    //tasto Elimina
    const handleElimina = async (id) => {
        try {
            await deletePortfolio(id);
            caricaPortafogli(); //Ricaricare la lista dopo aver eliminato
        } catch (error) {
            console.error("Errore nell'eliminazione:", error);
        }
    };

    return (
        <Layout>
            <h1>I Miei Portafogli</h1>
            <p>Gestisci qui i tuoi contenitori di azioni.</p>

            {/*Creazione Portafoglio */}
            <div style={{ backgroundColor: "#f0f2f5", padding: "15px", borderRadius: "8px", marginBottom: "20px" }}>
                <h3>Crea un nuovo portafoglio</h3>
                <input
                    type="text"
                    placeholder="Nome es. 'Token'..."
                    value={nuovoNome}
                    onChange={(e) => setNuovoNome(e.target.value)}
                    style={{ padding: "8px", marginRight: "10px", width: "250px" }}
                />
                <button onClick={handleCrea} style={{ padding: "8px 15px", cursor: "pointer" }}>
                    Crea Portafoglio
                </button>
            </div>

            {/*Lista dei Portafogli */}
            <h3>I tuoi Portafogli Attivi</h3>
            
            {portfolios.length === 0 ? (
                <p style={{ fontStyle: "italic", color: "gray" }}>
                    Non hai ancora nessun portafoglio. Creane uno qui sopra!
                </p>
            ) : (
                <ul style={{ listStyleType: "none", padding: 0 }}>
                    {portfolios.map((portafoglio) => (
                        <li key={portafoglio.id} style={{ backgroundColor: "#ffffff", padding: "15px", marginBottom: "10px", borderRadius: "6px", border: "1px solid #ddd", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <strong>{portafoglio.name}</strong>
                            
                            <button 
                                onClick={() => handleElimina(portafoglio.id)}
                                style={{ backgroundColor: "#ff4d4f", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}
                            >
                                Elimina
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Layout>
    );
}

export default PortfolioPage;