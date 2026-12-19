import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

    function AddMedicine({addMedicine}) {
    const [medicineName, setMedicineName] = useState("");
    const [dosage, setDosage] = useState("");
    const[date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState("");
    
    const navigate = useNavigate();

        const handleSubmit = (event) => {
        event.preventDefault();

        const newMedicine = {
            medicineName: medicineName,
            dosage: dosage,
            status: status,
            date: date,
            time: time,
            notes: notes
        };

        addMedicine(newMedicine);

        navigate("/");;
    };

        return(
            <div>
                <h1> Medicine Remainder App</h1>
                <h2> Add Medicine</h2>

                <form className="basic-form" onSubmit={handleSubmit}>
                    <label> Medicine Name </label>
                    <input type="text" value={medicineName} onChange={(event) => setMedicineName(event.target.value)}/>
                    <br/>

                    <label> Dosage </label>
                    <input type="text" value={dosage} onChange={(event) => setDosage(event.target.value)}/>
                    <br/>

                    <label> Date </label>
                    <input type="date" value={date} onChange={(event) => setDate(event.target.value)}/>
                    <br/>

                    <label> Medicine Status </label>
                    <select  value={status} onChange={(event)=> setStatus(event.target.value)}>
                        <option>Taken</option>
                        <option>Pending</option>
                        <option>Missed</option>
                    </select>
                    <br/>

                    <label> Medicine Time </label>
                    <input type="time" value={time} onChange={(event) => setTime(event.target.value)}/>
                    <br/>

                    <label> Notes</label>
                    <textarea value={notes} onChange={(event) => setNotes(event.target.value)}/>
                    <br/>


                    <button type = 'submit' >Add Medicine </button>

                </form>
        </div>
        )

    }
    export default AddMedicine;