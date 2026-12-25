import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_API_URL =
    process.env.REACT_APP_API_URL ||
    "https://onrender.com";

function Register({ apiUrl }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const baseUrl = (
        apiUrl && !apiUrl.includes("localhost") ? apiUrl : DEFAULT_API_URL
    ).replace(/\/+$/, "");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (name.trim().length < 2) {
            setError("Name must be at least 2 characters.");
            return;
        }

        try {
            const response = await fetch(`${baseUrl}/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), password })
            });

            const data = await response.json();
            if (!response.ok) {
                setError(data.message || "Registration failed.");
                return;
            }

            navigate("/login");
        } catch (err) {
            setError("Could not connect to server.");
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <center>
                <div className="login-icon">💊</div>
                <h1>Medicine Reminder</h1>
                <p>Never Miss Your Medicine!</p>
                <h2>Register</h2>
                </center>

                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="primary-btn">
                        Register
                    </button>
                </form>

                <p className="register-link">
                    Already have an account?{" "}
                    <span onClick={() => navigate("/login")}>Login here</span>
                </p>
            </div>
        </div>
    );
}

export default Register;
