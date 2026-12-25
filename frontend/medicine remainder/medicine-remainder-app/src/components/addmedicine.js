import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Sidebar from './sidebar';

function AddMedicine({ addMedicine }) {
    const [medicineName, setMedicineName] = useState("");
    const [dosage, setDosage] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState("Pending");
    const navigate = useNavigate();
    const handleSubmit = async (event) => {
        event.preventDefault();

        const newMedicine = {
            medicineName,
            dosage,
            date,
            time,
            notes,
            status
        };

        const success = await addMedicine(newMedicine);

        if (success) {
            navigate("/dashboard");
        }
    };

    return (
        <div className="main-layout">
            <Sidebar navigate={navigate} active="add" />

            <div className="page-content">
                <h1>Add New Medicine</h1>
                <p className="subtitle">Enter your medicine details below</p>

                <form className="medicine-form" onSubmit={handleSubmit}>
                    <div className="form-grid">

                        <div className="form-group">
                            <label>Medicine Name *</label>
                            <input
                                type="text"
                                value={medicineName}
                                onChange={(e) => setMedicineName(e.target.value)}
                                placeholder="Enter medicine name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Dosage *</label>
                            <input
                                type="text"
                                value={dosage}
                                onChange={(e) => setDosage(e.target.value)}
                                placeholder="Example: 200mg"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Date *</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Time *</label>
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Status *</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                required
                            >
                                <option value="Pending">Pending</option>
                                <option value="Taken">Taken</option>
                            </select>
                        </div>

                    </div>

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter notes (optional)"
                        />
                    </div>

                    <div className="form-buttons">
                        <button type="submit" className="primary-btn">
                            Add Medicine
                        </button>

                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => navigate("/dashboard")}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddMedicine;

