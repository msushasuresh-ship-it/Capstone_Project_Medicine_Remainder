
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();

        const loginUser = {
            email: email,
            password: password
        };

        console.log(loginUser);

        navigate("/dashboard");
    }
        
    return (
    <div className="login-page">
        <h1>Medicine Reminder App</h1>
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
            <label>Email</label>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <label>Password</label>
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            <button type="submit">Login</button>
        </form>

        <p>
            Don't have an account?
            <button type="button" onClick={() => navigate("/register")}>
                Register
            </button>
        </p>
    </div>
);
}

export default Login;
