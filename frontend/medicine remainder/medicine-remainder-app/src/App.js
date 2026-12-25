import { useEffect, useState, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/login";
import Register from "./components/register";
import MedicineDashboard from "./components/medicineDashboard";
import AddMedicine from "./components/addmedicine";
import EditMedicine from "./components/editmedicine";
import "./App.css";

const API_URL = process.env.REACT_APP_API_URL || "https://capstone-project-medicine-remainder.onrender.com";

function App() {
    const [token, setToken] = useState(() => localStorage.getItem("medicineToken") || "");
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("medicineUser");
        return saved ? JSON.parse(saved) : null;
    });
    const [medicines, setMedicines] = useState([]);

    const handleLogout = useCallback(() => {
        localStorage.removeItem("medicineToken");
        localStorage.removeItem("medicineUser");
        setToken("");
        setUser(null);
        setMedicines([]);
    }, []);

    const fetchMedicines = useCallback(async (authToken) => {
        if (!authToken) return;
        try {
            const response = await fetch(`${API_URL}/medicines`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });
            if (response.status === 401) {
                handleLogout();
                return;
            }
            if (response.ok) {
                const data = await response.json();
                setMedicines(data);
            }
        } catch (error) {
            console.error("Error fetching medicines:", error);
        }
    }, [handleLogout]);

    useEffect(() => {
        if (token && user) {
            fetchMedicines(token);
        } else {
            setMedicines([]);
        }
    }, [token, user, fetchMedicines]);

    const handleLoginSuccess = (loginResponse) => {
        localStorage.setItem("medicineToken", loginResponse.token);
        localStorage.setItem("medicineUser", JSON.stringify(loginResponse.user));
        setToken(loginResponse.token);
        setUser(loginResponse.user);
    };

    const addMedicine = async (newMedicine) => {
        try {
            const response = await fetch(`${API_URL}/medicines`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newMedicine)
            });
            if (response.status === 401) {
                handleLogout();
                return false;
            }
            if (!response.ok) return false;
            await fetchMedicines(token);
            return true;
        } catch (error) {
            console.error("Error adding medicine:", error);
            return false;
        }
    };

    const editMedicine = async (id, updatedMedicine) => {
        try {
            const response = await fetch(`${API_URL}/medicines/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(updatedMedicine)
            });
            if (response.status === 401) {
                handleLogout();
                return false;
            }
            if (!response.ok) return false;
            await fetchMedicines(token);
            return true;
        } catch (error) {
            console.error("Error updating medicine:", error);
            return false;
        }
    };

    const takeMedicine = async (id) => {
        try {
            const response = await fetch(`${API_URL}/medicines/${id}/taken`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.status === 401) {
                handleLogout();
                return;
            }
            if (response.ok) {
                await fetchMedicines(token);
            }
        } catch (error) {
            console.error("Error marking medicine as taken:", error);
        }
    };

    const deleteMedicine = async (id) => {
        try {
            const response = await fetch(`${API_URL}/medicines/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.status === 401) {
                handleLogout();
                return;
            }
            if (response.ok) {
                await fetchMedicines(token);
            }
        } catch (error) {
            console.error("Error deleting medicine:", error);
        }
    };

    const isAuthenticated = Boolean(token && user);

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={<Login apiUrl={API_URL} onLoginSuccess={handleLoginSuccess} />}
                />
                <Route
                    path="/register"
                    element={<Register apiUrl={API_URL} />}
                />
                <Route
                    path="/dashboard"
                    element={
                        isAuthenticated ? (
                            <MedicineDashboard
                                user={user}
                                medicines={medicines}
                                deleteMedicine={deleteMedicine}
                                takeMedicine={takeMedicine}
                                onLogout={handleLogout}
                            />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route
                    path="/addmedicine"
                    element={
                        isAuthenticated ? (
                            <AddMedicine addMedicine={addMedicine} />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route
                    path="/editmedicine"
                    element={
                        isAuthenticated ? (
                            <EditMedicine editMedicine={editMedicine} />
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route
                    path="*"
                    element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
