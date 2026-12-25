import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "./sidebar";

function MedicineDashboard({
    user,
    medicines = [],
    deleteMedicine,
    takeMedicine,
    onLogout
}) {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [now, setNow] = useState(new Date());
    const [statusFilter, setStatusFilter] = useState("All");

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(new Date());
        }, 60000);
        return () => clearInterval(timer);
    }, []);

    const todayDate = now.toLocaleDateString("en-CA");

    const getMedicineStatus = (medicine) => {
        if (String(medicine.status || "").trim().toLowerCase() === "taken") {
            return "Taken";
        }

        const medicineDate = new Date(medicine.date).toLocaleDateString("en-CA");
        if (medicineDate > todayDate) return "Upcoming";
        if (medicineDate < todayDate) return "Missed";

        let medicineTime;

        if (medicine.time.includes("AM") || medicine.time.includes("PM")) {
            const isPM = medicine.time.includes("PM");
            const cleaned = medicine.time.replace(/AM|PM/gi, "").trim();
            const [rawHour, rawMinute = "0"] = cleaned.split(":");
            const hour = (Number(rawHour) % 12) + (isPM ? 12 : 0);
            medicineTime = hour * 60 + Number(rawMinute);
        } else {
            const [hours, minutes] = medicine.time.split(":").map(Number);
            medicineTime = hours * 60 + minutes;
        }

        const currentTime = now.getHours() * 60 + now.getMinutes();
        const diff = currentTime - medicineTime;

        if (diff < 0) return "Upcoming";
        if (diff <= 15) return "Due Now";
        return "Missed";
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return "";
        if (timeStr.includes("AM") || timeStr.includes("PM")) {
            return timeStr;
        }

        const [h, m] = timeStr.split(":").map(Number);
        const period = h >= 12 ? "PM" : "AM";
        const hour12 = h % 12 || 12;

        return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
    };

    const todayMedicines = [...medicines].sort((a, b) => {
        const dateDiff = new Date(a.date) - new Date(b.date);
        if (dateDiff !== 0) return dateDiff;
        return a.time.localeCompare(b.time);
    });

    const filteredMedicines = todayMedicines.filter((medicine) => {
        const matchesSearch = (medicine.medicineName || "")
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            getMedicineStatus(medicine) === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const dueCount = todayMedicines.filter(
        (m) => getMedicineStatus(m) === "Due Now"
    ).length;

    const upcomingCount = todayMedicines.filter(
        (m) => getMedicineStatus(m) === "Upcoming"
    ).length;

    const missedCount = todayMedicines.filter(
        (m) => getMedicineStatus(m) === "Missed"
    ).length;

    const takenCount = todayMedicines.filter(
        (m) => getMedicineStatus(m) === "Taken"
    ).length;

    const totalCount = todayMedicines.length;

    const progressPercent =
        totalCount === 0
            ? 0
            : Math.round((takenCount / totalCount) * 100);

    const handleLogoutClick = () => {
        if (onLogout) {
            onLogout();
        }
        navigate("/login");
    };

    const handleDeleteClick = (medicine) => {
        if (window.confirm(`Delete ${medicine.medicineName}?`)) {
            deleteMedicine(medicine._id);
        }
    };

    return (
        <div className="main-layout">
            <Sidebar navigate={navigate} active="dashboard" />

            <div className="page-content">
                <div className="top-header">
                    <div>
                        <h1>Welcome, {user?.name || "User"}! 👋</h1>

                        <p className="subtitle">
                            Manage your daily medicines easily
                        </p>

                        <p className="subtitle">
                            {now.toLocaleDateString("en-IN", {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                            })}
                            {" · "}
                            {now.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit"
                            })}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="logout-btn"
                        onClick={handleLogoutClick}
                    >
                        Logout
                    </button>
                </div>

                {dueCount > 0 && (
                    <div className="due-alert-banner">
                        🔔 {dueCount} medicine{dueCount > 1 ? "s are" : " is"} due right now — mark as Taken after taking.
                    </div>
                )}

                <h2>Today's Medicines</h2>

                <div className="status-cards">
                    <div className="status-card due">
                        <h3>◷ Due Now</h3>
                        <h1>{dueCount}</h1>
                    </div>

                    <div className="status-card upcoming">
                        <h3>▣ Upcoming</h3>
                        <h1>{upcomingCount}</h1>
                    </div>

                    <div className="status-card missed">
                        <h3>! Missed</h3>
                        <h1>{missedCount}</h1>
                    </div>

                    <div className="status-card taken">
                        <h3>✓ Taken</h3>
                        <h1>{takenCount}</h1>
                    </div>
                </div>

                <div className="progress-card">
                    <div className="progress-header">
                        <span>Today's Progress</span>
                        <strong>
                            {takenCount} / {totalCount} Taken ({progressPercent}%)
                        </strong>
                    </div>

                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search medicine..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <button
                        type="button"
                        className="primary-btn"
                        onClick={() => navigate("/addmedicine")}
                    >
                        + Add Medicine
                    </button>
                </div>

                <div className="filter-pills">
                    {["All", "Due Now", "Upcoming", "Missed", "Taken"].map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            className={
                                statusFilter === tab
                                    ? "pill-btn active"
                                    : "pill-btn"
                            }
                            onClick={() => setStatusFilter(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="medicine-list">
                    {filteredMedicines.length === 0 ? (
                        <p className="empty-message">
                            No medicines found.
                        </p>
                    ) : (
                        filteredMedicines.map((medicine) => {
                            const status = getMedicineStatus(medicine);
                            const isTaken = status === "Taken";

                            return (
                                <div
                                    className="medicine-row"
                                    key={medicine._id}
                                >
                                    <div className="medicine-info">
                                        <h3>
                                            {medicine.medicineName} - {medicine.dosage}
                                        </h3>

                                        <p>
                                            {medicine.notes || "No notes"}
                                        </p>
                                    </div>

                                    <span
                                        className={`status-badge ${status.toLowerCase().replace(" ", "-")}`}
                                    >
                                        {status}
                                    </span>

                                    <span className="medicine-time">
                                        ◷ {formatTime(medicine.time)}
                                    </span>

                                    {!isTaken && (
                                        <>
                                            <button
                                                type="button"
                                                className="primary-btn"
                                                onClick={() => takeMedicine(medicine._id)}
                                            >
                                                Mark Taken
                                            </button>

                                            <button
                                                type="button"
                                                className="edit-btn"
                                                onClick={() =>
                                                    navigate("/editmedicine", {
                                                        state: { medicine }
                                                    })
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-btn"
                                                onClick={() => handleDeleteClick(medicine)}
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                <p>🔔 Sample learning data only — take medicines on time!</p>
            </div>
        </div>
    );
}

export default MedicineDashboard;
