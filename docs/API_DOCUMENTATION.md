# API Documentation

Base URL: `http://localhost:5000`

All request bodies are JSON. Successful and error responses generally include a `success` boolean and a `message`. Some endpoints also return `data`, `vehicleId` or `pagination`.

## 1. Health endpoints

### GET `/`

Returns a backend status message.

### GET `/test-db`

Runs `SELECT 1` to check database connectivity.

## 2. Vehicle APIs

### GET `/api/vehicles`

Lists vehicles with optional prefix search, status filtering and page-based pagination.

Query parameters:

| Parameter | Description | Default |
|---|---|---|
| `q` | Prefix search across vehicle number, vehicle type and driver name | Empty |
| `status` | `Active`, `Inactive` or `Under Maintenance` | No filter |
| `page` | Page number, minimum 1 | `1` |
| `limit` | Page size, clamped to 1–50 | `30` |

Example:

```http
GET /api/vehicles?q=TN&status=Active&page=1&limit=30
```

The response contains `pagination.page`, `pagination.limit`, `pagination.total`, `pagination.hasMore` and a `data` array. Each vehicle record includes vehicle details and the assigned driver's name when available.

### GET `/api/vehicles/summary`

Returns total, active, inactive and under-maintenance vehicle counts.

### GET `/api/vehicles/:id`

Returns one vehicle and its assigned driver's name. Invalid IDs return `400`; a missing vehicle returns `404`.

### POST `/api/vehicles`

Creates a vehicle.

Example request:

```json
{
  "vehicle_number": "TN 38 AB 1234",
  "vehicle_type": "Bus",
  "driver_id": 12,
  "status": "Active",
  "notes": "Morning route vehicle"
}
```

`driver_id` may be `null` or omitted. `status` defaults to `Active` when omitted. The vehicle number is trimmed and converted to uppercase. The backend validates its format and checks that a supplied driver exists.

Responses:
- `201`: vehicle created; response includes `vehicleId`.
- `400`: invalid or missing input, invalid driver ID or missing driver.
- `409`: duplicate vehicle number.
- `500`: unexpected server/database error.

### PUT `/api/vehicles/:id`

Updates a vehicle. The supplied form sends the full vehicle object.

Example request:

```json
{
  "vehicle_number": "TN 38 AB 1234",
  "vehicle_type": "Bus",
  "driver_id": null,
  "status": "Under Maintenance",
  "notes": "Scheduled service"
}
```

Responses:
- `200`: updated successfully.
- `400`: invalid ID or input, invalid driver reference.
- `404`: vehicle not found.
- `409`: duplicate vehicle number.
- `500`: unexpected server/database error.

### DELETE `/api/vehicles/:id`

Deletes the vehicle record with the given ID.

Responses:
- `200`: deleted successfully.
- `400`: invalid ID.
- `404`: vehicle not found.
- `500`: unexpected server/database error.

## 3. Driver searchable-dropdown API

### GET `/api/drivers/search`

Searches drivers on the server and returns a limited page.

Query parameters:

| Parameter | Description | Default |
|---|---|---|
| `q` | Driver-name prefix search | Empty |
| `page` | Page number, minimum 1 | `1` |
| `limit` | Page size, clamped to 1–50 | `30` |

Example:

```http
GET /api/drivers/search?q=Arun&page=1&limit=30
```

The SQL uses `driver_name LIKE 'searchTerm%'`, orders by `driver_name` and `id`, and applies `LIMIT` and `OFFSET`. The response includes `pagination.page`, `limit`, `total`, `hasMore` and a `data` array containing `id`, `driver_name` and `phone`.

Example response shape:

```json
{
  "success": true,
  "message": "Drivers retrieved successfully",
  "pagination": {
    "page": 1,
    "limit": 30,
    "total": 42,
    "hasMore": true
  },
  "data": [
    {
      "id": 12,
      "driver_name": "Arun Kumar",
      "phone": "9000000012"
    }
  ]
}
```

The values above are illustrative only, not a captured response from the running application.

## 4. Validation and error handling

- Vehicle number and vehicle type are required.
- Vehicle number is normalized to uppercase and checked against the configured registration-number pattern.
- Vehicle type must be in the backend's allowed-type list.
- Status must be `Active`, `Inactive` or `Under Maintenance`.
- A supplied driver ID must be a positive integer and must exist in `drivers`.
- Notes must be a string or `null`.
- Duplicate vehicle numbers are returned as HTTP `409`.

## 5. Implementation limitations to review

- Driver and vehicle list pagination use `LIMIT`/`OFFSET`; cursor/keyset pagination is not implemented in the supplied controller code.
- Driver search has a separate count query for every request.
- No authentication or authorization middleware is mounted in the supplied `server.js`.
- Align frontend and backend vehicle-type option lists.
- For `PUT`, the current controller expects the form to send the vehicle number, vehicle type, driver ID and status. Treat it as a full update rather than a partial PATCH.
