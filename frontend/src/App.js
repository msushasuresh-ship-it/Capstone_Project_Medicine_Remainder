
import './App.css';
import { BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import MedicineDashboard from './components/medicinedashboard';
import AddMedicine from './components/addmedicine';
import EditMedicine from './components/editmedicine';
import Register from './components/register';
import Login from './components/login';
import { useEffect, useState } from "react";
import {checkStatus, addMedicineToDB, fetchAllMedicines, deleteMedicineToDB, updateMedicineToDB, markMedicineTaken } from './service/apiService';

function App() {
    const [medicines, setMedicines] = useState([]);

    useEffect(() => {
        doCheckServerStatus();
        doLoadMedicines();
    }, []);

    const doCheckServerStatus = async () => {
        const result = await checkStatus();
        console.log(result.data);
    };

    //Load Medicines
    const doLoadMedicines = async () => {
        const allMedicines = await fetchAllMedicines();
        console.log(allMedicines.data);
        setMedicines(allMedicines.data);
    };

    // ADD MEDICINE
    const addMedicine = async (newMedicine) => {
        const result = await addMedicineToDB(newMedicine);
        console.log(result.data);
        setMedicines([...medicines, result.data]);
    };

    // DELETE MEDICINE
    const deleteMedicine = async (id) => {
        try {
            const result = await deleteMedicineToDB(id);
            console.log(result.data);

            const updated = medicines.filter( medicine => medicine._id !== id);

            setMedicines(updated);

        } catch (error) {
            console.log("Delete Error:", error.response?.data || error.message);
        }
    };

    // EDIT MEDICINE
    const editMedicine = async (id, updatedMedicine) => {
        try {
            const result = await updateMedicineToDB(id, updatedMedicine);
            console.log(result.data);

            setMedicines(prevMedicines => prevMedicines.map(medicine =>
                    medicine._id === id ? result.data : medicine)
            );
        } catch (error) {
            console.log("Edit Error:", error.response?.data || error.message);
        }
    };

    //Mark medicines as Taken
    const takeMedicine = async (id) => {
        try {
            const result = await markMedicineTaken(id);

            setMedicines(prevMedicines => prevMedicines.map(medicine =>
                    medicine._id === id ? result.data : medicine
                )
            );

        } catch (error) {
            console.log("Taken Error:", error.response?.data || error.message);
        }
    };

    return (
        <div className="App">
            <BrowserRouter future={{v7_startTransition: true, v7_relativeSplatPath: true}}>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<MedicineDashboard medicines={medicines} deleteMedicine={deleteMedicine} />
                    } />

                    <Route path="/addmedicine" element={<AddMedicine addMedicine={addMedicine} />
                    } />
                    <Route path="/editmedicine" element={<EditMedicine editMedicine={editMedicine} />
                    } />                   
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;
