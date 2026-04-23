import axios from "axios";

const api = axios.create({
  baseURL: "http://192.168.31.219:5000/api"
});

export default api;
