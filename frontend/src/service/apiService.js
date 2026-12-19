
import axios from 'axios';

const API_URL = "http://localhost:5000";

// Check Server Status
export const checkStatus = () => {
    return axios.get(`${API_URL}/status`);
};

// Add Medicine
export const addMedicineToDB = (newMedicine) => {
    return axios.post(`${API_URL}/medicines`, newMedicine);
};

// Fetch All Medicines
export const fetchAllMedicines = () => {
    return axios.get(`${API_URL}/medicines`);
};

// Fetch Medicine by ID
export const findMedicineInDB = (id) => {
    return axios.get(`${API_URL}/medicines/${id}`);
};

// Delete Medicine
export const deleteMedicineToDB = (id) => {
    return axios.delete(`${API_URL}/medicines/${id}`);
};

// Update Medicine
export const updateMedicineToDB = (id, updatedMedicine) => {
    return axios.put(`${API_URL}/medicines/${id}`, updatedMedicine);
};

// Mark Medicine as Taken
export const markMedicineTaken = (id) => {
    return axios.patch(`${API_URL}/medicines/${id}`);
};
