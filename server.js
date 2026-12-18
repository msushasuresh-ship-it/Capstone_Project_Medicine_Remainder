// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 5000;

// 2. JSON Middleware
app.use(express.json());

// Enable cors at the server side. 
const cors = require('cors')
const corsOption = {
    origin: ['http://localhost:3000'],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
}
app.use(cors(corsOption));

// 3. Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/MedicineRemainderApp")
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));


// 4. Create Medicine Schema
const medicineSchema = new mongoose.Schema({
    medicineName: String,
    dosage: String,
    date: Date,
    time: String,
    notes: String,
    status: String
}, {
    timestamps: true
}); 

// 5. Create Medicine Model
const Medicine = mongoose.model("Medicine", medicineSchema);

// User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String
});

//user model
const User = mongoose.model("User", userSchema);

// 6. Health Check
app.get("/", (req, res) => {
    res.send("Medicine Reminder app is running successfully with MongoDB.");
});

app.get("/status", (req, res) => {
    res.send("Server is working successfully!");
});

// 7. Add Medicine
app.post("/medicines", async (req, res) => {
    try {
        const { medicineName, dosage, date, time } = req.body;

//validation for required fields
        if (!medicineName || !dosage || !date || !time) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }
        const medicine = new Medicine(req.body);
        const result = await medicine.save();

        res.status(201).json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 8. Fetch All Medicines
app.get("/medicines", async (req, res) => {
    try {
        const output = await Medicine.find();
        res.send(output);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark medicine as Taken
app.patch("/medicines/:id/taken", async (req, res) => {
    try {
        const result = await Medicine.findByIdAndUpdate(
            req.params.id, { status: "Taken" }, { new: true }
        );

        if (!result) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.json({
            message: "Medicine marked as Taken",
            medicine: result
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Today's Medicines
app.get("/medicines/today", async (req, res) => {
    try {
        const today = new Date();
        const start = new Date(today);
        start.setHours(0, 0, 0, 0);

        const end = new Date(today);
        end.setHours(23, 59, 59, 999);

        const result = await Medicine.find({
            date: { $gte: start, $lte: end }
        }).sort({ time: 1 });

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Due Now Medicines
app.get("/medicines/due-now", async (req, res) => {
    try {
        const now = new Date();

        const start = new Date(now);
        start.setHours(0, 0, 0, 0);

        const end = new Date(now);
        end.setHours(23, 59, 59, 999);

        const result = await Medicine.find({
            date: { $gte: start, $lte: end },
            status: "Pending"
        });

        const dueMedicines = result.filter(medicine => {
            const medicineDate = new Date(medicine.date);
            const [hours, minutes] = medicine.time.split(":");

            medicineDate.setHours(Number(hours), Number(minutes), 0, 0);

            return medicineDate <= now;
        });

        res.json(dueMedicines);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// Get Upcoming Medicines
app.get("/medicines/upcoming", async (req, res) => {
    try {
        const now = new Date();
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);

        const result = await Medicine.find({
            date: { $gte: new Date(now.setHours(0, 0, 0, 0)) },
            status: "Pending"
        }).sort({ date: 1, time: 1 });

         const upcoming = result.filter(medicine => {
            const medicineDate = new Date(medicine.date);
            const [hours, minutes] = medicine.time.split(":");

            medicineDate.setHours( Number(hours), Number(minutes), 0, 0 );

            return medicineDate > now;
        });

        res.json(upcoming);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Missed Medicines
app.get("/medicines/missed", async (req, res) => {
    try {
        const now = new Date();

        const end = new Date(now);
        end.setHours(23, 59, 59, 999);

        const result = await Medicine.find({
            date: { $lte: now },
            status: "Pending"
        });

        const missed = result.filter(medicine => {
            const medicineDate = new Date(medicine.date);
            const [hours, minutes] = medicine.time.split(":");

            medicineDate.setHours(Number(hours), Number(minutes), 0, 0);

            return medicineDate < now;
        });

        res.json(missed);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Register API
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const formattedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: formattedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const newUser = new User({
            name,
            email: formattedEmail,
            password
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful",
            user: {name: newUser.name, email: newUser.email}
        });

    } catch (error) {res.status(500).json({error: error.message});
    }
});

// Login API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            password: password
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.status(200).json({
            message: "Login successful",
            user: { name: user.name, email: user.email }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 9. Fetch Medicine by ID
app.get("/medicines/:id", async (req, res) => {
    const medicine = await Medicine.findById(req.params.id);

    if (!medicine) {
        return res.status(404).json({
            error: "Medicine not found"
        });
    }

    res.send(medicine);
});

// 10. Delete Medicine by ID
// DELETE MEDICINE
app.delete("/medicines/:id", async (req, res) => {
    try {
        const result = await Medicine.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                message: "Medicine not found"
            });
        }

        res.status(200).json({
            message: "Medicine deleted successfully"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
});

//11. Update medicine by ID
app.put("/medicines/:id", async (req, res) => {
    try {
        const updatedMedicine = await Medicine.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedMedicine) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.status(200).json(updatedMedicine);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//12. Get by status using request params -  /tasks?status=Pending
// Get tasks by status using query parameters
app.get("/medicinesbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                error: "Missing required query parameter: status"
            });
        }

        const result = await Medicine.find({ status: status }); //where status=incomingValue
        console.log("Filtered medicines:", result);

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


//get by date using request params -  /tasks?date=2023-06-01
app.get("/medicinesbyDate", async (req, res) => {
    try {
        const date = req.query.date;

        if (!date) {
            return res.status(400).json({
                error: "Missing required query parameter: date"
            });
        }

        const result = await Medicine.find({ date: date });
        console.log("Filtered medicines:", result);

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
