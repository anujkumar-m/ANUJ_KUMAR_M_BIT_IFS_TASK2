const express = require("express");

const router = express.Router();

const {
    getAllVehicles,
    createVehicle, 
    updateVehicle,
    deleteVehicle,
    getVehicleById
} = require("../controllers/vehicleController");

router.get("/", getAllVehicles);
router.post("/", createVehicle);
router.put("/:id", updateVehicle);
router.delete("/:id", deleteVehicle);
router.get("/:id", getVehicleById);

module.exports = router;