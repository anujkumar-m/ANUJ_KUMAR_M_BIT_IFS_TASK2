# Fleet Management System

A standalone Fleet Management application built to manage vehicle records and search assigned drivers through a reusable searchable dropdown.

## Features

- Create, view, update and delete vehicle records.
- Search and filter the vehicle list by vehicle number, vehicle type, driver name and status.
- Display vehicle summary counts.
- Reusable searchable dropdowns for Vehicle Type and Assigned Driver.
- Driver search is performed by the backend; the frontend requests a limited page instead of downloading the full driver table.
- Vehicle form validation, duplicate vehicle-number handling and optional driver assignment.
- MySQL database with a foreign-key relationship between vehicles and drivers.

## Technology stack

- Frontend: React (Vite)
- Backend: Node.js and Express
- Database: MySQL
- Database driver: `mysql2/promise`

## Project structure

The exact frontend component structure may vary. The backend files shared for this documentation follow this structure:

```text
project/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── driverController.js
│   │   └── vehicleController.js
│   ├── routes/
│   │   ├── driverRoutes.js
│   │   └── vehicleRoutes.js
│   ├── server.js
│   └── .env
├── frontend/
│   └── ...
└── docs/
    ├── API_DOCUMENTATION.md
    ├── DATABASE_DESIGN.md
    └── PERFORMANCE_REPORT.md
```

## Prerequisites

- Node.js and npm
- MySQL Server
- Git

## Database setup

1. Start MySQL Server.
2. Create the database:

```sql
CREATE DATABASE fleet_management;
USE fleet_management;
```

3. Create the `drivers` and `vehicles` tables using the SQL in [Database Design](docs/DATABASE_DESIGN.md).
4. Insert local sample driver records before testing driver search and vehicle assignment.

## Backend setup

Open a terminal in the `backend` directory:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference and enter the local MySQL credentials.

Start the backend using the script defined in `backend/package.json`. If no start script is configured, run:

```bash
node server.js
```

The default port in the supplied server code is `5000`.

Check the root endpoint:

```text
GET http://localhost:5000/
```

Check database connectivity:

```text
GET http://localhost:5000/test-db
```

## Frontend setup

Open a separate terminal in the `frontend` directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal. The current frontend code calls the backend at `http://localhost:5000`.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/vehicles` | List, search and filter vehicles |
| GET | `/api/vehicles/summary` | Vehicle status summary |
| GET | `/api/vehicles/:id` | Get one vehicle |
| POST | `/api/vehicles` | Create a vehicle |
| PUT | `/api/vehicles/:id` | Update a vehicle |
| DELETE | `/api/vehicles/:id` | Delete a vehicle |
| GET | `/api/drivers/search` | Search drivers with pagination |

See [API Documentation](docs/API_DOCUMENTATION.md) for query parameters and request examples.

## Important implementation note

The frontend vehicle-type options and backend validation list must match. In the code shared for this documentation, the frontend options were `Bike`, `Bus`, `Car`, `Lorry`, `Mini Bus`, `Truck`, and `Van`, while the backend accepts `Truck`, `Van`, `Bus`, `Car`, `Mini Truck`, `Tanker`, `Pickup`, and `Lorry`. As a result, `Bike` and `Mini Bus` may be rejected by the API, while `Mini Truck`, `Tanker`, and `Pickup` cannot be selected from the shown frontend dropdown. Align these lists before final submission.

## Testing and performance

Functional test cases and performance measurements should be recorded in [Performance Report](docs/PERFORMANCE_REPORT.md). Do not enter estimated timings as measured results. Run tests against the actual local database and record the environment, dataset size, query duration and full API response duration.

## Security and configuration notes

- Keep `.env` out of version control.
- Use parameterized SQL queries for user-supplied values.
- The supplied API currently has no authentication middleware; it is a local standalone assignment implementation.
- Configure CORS more narrowly if the application is deployed beyond local development.
