
import { useState } from "react";
import SearchableDropdown from "./SearchableDropdown";

function VehicleForm({ onVehicleAdded }) {
    const [vehicleNumber, setVehicleNumber] = useState("");
    const [vehicleType, setVehicleType] = useState("");
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [status, setStatus] = useState("Active");
    const [notes, setNotes] = useState("");

    
const handleSubmit = async (e) => {
    e.preventDefault();

    const vehicleData = {
        vehicle_number: vehicleNumber,
        vehicle_type: vehicleType,
        driver_id: selectedDriver?.id || null,
        status: status,
        notes: notes
    };

    try {
        const response = await fetch(
            "http://localhost:5000/api/vehicles",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(vehicleData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to save vehicle");
        }

        alert("Vehicle added successfully!");
        onVehicleAdded();

        console.log("Saved vehicle:", result);

        setVehicleNumber("");
        setVehicleType("");
        setSelectedDriver(null);
        setStatus("Active");
        setNotes("");

    } catch (error) {
        console.error("Save vehicle error:", error);
        alert(error.message);
    }
};


    return (
        <div>
            <h2>Add New Vehicle</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Vehicle Number</label>
                    <input
                        type="text"
                        value={vehicleNumber}
                        onChange={(e) =>
                            setVehicleNumber(e.target.value)
                        }
                        required
                    />
                </div>

                <div>
                    <label>Vehicle Type</label>
                    <select
                        value={vehicleType}
                        onChange={(e) =>
                            setVehicleType(e.target.value)
                        }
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
                        onSelect={setSelectedDriver}
                    />
                </div>

                <div>
                    <label>Status</label>
                    <select
                        value={status}
                        onChange={(e) =>
                            setStatus(e.target.value)
                        }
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
                        onChange={(e) =>
                            setNotes(e.target.value)
                        }
                    />
                </div>

                <button type="submit">Save Vehicle</button>
            </form>
        </div>
    );
}

export default VehicleForm;
