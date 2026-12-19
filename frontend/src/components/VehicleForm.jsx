
import { useEffect, useState } from "react";
import SearchableDropdown from "./SearchableDropdown";

function VehicleForm({ onVehicleAdded, editingVehicle, onCancelEdit }) {
    const [vehicleNumber, setVehicleNumber] = useState("");
    const [vehicleType, setVehicleType] = useState("");
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [status, setStatus] = useState("Active");
    const [notes, setNotes] = useState("");

    // Load existing vehicle details when editing
    useEffect(() => {
        console.log("Editing vehicle received:", editingVehicle);

        if (editingVehicle) {
            setVehicleNumber(editingVehicle.vehicle_number || "");
            setVehicleType(editingVehicle.vehicle_type || "");
            setStatus(editingVehicle.status || "Active");
            setNotes(editingVehicle.notes || "");

            setSelectedDriver(
                editingVehicle.driver_id
                    ? {
                        id: editingVehicle.driver_id,
                        driver_name: editingVehicle.driver_name
                    }
                    : null
            );
        }
    }, [editingVehicle]);

    // Add or update vehicle
    const handleSubmit = async (e) => {
        e.preventDefault();

        const vehicleData = {
            vehicle_number: vehicleNumber,
            vehicle_type: vehicleType,
            driver_id: selectedDriver ? selectedDriver.id : null,
            status,
            notes
        };

        const isEditing = Boolean(editingVehicle);

        const url = isEditing
            ? `http://localhost:5000/api/vehicles/${editingVehicle.id}`
            : "http://localhost:5000/api/vehicles";

        try {
            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(vehicleData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Something went wrong");
            }

            alert(
                isEditing
                    ? "Vehicle updated successfully!"
                    : "Vehicle added successfully!"
            );

            setVehicleNumber("");
            setVehicleType("");
            setSelectedDriver(null);
            setStatus("Active");
            setNotes("");

            onVehicleAdded();

            if (isEditing) {
                onCancelEdit();
            }

        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>
            <h2>
                {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
            </h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Vehicle Number</label>
                    <input
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Vehicle Type</label>
                    <select
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        required
                    >
                        <option value="">Select Vehicle Type</option>
                        <option value="Truck">Truck</option>
                        <option value="Van">Van</option>
                        <option value="Bus">Bus</option>
                        <option value="Car">Car</option>
                        <option value="Mini Truck">Mini Truck</option>
                        <option value="Tanker">Tanker</option>
                        <option value="Pickup">Pickup</option>
                        <option value="Lorry">Lorry</option>
                    </select>
                </div>

                <div>
                    <SearchableDropdown
                        selectedDriver={selectedDriver}
                        onSelect={setSelectedDriver}
                    />
                </div>

                <div>
                    <label>Status</label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Under Maintenance">
                            Under Maintenance
                        </option>
                    </select>
                </div>

                <div>
                    <label>Notes</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                <button type="submit">
                    {editingVehicle ? "Update Vehicle" : "Add Vehicle"}
                </button>

                {editingVehicle && (
                    <button type="button" onClick={onCancelEdit}>
                        Cancel
                    </button>
                )}
            </form>
        </div>
    );
}

export default VehicleForm;
