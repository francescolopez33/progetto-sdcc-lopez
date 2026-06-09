import api from "./api";

//x Recupera tutti i portafogli dell'utente loggato
export const getPortfolios = async () => {
    const response = await api.get("/portfolio");
    return response.data;
};

//Crea nuovo portafoglio
export const createPortfolio = async (name) => {
    const response = await api.post("/portfolio", { name });
    return response.data;
};

//Elimina portafoglio
export const deletePortfolio = async (id) => {
    const response = await api.delete(`/portfolio/${id}`);
    return response.data;
};