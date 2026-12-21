
import { useEffect, useState } from "react";
import SearchableDropdown from "./SearchableDropdown";

function VehicleForm({ onVehicleAdded, editingVehicle, onCancelEdit }) {
    const [vehicleNumber, setVehicleNumber] = useState("");
    const [vehicleType, setVehicleType] = useState("");
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [status, setStatus] = useState("Active");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState({});

    // Populate form when editing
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

    // Reset form fields
    const resetForm = () => {
        setVehicleNumber("");
        setVehicleType("");
        setSelectedDriver(null);
        setStatus("Active");
        setNotes("");
        setErrors({});
    };

    // Validate form fields
    const validateForm = () => {
        const newErrors = {};

        const formattedNumber = vehicleNumber.trim().toUpperCase();

        // Vehicle Number validation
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

        // Vehicle Type validation
        if (!vehicleType) {
            newErrors.vehicleType = "Please select a vehicle type.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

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
                        vehicleNumber:
                            "This vehicle number already exists."
                    });
                    return;
                }

                throw new Error(
                    result.message || "Something went wrong"
                );
            }

            alert(
                isEditing
                    ? "Vehicle updated successfully!"
                    : "Vehicle added successfully!"
            );

            resetForm();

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

                {/* Vehicle Number */}
                <div>
                    <label>Vehicle Number</label>

                    <input
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) => {
                            setVehicleNumber(e.target.value);

                            setErrors((prev) => ({
                                ...prev,
                                vehicleNumber: ""
                            }));
                        }}
                        placeholder="Example: TN 38 AB 1234"
                    />

                    {errors.vehicleNumber && (
                        <p style={{ color: "red" }}>
                            {errors.vehicleNumber}
                        </p>
                    )}
                </div>

                {/* Vehicle Type */}
                <div>
                    <label>Vehicle Type</label>

                    <select
                        value={vehicleType}
                        onChange={(e) => {
                            setVehicleType(e.target.value);

                            setErrors((prev) => ({
                                ...prev,
                                vehicleType: ""
                            }));
                        }}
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

                    {errors.vehicleType && (
                        <p style={{ color: "red" }}>
                            {errors.vehicleType}
                        </p>
                    )}
                </div>

                {/* Assigned Driver */}
                <div>
                    <SearchableDropdown
                        selectedDriver={selectedDriver}
                        onSelect={(driver) => {
                            setSelectedDriver(driver);

                            setErrors((prev) => ({
                                ...prev,
                                driver: ""
                            }));
                        }}
                    />
                </div>

                {/* Status */}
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

                {/* Notes */}
                <div>
                    <label>Notes</label>

                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter additional notes"
                    />
                </div>

                {/* Submit */}
                <button type="submit">
                    {editingVehicle ? "Update Vehicle" : "Add Vehicle"}
                </button>

                {/* Cancel */}
                {editingVehicle && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                    >
                        Cancel
                    </button>
                )}

            </form>
        </div>
    );
}

export default VehicleForm;
