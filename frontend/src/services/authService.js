import api from "./api";

export const login = async (email, password) => {
    //Creo un Form virtuale per accontentare FastAPI
    const params = new URLSearchParams();
    
    //FastAPI vuole che il campo si chiami "username", anche se gli passo l'email
    params.append("username", email); 
    params.append("password", password);

    //invia la richiesta dicendo ad Axios di non usare il JSON, ma il Form
    const response = await api.post("/auth/login", params, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });

    return response.data;
};



export const getMe = async () => {
    //Non serve passare nulla, Axios mette il token da solo grazie all'interceptor
    const response = await api.get("/auth/me");
    return response.data;
};