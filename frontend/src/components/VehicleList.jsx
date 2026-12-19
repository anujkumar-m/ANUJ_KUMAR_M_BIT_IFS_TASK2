
import { useEffect, useState } from "react";

function VehicleList({ refreshKey }) {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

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
    }, [refreshKey]);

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
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default VehicleList;
