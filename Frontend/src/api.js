import axios from "axios";

const api = axios.create({
  // The frontend will be served from the same domain as the backend.
  // We just need to hit the /api/v1 endpoint. A relative path is perfect.
  baseURL: "/api/v1", 
  withCredentials: true, 
});

export default api;