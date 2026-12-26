import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DEFAULT_API_URL =
    process.env.REACT_APP_API_URL ||
    "https://onrender.com";

function Login({ apiUrl, onLoginSuccess }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const baseUrl = (apiUrl || DEFAULT_API_URL).replace(/\/+$/, "");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${baseUrl}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password })
            });

            const rawText = await response.text();
            let data = {};
            try {
                data = rawText ? JSON.parse(rawText) : {};
            } catch {
                data = {};
            }

            if (!response.ok) {
                setError(
                    data.message ||
                    `Request failed (${response.status}) at ${baseUrl}/login`
                );
                return;
            }

            if (data.token) {
                localStorage.setItem("token", data.token);
            }

            onLoginSuccess(data);
            navigate("/dashboard");
        } catch (err) {
            setError(`Error: ${err.message} (URL: ${baseUrl}/login)`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-icon" style={{ textAlign: "center" }}>💊</div>
                <h1 style={{ textAlign: "center" }}>Medicine Reminder</h1>
                <p style={{ textAlign: "center" }}>Never Miss Your Medicine!</p>
                <h2 style={{ textAlign: "center" }}>Login</h2>

                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="✉ Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="🔒 Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="primary-btn" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="register-link">
                    Don't have an account?{" "}
                    <span onClick={() => navigate("/register")}>Register here</span>
                </p>
            </div>
        </div>
    );
}

export default Login;
