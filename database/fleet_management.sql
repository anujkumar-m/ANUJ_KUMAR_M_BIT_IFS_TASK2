CREATE TABLE drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    driver_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    license_number VARCHAR(30) NOT NULL UNIQUE,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_number VARCHAR(20) NOT NULL UNIQUE,
    vehicle_type VARCHAR(50) NOT NULL,
    driver_id INT,
    status ENUM('Active', 'Inactive', 'Under Maintenance')
        DEFAULT 'Active',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (driver_id) REFERENCES drivers(id)
);

--Sample Data

INSERT INTO drivers
(driver_name, phone, license_number, status)
VALUES
('Arun Kumar', '9876543210', 'TN0123456789', 'Active'),
('Bala Kumar', '9876543211', 'TN0123456790', 'Active'),
('Charan Raj', '9876543212', 'TN0123456791', 'Inactive'),
('Dinesh Kumar', '9876543213', 'TN0123456792', 'Active'),
('Elango Raj', '9876543214', 'TN0123456793', 'Active');

INSERT INTO vehicles
(vehicle_number, vehicle_type, driver_id, status, notes)
VALUES
('TN 36 AB 1234', 'Truck', 1, 'Active', 'Heavy goods vehicle'),
('TN 36 CD 5678', 'Van', 2, 'Active', 'Delivery van'),
('TN 36 EF 9012', 'Bus', 3, 'Under Maintenance', 'College transport'),
('TN 36 GH 3456', 'Car', 4, 'Active', 'Office vehicle'),
('TN 36 IJ 7890', 'Truck', 1, 'Active', 'Transport vehicle');