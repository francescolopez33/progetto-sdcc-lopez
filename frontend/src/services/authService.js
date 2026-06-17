import api from "./api";
//import axios from 'axios';

export const login = async (email, password) => {
  const params = new URLSearchParams();
  params.append("username", email);
  params.append("password", password);

  const response = await api.post("/auth/login", params, {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return response.data;
};


export const registerUser = async (username, email, password) => {
  const response = await api.post("/auth/register", {
    username,
    email,
    password,
  });

  return response.data;
};



export const getMe = async () => {
    //Non serve passare nulla, Axios mette il token da solo grazie all'interceptor
    const response = await api.get("/auth/me");
    return response.data;
};