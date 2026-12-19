
import { useEffect, useState } from "react";

function VehicleList({ refreshKey, onEdit }) {
    const [vehicles, setVehicles] = useState([]);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleDelete = async (vehicleId) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this vehicle?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/vehicles/${vehicleId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete vehicle");
        }

        alert("Vehicle deleted successfully!");

        setRefreshTrigger((prev) => prev + 1);

    } catch (error) {
        alert(error.message);
    }
};

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/vehicles"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch vehicles");
            }

            const result = await response.json();

            setVehicles(result.data);

        } catch (error) {
            console.error("Fetch vehicles error:", error);
            setError("Unable to load vehicles.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    fetchVehicles();
    }, [refreshKey, refreshTrigger]);

    if (loading) {
        return <p>Loading vehicles...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <div>
            <h2>Vehicle Records</h2>

            {vehicles.length === 0 ? (
                <p>No vehicles found.</p>
            ) : (
                <table border="1" cellPadding="10">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Vehicle Number</th>
                            <th>Vehicle Type</th>
                            <th>Assigned Driver</th>
                            <th>Status</th>
                            <th>Created Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {vehicles.map((vehicle) => (
                            <tr key={vehicle.id}>
                                <td>{vehicle.id}</td>
                                <td>{vehicle.vehicle_number}</td>
                                <td>{vehicle.vehicle_type}</td>
                                <td>
                                    {vehicle.driver_name || "Not Assigned"}
                                </td>
                                <td>{vehicle.status}</td>
                                <td>
                                    {new Date(
                                        vehicle.created_at
                                    ).toLocaleDateString()}
                                </td>
                                <td>
                                    <button onClick={() => onEdit(vehicle)}>
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(vehicle.id)}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default VehicleList;
