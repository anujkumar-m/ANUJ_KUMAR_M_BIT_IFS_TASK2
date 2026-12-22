# Database Design

Database name: `fleet_management`

The database contains two tables: `drivers` and `vehicles`.

## 1. Drivers table

```sql
CREATE TABLE drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    driver_name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL UNIQUE,
    license_number VARCHAR(30) NOT NULL UNIQUE,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Purpose |
|---|---|---|
| `id` | INT, primary key | Unique driver identifier |
| `driver_name` | VARCHAR(100) | Driver's name; required |
| `phone` | VARCHAR(15), unique | Phone value stored as text |
| `license_number` | VARCHAR(30), unique | Unique license identifier |
| `status` | ENUM | Active or Inactive |
| `created_at` | TIMESTAMP | Record creation time |

The `phone` field is text because phone values are identifiers, may contain leading zeroes or a country prefix, and are not used for arithmetic.

## 2. Vehicles table

```sql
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
```

| Column | Type | Purpose |
|---|---|---|
| `id` | INT, primary key | Unique vehicle identifier |
| `vehicle_number` | VARCHAR(20), unique | Registration number |
| `vehicle_type` | VARCHAR(50) | Type of vehicle |
| `driver_id` | INT, nullable foreign key | Assigned driver |
| `status` | ENUM | Active, Inactive or Under Maintenance |
| `notes` | TEXT, nullable | Optional notes |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Automatically updated timestamp |

## 3. Relationship

One driver can be associated with multiple vehicle records because `vehicles.driver_id` references `drivers.id`. A vehicle can have no assigned driver because `driver_id` is nullable.

```text
drivers
-------
id (PK)
   |
   | 1
   |
   |------< vehicles.driver_id (FK)
               |
               | many
             vehicles
```

The foreign key prevents a vehicle from referencing a driver ID that does not exist. The API also checks driver existence before insert/update.

## 4. Indexes

Indexes explicitly defined in the supplied DDL:

- Primary key on `drivers.id`.
- Unique index on `drivers.phone`.
- Unique index on `drivers.license_number`.
- Primary key on `vehicles.id`.
- Unique index on `vehicles.vehicle_number`.
- Foreign-key index support for `vehicles.driver_id` is managed by MySQL/InnoDB when required.

The supplied DDL does not explicitly show a named index on `drivers.driver_name`. Because driver search filters by `driver_name LIKE 'prefix%'`, inspect the actual database and consider a B-tree index on `driver_name` if one is not already present.

Example:

```sql
CREATE INDEX idx_driver_name ON drivers(driver_name);
```

Do not run this if an equivalent index already exists. Check first:

```sql
SHOW INDEX FROM drivers;
SHOW INDEX FROM vehicles;
```

## 5. Search query and optimization notes

Driver search:

```sql
SELECT id, driver_name, phone
FROM drivers
WHERE driver_name LIKE ?
ORDER BY driver_name ASC, id ASC
LIMIT ? OFFSET ?;
```

The parameter value is formed as `searchTerm%`. A prefix pattern can use a suitable B-tree index, unlike a leading-wildcard pattern such as `%term%`, which generally cannot use a normal B-tree index for the search prefix.

The controller also runs a `COUNT(*)` query to calculate `total` and `hasMore`.

Vehicle listing joins vehicles to drivers using `vehicles.driver_id = drivers.id`, supports prefix search and optional status filtering, and uses `LIMIT`/`OFFSET`.

## 6. EXPLAIN checks

Run these against the actual database and save the output with the performance report:

```sql
EXPLAIN
SELECT id, driver_name, phone
FROM drivers
WHERE driver_name LIKE 'Arun%'
ORDER BY driver_name ASC, id ASC
LIMIT 30 OFFSET 0;
```

```sql
EXPLAIN
SELECT
    v.id,
    v.vehicle_number,
    v.vehicle_type,
    v.driver_id,
    d.driver_name,
    v.status,
    v.notes,
    v.created_at
FROM vehicles v
LEFT JOIN drivers d ON v.driver_id = d.id
WHERE (
    v.vehicle_number LIKE 'TN%'
    OR v.vehicle_type LIKE 'TN%'
    OR d.driver_name LIKE 'TN%'
)
ORDER BY v.id DESC
LIMIT 30 OFFSET 0;
```

Record the selected key, access type, estimated rows and any filesort/temporary-table information. Do not claim an index is being used without checking the actual plan.
