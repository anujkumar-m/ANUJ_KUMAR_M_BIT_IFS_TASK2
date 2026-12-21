const db = require("../config/db");



const getAllVehicles = async (req, res) => {
    try {
        const searchTerm = (req.query.q || "").trim();
        const status = (req.query.status || "").trim();

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 30)
        );

        const offset = (page - 1) * limit;
        const searchPattern = `${searchTerm}%`;

        // Build conditions dynamically
        let whereCondition = `
            WHERE (
                v.vehicle_number LIKE ?
                OR v.vehicle_type LIKE ?
                OR d.driver_name LIKE ?
            )
        `;

        const queryParams = [
            searchPattern,
            searchPattern,
            searchPattern
        ];

        // Apply status filter when selected
        if (status) {
            const allowedStatuses = [
                "Active",
                "Inactive",
                "Under Maintenance"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid vehicle status filter"
                });
            }

            whereCondition += " AND v.status = ?";
            queryParams.push(status);
        }

        // Fetch vehicles
        const [vehicles] = await db.query(
            `SELECT
                v.id,
                v.vehicle_number,
                v.vehicle_type,
                v.driver_id,
                d.driver_name,
                v.status,
                v.notes,
                v.created_at
             FROM vehicles v
             LEFT JOIN drivers d
                ON v.driver_id = d.id
             ${whereCondition}
             ORDER BY v.id DESC
             LIMIT ? OFFSET ?`,
            [...queryParams, limit, offset]
        );

        // Count matching vehicles
        const [countResult] = await db.query(
            `SELECT COUNT(*) AS total
             FROM vehicles v
             LEFT JOIN drivers d
                ON v.driver_id = d.id
             ${whereCondition}`,
            queryParams
        );

        const total = countResult[0].total;
        const hasMore = offset + vehicles.length < total;

        res.status(200).json({
            success: true,
            message: "Vehicles retrieved successfully",
            pagination: {
                page,
                limit,
                total,
                hasMore
            },
            data: vehicles
        });

    } catch (error) {
        console.error("Get vehicles error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};




const createVehicle = async (req, res) => {
    try {
        const {
            vehicle_number,
            vehicle_type,
            driver_id,
            status,
            notes
        } = req.body;

        // Validate required fields
        if (
            typeof vehicle_number !== "string" ||
            !vehicle_number.trim() ||
            typeof vehicle_type !== "string" ||
            !vehicle_type.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number and vehicle type are required"
            });
        }

        // Normalize vehicle number
        const formattedNumber = vehicle_number.trim().toUpperCase();

        // Validate vehicle number format
        const vehicleNumberPattern =
            /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{1,4}$/;

        if (!vehicleNumberPattern.test(formattedNumber)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle number format"
            });
        }

        // Validate vehicle type
        const allowedTypes = [
            "Truck",
            "Van",
            "Bus",
            "Car",
            "Mini Truck",
            "Tanker",
            "Pickup",
            "Lorry"
        ];

        const formattedType = vehicle_type.trim();

        if (!allowedTypes.includes(formattedType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle type"
            });
        }

        // Validate status
        const allowedStatuses = [
            "Active",
            "Inactive",
            "Under Maintenance"
        ];

        const vehicleStatus = status || "Active";

        if (!allowedStatuses.includes(vehicleStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle status"
            });
        }

        // Validate driver ID
        if (
            driver_id !== undefined &&
            driver_id !== null &&
            (!Number.isInteger(driver_id) || driver_id <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid driver ID"
            });
        }

        // Check whether driver exists
        if (driver_id !== undefined && driver_id !== null) {
            const [driver] = await db.query(
                "SELECT id FROM drivers WHERE id = ?",
                [driver_id]
            );

            if (driver.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Selected driver does not exist"
                });
            }
        }

        // Validate notes
        if (
            notes !== undefined &&
            notes !== null &&
            typeof notes !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid notes"
            });
        }

        // Insert vehicle
        const [result] = await db.query(
            `INSERT INTO vehicles
            (vehicle_number, vehicle_type, driver_id, status, notes)
            VALUES (?, ?, ?, ?, ?)`,
            [
                formattedNumber,
                formattedType,
                driver_id ?? null,
                vehicleStatus,
                notes?.trim() || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Vehicle created successfully",
            vehicleId: result.insertId
        });

    } catch (error) {
        console.error("Create vehicle error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Vehicle number already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            vehicle_number,
            vehicle_type,
            driver_id,
            status,
            notes
        } = req.body;

        const vehicleId = Number(id);

        if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const [existingVehicle] = await db.query(
            "SELECT id FROM vehicles WHERE id = ?",
            [vehicleId]
        );

        if (existingVehicle.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        if (
            typeof vehicle_number !== "string" ||
            !vehicle_number.trim() ||
            typeof vehicle_type !== "string" ||
            !vehicle_type.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number and vehicle type are required"
            });
        }


        const formattedNumber = vehicle_number.trim().toUpperCase();

        const vehicleNumberPattern =
            /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{1,4}$/;

        if (!vehicleNumberPattern.test(formattedNumber)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle number format"
            });
        }

        const allowedTypes = [
            "Truck",
            "Van",
            "Bus",
            "Car",
            "Mini Truck",
            "Tanker",
            "Pickup",
            "Lorry"
        ];

        const formattedType = vehicle_type.trim();

        if (!allowedTypes.includes(formattedType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle type"
            });
        }

        // Validate status
        const allowedStatuses = [
            "Active",
            "Inactive",
            "Under Maintenance"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle status"
            });
        }

        // Validate driver ID
        if (
            driver_id !== null &&
            (!Number.isInteger(driver_id) || driver_id <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid driver ID"
            });
        }

        // Check whether driver exists
        if (driver_id !== null) {
            const [driver] = await db.query(
                "SELECT id FROM drivers WHERE id = ?",
                [driver_id]
            );

            if (driver.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Selected driver does not exist"
                });
            }
        }

        // Validate notes
        if (
            notes !== undefined &&
            notes !== null &&
            typeof notes !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid notes"
            });
        }

        // Update vehicle
        const [result] = await db.query(
            `UPDATE vehicles
             SET vehicle_number = ?,
                 vehicle_type = ?,
                 driver_id = ?,
                 status = ?,
                 notes = ?
             WHERE id = ?`,
            [
                formattedNumber,
                formattedType,
                driver_id,
                status,
                notes?.trim() || null,
                vehicleId
            ]
        );

        res.status(200).json({
            success: true,
            message: "Vehicle updated successfully"
        });

    } catch (error) {
        console.error("Update vehicle error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Vehicle number already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        const vehicleId = Number(id);

        if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const [existingVehicle] = await db.query(
            "SELECT id FROM vehicles WHERE id = ?",
            [vehicleId]
        );

        if (existingVehicle.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        await db.query(
            "DELETE FROM vehicles WHERE id = ?",
            [vehicleId]
        );


        res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully"
        });

    } catch (error) {
        console.error("Delete vehicle error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const getVehicleById = async (req, res) => {
    try {
        const { id } = req.params;

        const vehicleId = Number(id);

        if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const [vehicles] = await db.query(
            `SELECT
                v.id,
                v.vehicle_number,
                v.vehicle_type,
                v.driver_id,
                d.driver_name,
                v.status,
                v.notes,
                v.created_at
             FROM vehicles v
             LEFT JOIN drivers d
             ON v.driver_id = d.id
             WHERE v.id = ?`,
            [vehicleId]
        );

        if (vehicles.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        res.status(200).json({
            success: true,
            data: vehicles[0]
        });

    } catch (error) {
        console.error("Get vehicle error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


const getVehicleSummary = async (req, res) => {
    try {
        const [result] = await db.query(
            `SELECT
                COUNT(*) AS total,
                SUM(status = 'Active') AS active,
                SUM(status = 'Inactive') AS inactive,
                SUM(status = 'Under Maintenance') AS maintenance
             FROM vehicles`
        );

        res.status(200).json({
            success: true,
            data: result[0]
        });

    } catch (error) {
        console.error("Get vehicle summary error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = { getAllVehicles, createVehicle, updateVehicle, deleteVehicle, getVehicleById, getVehicleSummary };