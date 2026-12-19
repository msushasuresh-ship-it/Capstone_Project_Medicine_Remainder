
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';

function EditMedicine({ editMedicine }) {

    const location = useLocation();
    const medicine = location.state?.medicine;
    const [medicineName, setMedicineName] = useState(medicine?.medicineName || "");
    const [dosage, setDosage] = useState(medicine?.dosage || "");
    const [date, setDate] = useState(medicine?.date ? new Date(medicine.date).toISOString().split("T")[0] : "");
    const [time, setTime] = useState(medicine?.time?.includes("PM") ? String(Number(medicine.time.replace("PM", "")) === 12 ? 12 : Number(medicine.time.replace("PM", "")) + 12).padStart(2, "0") + ":00" : medicine?.time?.includes("AM") ? String(Number(medicine.time.replace("AM", "")) === 12 ? 0 : Number(medicine.time.replace("AM", ""))).padStart(2, "0") + ":00" : medicine?.time || "");    const [notes, setNotes] = useState(medicine?.notes || "");
    const [status, setStatus] = useState(medicine?.status || "Pending");
    const navigate  = useNavigate();

    const handleSubmit = async (event) => {event.preventDefault();

        const updatedMedicine = {
            medicineName: medicineName,
            dosage: dosage,
            status: status,
            date: date,
            time: time,
            notes: notes
        };

        await editMedicine(medicine._id, updatedMedicine);

        navigate("/");
    };

    if (!medicine) {
        return (
            <div>
                <h2>Medicine not found</h2>
                <button onClick={() => navigate("/")}>Back</button>
            </div>
        );
    }

    return (
        <div>
            <h1>Medicine Reminder App</h1>
            <h2>Edit Medicine</h2>

            <form className="basic-form" onSubmit={handleSubmit}>

                <label>Medicine Name</label>
                <input type="text" value={medicineName} onChange={(event) => setMedicineName(event.target.value)}/>
                <br />

                <label>Dosage</label>
                <input type="text" value={dosage} onChange={(event) => setDosage(event.target.value)} />
                <br />

                <label>Date</label>
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)}/>
                <br />

                <label>Medicine Status</label>
                <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    <option value="Taken">Taken</option>
                    <option value="Pending">Pending</option>
                    <option value="Missed">Missed</option>
                </select>
                <br />

                <label>Medicine Time</label>
                <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
                <br />

                <label>Notes</label>
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
                <br />

                <button type="submit">Update Medicine</button>
                <button type="button" onClick={() => navigate("/")}> Cancel </button> 

            </form>
        </div>
    );
}

export default EditMedicine;
