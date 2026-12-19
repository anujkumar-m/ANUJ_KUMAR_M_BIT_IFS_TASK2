
const express = require("express");
const router = express.Router();

const {
    searchDrivers
} = require("../controllers/driverController");

router.get("/search", searchDrivers);

module.exports = router;
