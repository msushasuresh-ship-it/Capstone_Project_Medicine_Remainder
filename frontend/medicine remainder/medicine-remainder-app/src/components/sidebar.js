function Sidebar({ navigate, active }) {
    return (
        <div className="sidebar">
            <h2>💊 Medicine Reminder</h2>

            <button
                type="button"
                className={active === "dashboard" ? "nav-btn active" : "nav-btn"}
                onClick={() => navigate("/dashboard")}
            >
                Dashboard
            </button>

            <button
                type="button"
                className={active === "add" ? "nav-btn active" : "nav-btn"}
                onClick={() => navigate("/addmedicine")}
            >
                + Add Medicine
            </button>
        </div>
    );
}

export default Sidebar;
