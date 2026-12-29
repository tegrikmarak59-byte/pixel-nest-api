import axios from "axios"

let accessToken = null;

const api = axios.create({
    baseURL: "http://localhost:3000/api/v1",
    withCredentials: true
});

const setAccessToken = (token) => {
    accessToken = token;
}

api.interceptors.request.use((config) => {
    if(accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config;
});

export {setAccessToken, api};
