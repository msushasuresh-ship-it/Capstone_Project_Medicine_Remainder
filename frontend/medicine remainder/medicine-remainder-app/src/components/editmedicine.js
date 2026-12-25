import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './sidebar';

function EditMedicine({ editMedicine }) {

    const location = useLocation();
    const medicine = location.state?.medicine;

    const [medicineName, setMedicineName] = useState(medicine?.medicineName || "");
    const [dosage, setDosage] = useState(medicine?.dosage || "");

    const [date, setDate] = useState(
        medicine?.date ? new Date(medicine.date).toISOString().split("T")[0] : ""
    );

    const [time, setTime] = useState(medicine?.time || "");
    const [notes, setNotes] = useState(medicine?.notes || "");
    const [status, setStatus] = useState(medicine?.status || "Pending");

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        const updatedMedicine = {
            medicineName,
            dosage,
            date,
            time,
            notes,
            status
        };

        await editMedicine(medicine._id, updatedMedicine);
        navigate("/dashboard");
    };

    if (!medicine) {
        return (
            <div>
                <h2>Medicine not found</h2>
                <button onClick={() => navigate("/dashboard")}>Back</button>
            </div>
        );
    }

    return (
        <div className="main-layout">

            <Sidebar navigate={navigate} active="medicines" />

            <div className="page-content">
                <h1>Edit Medicine</h1>
                <p className="subtitle">Update your medicine details</p>

                <form className="medicine-form" onSubmit={handleSubmit}>

                    <div className="form-grid">

                        <div className="form-group">
                            <label>Medicine Name *</label>
                            <input type="text" value={medicineName}
                                onChange={(e) => setMedicineName(e.target.value)}
                                required />
                        </div>

                        <div className="form-group">
                            <label>Dosage *</label>
                            <input type="text" value={dosage}
                                onChange={(e) => setDosage(e.target.value)}
                                required />
                        </div>

                        <div className="form-group">
                            <label>Date *</label>
                            <input type="date" value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required />
                        </div>

                        <div className="form-group">
                            <label>Time *</label>
                            <input type="time" value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required />
                        </div>

                    </div>

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea value={notes}
                            onChange={(e) => setNotes(e.target.value)} />
                    </div>

                    <div className="form-group">
                        <label>Status</label>
                        <select value={status}
                            onChange={(e) => setStatus(e.target.value)}>
                            <option value="Pending">Pending</option>
                            <option value="Taken">Taken</option>
                        </select>
                    </div>

                    <div className="form-buttons">
                        <button type="submit" className="primary-btn">
                            Update Medicine
                        </button>

                        <button type="button" className="cancel-btn"
                            onClick={() => navigate("/dashboard")}>
                            Cancel
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditMedicine;
