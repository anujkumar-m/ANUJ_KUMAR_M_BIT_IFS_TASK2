
import { useEffect, useState } from "react";
import SearchableDropdown from "./SearchableDropdown";

function VehicleForm({ onVehicleAdded, editingVehicle, onCancelEdit }) {
    const [vehicleNumber, setVehicleNumber] = useState("");
    const [vehicleType, setVehicleType] = useState("");
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [status, setStatus] = useState("Active");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setErrors({});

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
        } else {
            resetForm();
        }
    }, [editingVehicle]);

    const resetForm = () => {
        setVehicleNumber("");
        setVehicleType("");
        setSelectedDriver(null);
        setStatus("Active");
        setNotes("");
        setErrors({});
    };

    const validateForm = () => {
        const newErrors = {};

        const formattedNumber = vehicleNumber.trim().toUpperCase();

        if (!formattedNumber) {
            newErrors.vehicleNumber = "Vehicle number is required.";
        } else {
            const vehicleNumberPattern =
                /^[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,3}[\s-]?\d{1,4}$/;

            if (!vehicleNumberPattern.test(formattedNumber)) {
                newErrors.vehicleNumber =
                    "Enter a valid vehicle number (Example: TN 38 AB 1234).";
            }
        }

        if (!vehicleType.trim()) {
            newErrors.vehicleType = "Please select a vehicle type.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const vehicleData = {
            vehicle_number: vehicleNumber.trim().toUpperCase(),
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
                if (response.status === 409) {
                    setErrors({
                        vehicleNumber: "This vehicle number already exists."
                    });
                    return;
                }

                throw new Error(result.message || "Something went wrong");
            }

            alert(
                isEditing
                    ? "Vehicle updated successfully!"
                    : "Vehicle added successfully!"
            );

            resetForm();
            onVehicleAdded();

        } catch (error) {
            alert(error.message);
        }
    };

    

return (
    <div className="modal-overlay" onClick={onCancelEdit}>
        <div
            className="vehicle-modal"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="modal-header">
                <div>
                    <h2>
                        {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
                    </h2>
                    <p className="modal-subtitle">
                        {editingVehicle
                            ? "Update the vehicle information."
                            : "Enter the details to register a new vehicle."}
                    </p>
                </div>

                <button
                    type="button"
                    className="modal-close-btn"
                    onClick={onCancelEdit}
                >
                    ×
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Vehicle Number *</label>
                    <input
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value)}
                        placeholder="Example: TN 38 AB 1234"
                    />
                    {errors.vehicleNumber && (
                        <p className="form-error">{errors.vehicleNumber}</p>
                    )}
                </div>

                <div className="form-group">
                    <label>Vehicle Type *</label>
                    <input
                        type="text"
                        list="vehicle-types"
                        value={vehicleType}
                        onChange={(e) => setVehicleType(e.target.value)}
                        placeholder="Search or select vehicle type"
                    />

                    <datalist id="vehicle-types">
                        <option value="Car" />
                        <option value="Bus" />
                        <option value="Truck" />
                        <option value="Van" />
                        <option value="Bike" />
                        <option value="Mini Bus" />
                        <option value="Lorry" />
                    </datalist>

                    {errors.vehicleType && (
                        <p className="form-error">{errors.vehicleType}</p>
                    )}
                </div>

                <div className="form-group">
                    <label>Assigned Driver</label>
                    <SearchableDropdown
                        selectedDriver={selectedDriver}
                        onSelect={setSelectedDriver}
                    />
                </div>

                <div className="form-group">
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

                <div className="form-group">
                    <label>Notes (Optional)</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter additional notes"
                        rows="3"
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        className="form-cancel-btn"
                        onClick={onCancelEdit}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="form-submit-btn">
                        {editingVehicle ? "Update Vehicle" : "Add Vehicle"}
                    </button>
                </div>
            </form>
        </div>
    </div>
);

}

export default VehicleForm;
