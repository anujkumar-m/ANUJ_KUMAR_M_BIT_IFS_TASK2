
import { useState } from "react";
import VehicleForm from "./components/VehicleForm";
import VehicleList from "./components/VehicleList";

function App() {
    const [refreshKey, setRefreshKey] = useState(0);

    const handleVehicleAdded = () => {
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <div style={{ padding: "30px" }}>
            <h1>Fleet Management System</h1>

            <VehicleForm onVehicleAdded={handleVehicleAdded} />

            <hr />

            <VehicleList refreshKey={refreshKey} />
        </div>
    );
}

export default App;
