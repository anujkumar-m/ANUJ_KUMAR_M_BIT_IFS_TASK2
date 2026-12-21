import { useEffect, useRef, useState } from "react";

function VehicleList({ refreshKey, onEdit, onView }) {
    const [vehicles, setVehicles] = useState([]);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const loadMoreLock = useRef(false);
    
    const [summary, setSummary] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        maintenance: 0
    });

    const [summaryLoading, setSummaryLoading] = useState(true);
    
    const fetchSummary = async () => {
    try {
        setSummaryLoading(true);

        const response = await fetch(
            "http://localhost:5000/api/vehicles/summary"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch summary");
        }

        const result = await response.json();

        setSummary(result.data);

    } catch (error) {
        console.error("Summary error:", error);
    } finally {
        setSummaryLoading(false);
    }
};

useEffect(() => {
    fetchSummary();
}, [refreshKey, refreshTrigger]);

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
            `http://localhost:5000/api/vehicles?q=${encodeURIComponent(search)}&status=${encodeURIComponent(statusFilter)}&page=${pageNumber}&limit=30`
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
                `http://localhost:5000/api/vehicles?q=${encodeURIComponent(searchTerm)}&status=${encodeURIComponent(statusFilter)}&page=1&limit=30`,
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

    

}, [refreshKey, refreshTrigger, searchTerm, statusFilter]);


    
return (
    <div className="vehicle-list">

        {/* Summary Cards */}
        <div className="summary-grid">
            {[
                { label: "Total Vehicles", value: summary.total },
                { label: "Active", value: summary.active },
                { label: "Inactive", value: summary.inactive },
                { label: "Under Maintenance", value: summary.maintenance }
            ].map((item) => (
                <div className="summary-card" key={item.label}>
                    <h3>{item.label}</h3>
                    <h2>
                        {summaryLoading ? "Loading..." : item.value}
                    </h2>
                </div>
            ))}
        </div>

        <h2>Vehicle Records</h2>

        {/* Search and Filter */}
        <div className="vehicle-toolbar">
            <input
                className="vehicle-search"
                type="text"
                placeholder="Search by vehicle number, type or driver..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
                className="vehicle-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
            >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Under Maintenance">Under Maintenance</option>
            </select>
        </div>

        {/* Vehicle Table */}
        {loading ? (
            <p>Loading vehicles...</p>
        ) : error ? (
            <p>{error}</p>
        ) : vehicles.length === 0 ? (
            <p>No matching vehicles found.</p>
        ) : (
            <div className="vehicle-table-wrapper">
                <table className="vehicle-table">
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

                                <td>
                                    <span className={`status-badge ${
                                        vehicle.status === "Active"
                                            ? "status-active"
                                            : vehicle.status === "Inactive"
                                            ? "status-inactive"
                                            : "status-maintenance"
                                    }`}>
                                        {vehicle.status}
                                    </span>
                                </td>

                                <td>
                                    {new Date(
                                        vehicle.created_at
                                    ).toLocaleDateString()}
                                </td>

                                <td className="action-cell">
                                    <button
                                        className="view-btn"
                                        onClick={() => onView(vehicle)}
                                    >
                                        View
                                    </button>

                                    <button
                                        className="edit-btn"
                                        onClick={() => onEdit(vehicle)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDelete(vehicle.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {/* Load More */}
        {hasMore && (
            <button
                className="load-more-btn"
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
