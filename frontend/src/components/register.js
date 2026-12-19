
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        const newUser = {
            username: username,
            email: email,
            password: password
        };
    
        console.log(newUser);

        navigate("/login");
    }

    return (
        <div>
            <h1>Medicine Reminder App</h1>
            <h2>Register</h2>

            <form className="basic-form" onSubmit={handleSubmit}>
                <label>Username</label>
                <input type="text" value={username} onChange={(event) => setUsername(event.target.value)} required />
                <br />

                <label>Email</label>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required/>
                <br />

                <label>Password</label>
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required/>
                <br />

                <button type="submit">Register</button>
            </form>
            <p>
                Already have an account?
                <button onClick={() => navigate("/login")}> Login </button>
            </p>
        </div>
    );
}

export default Register;
