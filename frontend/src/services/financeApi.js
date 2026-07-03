import axios from 'axios';


const API_URL = 'http://127.0.0.1:8000';

export const financeApi = {
    //Cerca il ticker
    searchTicker: async (ticker) => {
        const response = await axios.get(`${API_URL}/finance/search/${ticker}`);
        return response.data;
    },

    //Prezzo live
    getLivePrice: async (ticker) => {
        const response = await axios.get(`${API_URL}/finance/price/${ticker}`);
        return response.data;
    },
    //Dati storici
    getHistory: async (ticker, period = '1mo') => {
        const response = await axios.get(`${API_URL}/finance/history/${ticker}?period=${period}`);
        return response.data;
    },
    //Valutazione
    getPortfolioValuation: async (id) => {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_URL}/portfolio/${id}/valuation`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    },


    //Profitto e Perdita 
    getProfitLoss: async (id) => {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_URL}/portfolio/${id}/profit-loss`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    },

    //funzione per l'Upload
    uploadPortfolioFile: async (id, file) => {
        //FormData necessario per inviare file binari tramite HTTP
        const formData = new FormData();
        formData.append("file", file);

        const token = localStorage.getItem("token");

        const response = await axios.post(`${API_URL}/portfolio/${id}/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            },
        });
        return response.data;
    },

    getPortfolioInsights: async (id) => {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_URL}/ai/portfolio/${id}/insights`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    },

    // 2. Analisi del singolo titolo
    getStockAnalysis: async (ticker) => {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_URL}/ai/stock/${ticker}/analysis`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    },

    // Aggiungi un singolo titolo manualmente
    addManualStock: async (portfolioId, stockData) => {
        const token = localStorage.getItem("token");
        const response = await axios.post(`${API_URL}/portfolio/${portfolioId}/stocks`, stockData, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data;
    },
    
};