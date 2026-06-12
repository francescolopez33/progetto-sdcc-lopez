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
        const response = await axios.get(`${API_URL}/portfolio/${id}/valuation`);
        return response.data;
    },
    //Profitto e Perdita 
    getProfitLoss: async (id) => {
        const response = await axios.get(`${API_URL}/portfolio/${id}/profit-loss`);
        return response.data;
    }
};