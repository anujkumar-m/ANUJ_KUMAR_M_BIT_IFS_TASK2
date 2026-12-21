const express = require("express");
const router = express.Router();

const {
    getAllVehicles,
    getVehicleSummary,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    getVehicleById
} = require("../controllers/vehicleController");

router.get("/", getAllVehicles);
router.get("/summary", getVehicleSummary);
router.get("/:id", getVehicleById);
router.post("/", createVehicle);
router.put("/:id", updateVehicle);
router.delete("/:id", deleteVehicle);

module.exports = router;