# Fleet Management System – Performance Testing Report

## 1. Project Overview

The Fleet Management System is a standalone web application developed using React, Node.js, Express, and MySQL.

The application supports vehicle record management, driver assignment, vehicle search, filtering, pagination, and reusable searchable dropdowns.

The performance testing focuses on:
- Database search performance.
- Server-side driver and vehicle searching.
- API response time.
- Pagination performance.
- Index utilization.
- Handling of empty search results.
- Frontend searchable dropdown behavior.

## 2. Test Environment

### Hardware and Software

| Component | Specification |
|---|---|
| Operating System | Microsoft Windows 11 Pro |
| Windows Version | 10.0.26300 |
| Build Number | 26300 |
| Processor | AMD Ryzen 3 3250U with Radeon Graphics |
| Installed RAM | 5.94 GB |
| Node.js | v22.18.0 |
| MySQL Server | 8.0.46 |
| MySQL Workbench | 8.0.46 |
| Browser | Google Chrome |
| Frontend Development Server | Vite |
| Backend Runtime | Node.js |

### Frontend Dependencies

| Package | Version |
|---|---|
| React | 19.3.1 |
| React DOM | 19.3.1 |
| Vite | 8.4.4 |
| @vitejs/plugin-react | 6.3.1 |
| @types/react | 19.3.4 |
| @types/react-dom | 19.3.0 |
| Oxlint | 1.98.0 |

### Backend Dependencies

| Package | Version |
|---|---|
| Express | 5.3.0 |
| MySQL2 | 3.27.0 |
| CORS | 2.8.6 |
| Dotenv | 18.0.10 |
| Nodemon | 3.1.14 |

## 3. Database Information

Database: `fleet_management`

### Exact Record Counts

| Table | Exact Number of Records |
|---|---:|
| drivers | 6,005 |
| vehicles | 6,008 |
| **Total** | **12,013** |

Exact counts were obtained using SQL `COUNT(*)`.

### Approximate Database Table Storage

| Table | Estimated Rows | Data Size | Index Size |
|---|---:|---:|---:|
| drivers | 6,045 | 0.50 MB | 0.61 MB |
| vehicles | 6,037 | 1.52 MB | 0.44 MB |
| **Total** | **12,082** | **2.02 MB** | **1.05 MB** |

Note: The estimated row counts from `information_schema.TABLES` are not exact for InnoDB. Exact row counts are reported separately above.

## 4. Database Index Information

The drivers table contains the following indexes:

| Index | Column | Type | Unique |
|---|---|---|---|
| PRIMARY | id | BTREE | Yes |
| phone | phone | BTREE | Yes |
| license_number | license_number | BTREE | Yes |
| driver_name | driver_name | BTREE | No |

The `driver_name` index supports prefix-based driver searching.

The vehicle table also uses its primary key and the foreign-key relationship between `vehicles.driver_id` and `drivers.id`.

## 5. Driver Search Performance

The driver search API uses server-side prefix searching with pagination.

Endpoint:

`GET /api/drivers/search?q=SEARCH_TERM&page=1&limit=30`

### API Response Measurements

| Search Term | Matching Records | HTTP Status | Response Size | Response Time |
|---|---:|---:|---:|---:|
| Arun | 278 | 200 | 2.3 kB | 33 ms |
| Kumar | 0 | 200 | 0.4 kB | 21 ms |
| ZZZZZZ | 0 | 200 | 0.4 kB | 17 ms |
| Ravi | 250 | 200 | 2.3 kB | 23 ms |

The Arun count was obtained from the earlier API response. Kumar and Ravi counts were verified using SQL.

### Driver SQL Execution Measurements

**Test 1: Arun prefix search**

```sql
EXPLAIN ANALYZE
SELECT id, driver_name, phone
FROM drivers
WHERE driver_name LIKE 'Arun%'
ORDER BY driver_name ASC, id ASC
LIMIT 30 OFFSET 0;
```

| Metric | Result |
|---|---:|
| Index used | driver_name |
| Actual execution start | 0.465 ms |
| Actual execution end | 0.868 ms |
| Rows returned | 30 |
| Loops | 1 |

**Test 2: Kumar prefix search**

```sql
EXPLAIN ANALYZE
SELECT id, driver_name, phone
FROM drivers
WHERE driver_name LIKE 'Kumar%'
ORDER BY driver_name ASC, id ASC
LIMIT 30 OFFSET 0;
```

| Metric | Result |
|---|---:|
| Index used | driver_name |
| Estimated cost | 0.71 |
| Actual execution time | 0.0605 ms |
| Rows returned | 0 |
| Loops | 1 |

**Test 3: Ravi prefix search**

```sql
EXPLAIN ANALYZE
SELECT id, driver_name, phone
FROM drivers
WHERE driver_name LIKE 'Ravi%'
ORDER BY driver_name ASC, id ASC
LIMIT 30 OFFSET 0;
```

| Metric | Result |
|---|---:|
| Index used | driver_name |
| Estimated cost | 113 |
| Actual execution start | 0.280 ms |
| Actual execution end | 0.412 ms |
| Rows returned | 30 |
| Loops | 1 |

All three tested SQL queries used an index range scan on `driver_name`.

## 6. Driver Pagination Performance

The API uses page-based pagination with a default page size of 30 records.

Tested endpoint:

`GET /api/drivers/search?q=Ravi&page=1&limit=30`

| Page | HTTP Status | Response Size | Response Time |
|---|---|---:|---:|
| Page 1 | 200 | 2.3 kB | 23 ms |
| Page 2 | 200 | 2.4 kB | 20 ms |

The Ravi search has 250 matching records.

The final page is page 9, with the expected `hasMore` value of `false`.

## 7. Vehicle API Performance

### Vehicle Listing

Endpoint:

`GET /api/vehicles?page=1&limit=30`

| Metric | Result |
|---|---:|
| HTTP Status | 200 |
| Response Size | 7.3 kB |
| Response Time | 109 ms |
| Requested Page Size | 30 |

### Vehicle Search

Endpoint:

`GET /api/vehicles?q=TN&page=1&limit=30`

| Metric | Result |
|---|---:|
| HTTP Status | 200 |
| Response Size | 7.3 kB |
| Response Time | 73 ms |

### Vehicle Search – No Matching Records

Endpoint:

`GET /api/vehicles?q=ZZZZZZ&page=1&limit=30`

| Metric | Result |
|---|---:|
| HTTP Status | 200 |
| Response Size | 0.4 kB |
| Response Time | 101 ms |
| Matching Records | 0 |

### Vehicle API Pagination

| Page | HTTP Status | Response Size | Response Time |
|---|---|---:|---:|
| Page 1 | 200 | 7.3 kB | 109 ms |
| Page 2 | 200 | 7.3 kB | 97 ms |

Both page requests completed successfully.

## 8. Vehicle SQL Performance

### Vehicle Search – TN Prefix

```sql
EXPLAIN ANALYZE
SELECT
    v.id,
    v.vehicle_number,
    v.vehicle_type,
    v.status,
    v.created_at,
    d.driver_name
FROM vehicles v
LEFT JOIN drivers d ON v.driver_id = d.id
WHERE v.vehicle_number LIKE 'TN%'
   OR v.vehicle_type LIKE 'TN%'
   OR d.driver_name LIKE 'TN%'
ORDER BY v.id DESC
LIMIT 30 OFFSET 0;
```

| Metric | Result |
|---|---:|
| Estimated cost | 1512 |
| Actual execution start | 0.143 ms |
| Actual execution end | 0.320 ms |
| Rows returned | 30 |
| Loops | 1 |

### Vehicle Search – No Matching Records

The same query was tested using the prefix `ZZZZZZ%`.

| Metric | Result |
|---|---:|
| Estimated cost | 1512 |
| Actual execution time | 42.5 ms |
| Rows returned | 0 |
| Loops | 1 |

The query required approximately 42.5 ms despite returning no matching rows.

## 9. Searchable Dropdown Implementation

The reusable searchable dropdown component supports both driver and vehicle-type selection.

### Implemented Features

| Feature | Implementation |
|---|---|
| Reusable component | Yes |
| Server-side driver search | Yes |
| Vehicle-type search | Local filtering |
| Debouncing | 500 ms |
| Initial page size | 30 records |
| Maximum page size | 50 records |
| Request cancellation | AbortController |
| Pagination | Page-based |
| Duplicate record prevention | Implemented |
| Keyboard navigation | Implemented |
| Clear selection | Implemented |
| Loading indicator | Implemented |
| Empty state | Implemented |
| Error and retry UI | Implemented |
| Preserve selected driver during editing | Implemented |

The driver dropdown requests only the required records from the backend instead of downloading the complete driver dataset.

## 10. Functional Testing Summary

| Test Case | Status |
|---|---|
| Vehicle creation | Reported successful |
| Vehicle listing | Verified |
| Vehicle details view | Implemented |
| Vehicle editing | Reported successful |
| Vehicle deletion | Implemented |
| Vehicle number validation | Implemented |
| Duplicate vehicle number handling | Implemented |
| Driver assignment | Reported successful |
| Driver selection during editing | Reported successful |
| Driver search | Verified |
| Vehicle search | Verified |
| Pagination | Verified for tested pages |
| Empty search results | Verified |
| Fast typing and request cancellation | Reported successful |
| Dropdown load-more behavior | Reported successful |
| Clear selection | Reported successful |
| API error and retry behavior | Implemented |

## 11. Performance Analysis

The following observations were made during testing:

1. Driver prefix searches used the `driver_name` BTREE index.
2. The tested driver search queries returned up to 30 records per page.
3. Driver API response times ranged from 17 ms to 33 ms in the recorded observations.
4. Vehicle API response times ranged from 73 ms to 109 ms in the recorded observations.
5. Empty vehicle searches returned HTTP 200 with an empty result set.
6. The tested vehicle no-match SQL query took approximately 42.5 ms.
7. Driver and vehicle pagination requests returned successful responses.
8. The searchable dropdown uses debouncing and request cancellation to reduce unnecessary requests during rapid typing.

The timings represent individual observations, not averages or statistically controlled benchmarks. Browser-observed API durations include application and network overhead and should not be compared directly with SQL execution times.

## 12. Conclusion

The Fleet Management System successfully supports vehicle and driver searching, pagination, and database-backed record management using a React frontend, Express backend, and MySQL database.

The driver search query uses the `driver_name` index for the tested prefix searches. The recorded API requests completed successfully with HTTP 200 responses.

The application was tested with 6,005 driver records and 6,008 vehicle records. The performance measurements demonstrate the application's search, pagination, and database operations under the tested local environment.

Overall, the system provides a functional standalone Fleet Management solution with reusable searchable dropdowns and server-side search capabilities.