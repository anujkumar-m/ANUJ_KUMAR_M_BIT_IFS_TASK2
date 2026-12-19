
import { useEffect, useRef, useState } from "react";

function SearchableDropdown({ onSelect, selectedDriver: selectedDriverProp }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [drivers, setDrivers] = useState([]);
    const [selectedDriver, setSelectedDriver] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [loadMoreError, setLoadMoreError] = useState("");

    const [retryKey, setRetryKey] = useState(0);

    const loadingMoreRef = useRef(false);
    const loadMoreControllerRef = useRef(null);

    // Sync selected driver from parent component
    useEffect(() => {
        setSelectedDriver(selectedDriverProp || null);
    }, [selectedDriverProp]);

    // Search drivers
    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setDrivers([]);
        setPage(1);
        setHasMore(false);
        setLoadingMore(false);
        setLoadMoreError("");

        loadMoreControllerRef.current?.abort();
        loadMoreControllerRef.current = null;
        loadingMoreRef.current = false;

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/drivers/search?q=${encodeURIComponent(searchTerm)}&page=1&limit=30`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch drivers");
                }

                const result = await response.json();

                setDrivers(result.data);
                setPage(1);
                setHasMore(result.pagination.hasMore);
                setHighlightedIndex(0);

            } catch (error) {
                if (error.name === "AbortError") return;

                setError("Unable to load drivers. Please try again.");
                setDrivers([]);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 500);

        return () => {
            clearTimeout(timer);
            controller.abort();

            loadMoreControllerRef.current?.abort();
            loadMoreControllerRef.current = null;
            loadingMoreRef.current = false;
        };

    }, [searchTerm, retryKey]);

    // Select driver
    const handleSelect = (driver) => {
        setSelectedDriver(driver);
        setSearchTerm("");
        setIsOpen(false);
        onSelect(driver);
    };

    // Clear selected driver
    const handleClear = () => {
        setSelectedDriver(null);
        setSearchTerm("");
        setIsOpen(false);
        onSelect(null);
    };

    // Keyboard navigation
    const handleKeyDown = (e) => {
        if (!isOpen) {
            if (e.key === "ArrowDown") {
                setIsOpen(true);
            }
            return;
        }

        if (drivers.length === 0 || loading) {
            if (e.key === "Escape") setIsOpen(false);
            return;
        }

        if (e.key === "ArrowDown") {
            e.preventDefault();

            setHighlightedIndex((prev) =>
                Math.min(prev + 1, drivers.length - 1)
            );
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();

            setHighlightedIndex((prev) =>
                Math.max(prev - 1, 0)
            );
        }

        if (e.key === "Enter") {
            e.preventDefault();

            if (drivers[highlightedIndex]) {
                handleSelect(drivers[highlightedIndex]);
            }
        }

        if (e.key === "Escape") {
            setIsOpen(false);
        }
    };

    // Load more drivers
    const loadMoreDrivers = async () => {
        if (loadingMoreRef.current || !hasMore || loading) return;

        loadingMoreRef.current = true;

        const controller = new AbortController();
        loadMoreControllerRef.current = controller;

        try {
            setLoadingMore(true);
            setLoadMoreError("");

            const nextPage = page + 1;

            const response = await fetch(
                `http://localhost:5000/api/drivers/search?q=${encodeURIComponent(searchTerm)}&page=${nextPage}&limit=30`,
                { signal: controller.signal }
            );

            if (!response.ok) {
                throw new Error("Failed to load more drivers");
            }

            const result = await response.json();

            setDrivers((prev) => {
                const existingIds = new Set(
                    prev.map((driver) => driver.id)
                );

                const newDrivers = result.data.filter(
                    (driver) => !existingIds.has(driver.id)
                );

                return [...prev, ...newDrivers];
            });

            setPage(nextPage);
            setHasMore(result.pagination.hasMore);

        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Load more error:", error);
                setLoadMoreError("Unable to load more drivers.");
            }

        } finally {
            if (loadMoreControllerRef.current === controller) {
                loadingMoreRef.current = false;
                loadMoreControllerRef.current = null;
                setLoadingMore(false);
            }
        }
    };

    return (
        <div style={{ width: "300px" }}>
            <label>Assigned Driver</label>

            <div style={{ position: "relative" }}>
                <input
                    type="text"
                    placeholder={
                        selectedDriver
                            ? selectedDriver.driver_name
                            : "Search driver..."
                    }
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setSelectedDriver(null);
                        setHighlightedIndex(0);
                        setIsOpen(true);
                        onSelect(null);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                />

                {selectedDriver && (
                    <button
                        type="button"
                        onClick={handleClear}
                    >
                        Clear
                    </button>
                )}

                {isOpen && (
                    <div
                        onScroll={(e) => {
                            const element = e.currentTarget;

                            const reachedBottom =
                                element.scrollTop + element.clientHeight >=
                                element.scrollHeight - 10;

                            if (reachedBottom) {
                                loadMoreDrivers();
                            }
                        }}
                        style={{
                            border: "1px solid #ccc",
                            background: "white",
                            maxHeight: "200px",
                            overflowY: "auto",
                            padding: "8px"
                        }}
                    >
                        {loading && <p>Searching...</p>}

                        {!loading && error && (
                            <p>
                                {error}
                                <button
                                    type="button"
                                    onClick={() =>
                                        setRetryKey((prev) => prev + 1)
                                    }
                                >
                                    Retry
                                </button>
                            </p>
                        )}

                        {!loading && !error && drivers.length === 0 && (
                            <p>No drivers found</p>
                        )}

                        {!loading && !error &&
                            drivers.map((driver, index) => (
                                <div
                                    key={driver.id}
                                    onClick={() => handleSelect(driver)}
                                    onMouseEnter={() =>
                                        setHighlightedIndex(index)
                                    }
                                    style={{
                                        padding: "8px",
                                        cursor: "pointer",
                                        background:
                                            highlightedIndex === index
                                                ? "#e5e7eb"
                                                : "white"
                                    }}
                                >
                                    {driver.driver_name}
                                </div>
                            ))}

                        {loadingMore && (
                            <p>Loading more drivers...</p>
                        )}

                        {loadMoreError && (
                            <p>
                                {loadMoreError}
                                <button
                                    type="button"
                                    onClick={loadMoreDrivers}
                                >
                                    Retry
                                </button>
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SearchableDropdown;
