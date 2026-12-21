
function VehicleDetails({ vehicle, onClose }) {
    if (!vehicle) return null;

    const details = [
        { label: "Vehicle ID", value: vehicle.id },
        { label: "Vehicle Number", value: vehicle.vehicle_number },
        { label: "Vehicle Type", value: vehicle.vehicle_type },
        {
            label: "Assigned Driver",
            value: vehicle.driver_name || "Not Assigned"
        },
        { label: "Status", value: vehicle.status },
        {
            label: "Notes",
            value: vehicle.notes || "No notes available"
        },
        {
            label: "Created Date",
            value: vehicle.created_at
                ? new Date(vehicle.created_at).toLocaleDateString()
                : "Not available"
        }
    ];

    const statusClass =
        vehicle.status === "Active"
            ? "status-active"
            : vehicle.status === "Inactive"
                ? "status-inactive"
                : "status-maintenance";

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="details-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="details-header">
                    <div>
                        <h2>Vehicle Details</h2>
                        <p>Complete vehicle information</p>
                    </div>

                    <button
                        className="modal-close-btn"
                        onClick={onClose}
                        type="button"
                    >
                        ×
                    </button>
                </div>

                <div className="details-content">
                    {details.map((item) => (
                        <div className="details-row" key={item.label}>
                            <span className="details-label">
                                {item.label}
                            </span>

                            <span className="details-value">
                                {item.label === "Status" ? (
                                    <span className={`status-badge ${statusClass}`}>
                                        {item.value}
                                    </span>
                                ) : (
                                    item.value
                                )}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="details-footer">
                    <button
                        className="details-close-btn"
                        onClick={onClose}
                        type="button"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default VehicleDetails;
