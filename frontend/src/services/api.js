import axios from "axios";

//connessione
const api = axios.create({
    baseURL: "http://127.0.0.1:8000" //indirizzo del backend
});

//L'Interceptor 
//e attacca il Token
api.interceptors.request.use((config) => {
    //Cera il token nel localStorage
    const token = localStorage.getItem("token");
    
    //Se c'è, lo aggiunge alle intestazioni della richiesta
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
});


//Interceptor Token Scaduti
api.interceptors.response.use(
    (response) => {
        //Se tutto ok
        return response;
    },
    (error) => {
        //Se errore 
        if (error.response && error.response.status === 401) {
            console.warn("Token scaduto o non valido. Disconnessione automatica...");
            
            //Cancella il vecchio 
            localStorage.removeItem("token");
            
            //Cancella la memoria 
            localStorage.removeItem("activePortfolioId");
            
            //rimanda al login
            window.location.href = "/login";
        }
        
    
        return Promise.reject(error);
    }
);

export default api;