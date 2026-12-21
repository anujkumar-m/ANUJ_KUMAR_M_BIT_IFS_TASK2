import { useEffect, useRef, useState } from "react";

function VehicleList({ refreshKey, onEdit, onView }) {
    const [vehicles, setVehicles] = useState([]);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const loadMoreLock = useRef(false);
    

    const handleDelete = async (vehicleId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this vehicle?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/vehicles/${vehicleId}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to delete vehicle"
                );
            }

            alert("Vehicle deleted successfully!");

            setRefreshTrigger((prev) => prev + 1);

        } catch (error) {
            alert(error.message);
        }
    };



const fetchVehicles = async (search, pageNumber = 1) => {
    try {
        setLoading(true);
        setError("");

        const response = await fetch(
            `http://localhost:5000/api/vehicles?q=${encodeURIComponent(search)}&page=${pageNumber}&limit=30`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch vehicles");
        }

        const result = await response.json();

        if (pageNumber === 1) {
            setVehicles(result.data);
        } else {
            setVehicles((prev) => {
                const existingIds = new Set(
                    prev.map((vehicle) => vehicle.id)
                );

                const newVehicles = result.data.filter(
                    (vehicle) => !existingIds.has(vehicle.id)
                );

                return [...prev, ...newVehicles];
            });
        }

        setPage(result.pagination.page);
        setHasMore(result.pagination.hasMore);

    } catch (error) {
        console.error("Fetch vehicles error:", error);
        setError("Unable to load vehicles.");
    } finally {
        setLoading(false);
    }
};


const handleLoadMore = async () => {
    if (!hasMore || loadMoreLock.current) {
        return;
    }

    loadMoreLock.current = true;
    setLoadingMore(true);

    try {
        await fetchVehicles(searchTerm, page + 1);
    } finally {
        loadMoreLock.current = false;
        setLoadingMore(false);
    }
};


    
useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `http://localhost:5000/api/vehicles?q=${encodeURIComponent(searchTerm)}&page=1&limit=30`,
                {
                    signal: controller.signal
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch vehicles");
            }

            const result = await response.json();

            setVehicles(result.data);
            setPage(1);
            setHasMore(result.pagination.hasMore);

        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Fetch vehicles error:", error);
                setError("Unable to load vehicles.");
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }, 400);

    return () => {
        clearTimeout(timer);
        controller.abort();
    };

}, [refreshKey, refreshTrigger, searchTerm]);


    return (
        <div>
            <h2>Vehicle Records</h2>

            <input
                type="text"
                placeholder="Search by vehicle number, type or driver..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            {loading ? (
                <p>Loading vehicles...</p>
            ) : error ? (
                <p>{error}</p>
            ) : vehicles.length === 0 ? (
                <p>No matching vehicles found.</p>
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
                                    <button
    onClick={() => {
        console.log("Selected vehicle:", vehicle);
        onView(vehicle);
    }}
>
    View
</button>
                                    <button
                                        onClick={() => onEdit(vehicle)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleDelete(vehicle.id)
                                        }
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                            
                        ))}
                        
                    </tbody>
                </table>
            )}
            {hasMore && (
    <button
        onClick={handleLoadMore}
        disabled={loadingMore}
    >
        {loadingMore ? "Loading..." : "Load More"}
    </button>
)}
        </div>
    );
}

export default VehicleList;
