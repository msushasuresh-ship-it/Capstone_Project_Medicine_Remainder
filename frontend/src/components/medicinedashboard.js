import { useNavigate } from 'react-router-dom';
import { useState } from 'react';



function MedicineDashboard({medicines, deleteMedicine, takeMedicine}) {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");

    const showAddMedicine = () => { navigate("/addmedicine")};

    const showEditMedicine = (medicine) => {
    navigate("/editmedicine", { state: { medicine } });
    };

    const today = new Date();
    const currentTime = today.getHours() * 60 + today.getMinutes();

    const getMedicineStatus = (medicine) => {
    if (medicine.status === "Taken") return "Taken";

    const medicineDate = new Date(medicine.date);
    medicineDate.setHours(0, 0, 0, 0);

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    if (medicineDate > todayDate) return "Upcoming";
    if (medicineDate < todayDate) return "Missed";

    const medicineTime = medicine.time.includes("PM")
        ? (Number(medicine.time.replace("PM", "")) % 12 + 12) * 60
        : medicine.time.includes("AM")
        ? (Number(medicine.time.replace("AM", "")) % 12) * 60
        : Number(medicine.time.split(":")[0]) * 60 + Number(medicine.time.split(":")[1]);

    const currentTime = new Date().getHours() * 60 + new Date().getMinutes();

    if (medicineTime > currentTime) return "Upcoming";
    if (medicineTime === currentTime) return "Due Now";

    return "Missed";
};

const filteredMedicines = medicines.filter(medicine =>
    medicine.medicineName.toLowerCase().includes(search.toLowerCase())
);
    return (
        <div className="App">

            <div className="dashboard-header">
                <div className="brand">
                    <div>
                        <h1>Medicine Reminder Application</h1>
                        <p>Your Health, Your Priority</p>
                    </div>
                </div>

                <div className="dashboard-title">
                    <h2>Medicine Dashboard</h2>
                    <span>Manage your daily medications easily</span>
                </div>
            </div>
            
            <button className="logout-btn" onClick={() => navigate("/login")}> Logout </button>

            <div className="search-container">
                <input type="text" placeholder="Search medicine..." value={search}
                    onChange={(e) => setSearch(e.target.value)} />
                <button onClick={() => setSearch(search.trim())}> Search </button>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Medicine Name</th>
                        <th>Dosage</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Notes</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {filteredMedicines.map(medicine => {
                        const status = getMedicineStatus(medicine);

                        return (
                            <tr key={medicine._id}>
                                <td>{medicine.medicineName}</td>
                                <td>{medicine.dosage}</td>
                                <td>{new Date(medicine.date).toLocaleDateString("en-IN")}</td>
                                <td>{medicine.time}</td>
                                <td>{medicine.notes}</td>
                                <td>{status}</td>
                                <td>
                                    <button onClick={() => showEditMedicine(medicine)}> Edit </button>
                                    <button onClick={() => deleteMedicine(medicine._id)}> Delete </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            <button onClick={showAddMedicine}> Add Medicine </button>

        </div>
    );
}

export default MedicineDashboard;