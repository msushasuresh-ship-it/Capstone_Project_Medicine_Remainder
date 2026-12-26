require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "medicine_reminder_secret_key_2026";

const extraOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

// Middleware
app.use(express.json());

app.use(cors({
    origin: (origin, callback) => {
        const cleanOrigin = origin ? origin.replace(/\/+$/, "") : "";
        if (
            !cleanOrigin ||
            cleanOrigin === "http://localhost:3000" ||
            cleanOrigin.endsWith(".vercel.app") ||
            extraOrigins.includes(cleanOrigin)
        ) {
            return callback(null, true);
        }
        return callback(new Error(`CORS blocked origin: ${cleanOrigin}`));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Error:", error);
    });

// 1. User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

// 2. Medicine Schema
const medicineSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: true,
        trim: true
    },
    dosage: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    notes: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Pending", "Taken"],
        default: "Pending"
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

const Medicine = mongoose.model("Medicine", medicineSchema);

// 3. Authentication Middleware
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};

// 4. Health Check & Status
app.get("/", (req, res) => {
    res.send("Medicine Reminder App is running successfully with MongoDB.");
});

app.get("/status", (req, res) => {
    res.json({ status: "ok" });
});

// 5. Register API
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        const savedUser = await user.save();

        res.status(201).json({
            _id: savedUser._id,
            name: savedUser.name,
            email: savedUser.email
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 6. Login API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 7. Add Medicine API
app.post("/medicines", authMiddleware, async (req, res) => {
    try {
        const {
            medicineName,
            dosage,
            date,
            time,
            notes,
            status
        } = req.body;

        if (!medicineName || !dosage || !date || !time) {
            return res.status(400).json({
                message: "Medicine name, dosage, date and time are required"
            });
        }

        const medicine = new Medicine({
            medicineName,
            dosage,
            date,
            time,
            notes: notes || "",
            status: status || "Pending",
            user: req.userId
        });

        const result = await medicine.save();

        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 8. Fetch All Medicines
app.get("/medicines", authMiddleware, async (req, res) => {
    try {
        const result = await Medicine.find({
            user: req.userId
        }).sort({
            date: 1,
            time: 1
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 9. Fetch Today's Medicines
app.get("/medicines/today", authMiddleware, async (req, res) => {
    try {
        const today = new Date();

        const start = new Date(today);
        start.setHours(0, 0, 0, 0);

        const end = new Date(today);
        end.setHours(23, 59, 59, 999);

        const result = await Medicine.find({
            user: req.userId,
            date: {
                $gte: start,
                $lte: end
            }
        }).sort({
            time: 1
        });

        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 10. Get Medicine by ID
app.get("/medicines/:id", authMiddleware, async (req, res) => {
    try {
        const medicine = await Medicine.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!medicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json(medicine);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 11. Update Medicine
app.put("/medicines/:id", authMiddleware, async (req, res) => {
    try {
        const updatedMedicine = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                $set: req.body
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedMedicine) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json(updatedMedicine);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 12. Mark Medicine as Taken
app.patch("/medicines/:id/taken", authMiddleware, async (req, res) => {
    try {
        const result = await Medicine.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                status: "Taken"
            },
            {
                new: true
            }
        );

        if (!result) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 13. Delete Medicine
app.delete("/medicines/:id", authMiddleware, async (req, res) => {
    try {
        const result = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!result) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message

        })
    }
})