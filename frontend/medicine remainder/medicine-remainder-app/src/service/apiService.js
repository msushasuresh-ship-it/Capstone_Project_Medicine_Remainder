import axios from "axios";

const RAW_API_URL =
    process.env.REACT_APP_API_URL ||
    "https://capstone-project-medicine-remainder.onrender.com";

const API_URL = RAW_API_URL.replace(/\/+$/, "");

const api = axios.create({
    baseURL: API_URL,
    headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Check Server Status
export const checkStatus = () => api.get("/status");

// Auth
export const loginUser = (credentials) => api.post("/login", credentials);
export const registerUser = (userData) => api.post("/register", userData);

// Add Medicine
export const addMedicineToDB = (newMedicine) => api.post("/medicines", newMedicine);

// Fetch All Medicines
export const fetchAllMedicines = () => api.get("/medicines");

// Fetch Today's Medicines
export const fetchTodaysMedicines = () => api.get("/medicines/today");

// Fetch Medicine by ID
export const findMedicineInDB = (id) => api.get(`/medicines/${id}`);

// Delete Medicine
export const deleteMedicineToDB = (id) => api.delete(`/medicines/${id}`);

// Update Medicine
export const updateMedicineToDB = (id, updatedMedicine) =>
    api.put(`/medicines/${id}`, updatedMedicine);

// Mark Medicine Taken
export const markMedicineTaken = (id) => api.patch(`/medicines/${id}/taken`);