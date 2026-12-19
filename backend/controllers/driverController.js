
const db = require("../config/db");

const searchDrivers = async (req, res) => {
    try {
        const searchTerm = (req.query.q || "").trim();

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 30)
        );

        const offset = (page - 1) * limit;

        const [drivers] = await db.query(
            `SELECT id, driver_name, phone
             FROM drivers
             WHERE driver_name LIKE ?
             ORDER BY driver_name ASC, id ASC
             LIMIT ? OFFSET ?`,
            [`${searchTerm}%`, limit, offset]
        );

        const [countResult] = await db.query(
            `SELECT COUNT(*) AS total
             FROM drivers
             WHERE driver_name LIKE ?`,
            [`${searchTerm}%`]
        );

        const total = countResult[0].total;

        const hasMore = offset + drivers.length < total;

        res.status(200).json({
            success: true,
            message: "Drivers retrieved successfully",
            pagination: {
                page,
                limit,
                total,
                hasMore
            },
            data: drivers
        });

    } catch (error) {
        console.error("Search drivers error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { searchDrivers };
