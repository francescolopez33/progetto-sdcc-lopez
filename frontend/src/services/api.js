import axios from "axios";

//connessione
const api = axios.create({
    baseURL: "http://127.0.0.1:8000" //L'indirizzo del backend
});

//L'Interceptor 
// e attacca il Token
api.interceptors.request.use((config) => {
    //Cera il token nel localStorage
    const token = localStorage.getItem("token");
    
    //Se c'è, lo aggiunge alle intestazioni della richiesta
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
});

export default api;