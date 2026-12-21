import "./App.css";
import { useState } from "react";
import VehicleForm from "./components/VehicleForm";
import VehicleList from "./components/VehicleList";
import VehicleDetails from "./components/VehicleDetails";

function App() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [viewingVehicle, setViewingVehicle] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const handleVehicleAdded = () => {
        setRefreshKey((prev) => prev + 1);
        setShowForm(false);
        setEditingVehicle(null);
    };

    const handleAddVehicle = () => {
        setEditingVehicle(null);
        setShowForm(true);
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setShowForm(true);
    };

    const handleView = (vehicle) => {
        setViewingVehicle(vehicle);
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingVehicle(null);
    };

    return (
        <div className="app-container">
            <header className="app-header">
                <div>
                    <h1>Fleet Management System</h1>
                    <p>Manage your fleet vehicles and driver assignments</p>
                </div>

                <button
                    className="add-vehicle-btn"
                    onClick={handleAddVehicle}
                >
                    + Add Vehicle
                </button>
            </header>

            <VehicleList
                refreshKey={refreshKey}
                onEdit={handleEdit}
                onView={handleView}
            />

            {showForm && (
                <VehicleForm
                    onVehicleAdded={handleVehicleAdded}
                    editingVehicle={editingVehicle}
                    onCancelEdit={handleCancelForm}
                />
            )}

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
