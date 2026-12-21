
function VehicleDetails({ vehicle, onClose }) {
    if (!vehicle) return null;

    return (
        <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: "white",
                color: "#222",
                padding: "25px",
                borderRadius: "10px",
                width: "400px",
                maxWidth: "90%",
                boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
            }}>
                <h2>Vehicle Details</h2>

                <p><strong>Vehicle ID:</strong> {vehicle.id}</p>
                <p><strong>Vehicle Number:</strong> {vehicle.vehicle_number}</p>
                <p><strong>Vehicle Type:</strong> {vehicle.vehicle_type}</p>
                <p><strong>Assigned Driver:</strong> {vehicle.driver_name || "Not Assigned"}</p>
                <p><strong>Status:</strong> {vehicle.status}</p>
                <p><strong>Notes:</strong> {vehicle.notes || "No notes available"}</p>
                <p>
                    <strong>Created Date:</strong>{" "}
                    {vehicle.created_at
                        ? new Date(vehicle.created_at).toLocaleDateString()
                        : "Not available"}
                </p>

                <button onClick={onClose}>
                    Close
                </button>
            </div>
        </div>
    );
}

export default VehicleDetails;
