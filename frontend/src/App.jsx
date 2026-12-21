import { useState } from "react";
import VehicleForm from "./components/VehicleForm";
import VehicleList from "./components/VehicleList";
import VehicleDetails from "./components/VehicleDetails";

function App() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [viewingVehicle, setViewingVehicle] = useState(null);

    const handleVehicleAdded = () => {
        setRefreshKey((prev) => prev + 1);
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
    };
    const handleView = (vehicle) => {
        setViewingVehicle(vehicle);
    };

    const handleCancelEdit = () => {
        setEditingVehicle(null);
    };

    return (
        <div style={{ padding: "30px" }}>
            <h1>Fleet Management System</h1>

            <VehicleForm
                onVehicleAdded={handleVehicleAdded}
                editingVehicle={editingVehicle}
                onCancelEdit={handleCancelEdit}
            />

            <hr />

           <VehicleList
                refreshKey={refreshKey}
                onEdit={handleEdit}
                onView={handleView}
            />
            {viewingVehicle && (
    <VehicleDetails
        vehicle={viewingVehicle}
        onClose={() => setViewingVehicle(null)}
    />
)}
        </div>
    );
}

export default App;