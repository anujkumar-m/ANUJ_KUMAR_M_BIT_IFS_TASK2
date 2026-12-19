const vehicleRoutes = require("./routes/vehicleRoutes");
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const driverRoutes = require("./routes/driverRoutes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/drivers", driverRoutes);


app.get("/", (req, res) => {
    res.json({
        message: "Fleet Management Backend is running!"
    });
});

app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "MySQL connected successfully!",
            data: rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});



const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});