
import { useEffect, useRef, useState } from "react";

const vehicleTypes = [
    "Bus",
    "Car",
    "Lorry",
    "Mini Truck",
    "Pickup",
    "Tanker",
    "Truck",
    "Van"
];

function SearchableDropdown({
    type = "driver",
    onSelect,
    selectedValue: selectedValueProp
}) {
    const isDriver = type === "driver";

    const [searchTerm, setSearchTerm] = useState("");
    const [items, setItems] = useState([]);
    const [selectedValue, setSelectedValue] = useState(null);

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

    // Sync selected value from parent
    useEffect(() => {
        setSelectedValue(selectedValueProp || null);
    }, [selectedValueProp]);

    // Search vehicle types locally
    useEffect(() => {
        if (isDriver) return;

        const filteredTypes = vehicleTypes.filter((vehicle) =>
            vehicle.toLowerCase().includes(searchTerm.toLowerCase())
        );

        setItems(filteredTypes);
        setLoading(false);
        setError("");
        setHasMore(false);
        setHighlightedIndex(0);
    }, [searchTerm, isDriver]);

    // Search drivers through backend
    useEffect(() => {
        if (!isDriver) return;

        const controller = new AbortController();

        setLoading(true);
        setError("");
        setItems([]);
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

                if (controller.signal.aborted) return;

                setItems(result.data);
                setPage(1);
                setHasMore(result.pagination.hasMore);
                setHighlightedIndex(0);

            } catch (error) {
                if (error.name === "AbortError") return;

                setError("Unable to load drivers. Please try again.");
                setItems([]);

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
    }, [searchTerm, retryKey, isDriver]);

    // Select item
    const handleSelect = (item) => {
        const value = isDriver
            ? item
            : item;

        setSelectedValue(value);
        setSearchTerm("");
        setIsOpen(false);
        onSelect(value);
    };

    // Clear selection
    const handleClear = () => {
        setSelectedValue(null);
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

        if (items.length === 0 || loading) {
            if (e.key === "Escape") setIsOpen(false);
            return;
        }

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                Math.min(prev + 1, items.length - 1)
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

            if (items[highlightedIndex]) {
                handleSelect(items[highlightedIndex]);
            }
        }

        if (e.key === "Escape") {
            setIsOpen(false);
        }
    };

    // Load more drivers
    const loadMoreDrivers = async () => {
        if (
            !isDriver ||
            loadingMoreRef.current ||
            !hasMore ||
            loading
        ) return;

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

            if (controller.signal.aborted) return;

            setItems((prev) => {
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

    const displayValue = isDriver
        ? selectedValue?.driver_name
        : selectedValue;

    return (
        <div className="searchable-dropdown">
            <div className="searchable-input-wrapper">
                <input
                    type="text"
                    placeholder={
                        displayValue ||
                        (isDriver
                            ? "Search driver..."
                            : "Search vehicle type...")
                    }
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setSelectedValue(null);
                        setHighlightedIndex(0);
                        setIsOpen(true);
                        onSelect(null);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                />

                {selectedValue && (
                    <button
                        type="button"
                        onClick={handleClear}
                    >
                        Clear
                    </button>
                )}
            </div>

            {isOpen && (
                <div
                    className="searchable-options"
                    onScroll={(e) => {
                        const element = e.currentTarget;

                        const reachedBottom =
                            element.scrollTop + element.clientHeight >=
                            element.scrollHeight - 10;

                        if (reachedBottom) {
                            loadMoreDrivers();
                        }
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

                    {!loading && !error && items.length === 0 && (
                        <p>No results found</p>
                    )}

                    {!loading && !error &&
                        items.map((item, index) => {
                            const itemKey = isDriver ? item.id : item;
                            const itemLabel = isDriver
                                ? item.driver_name
                                : item;

                            return (
                                <div
                                    key={itemKey}
                                    className={
                                        highlightedIndex === index
                                            ? "searchable-option highlighted"
                                            : "searchable-option"
                                    }
                                    onClick={() => handleSelect(item)}
                                    onMouseEnter={() =>
                                        setHighlightedIndex(index)
                                    }
                                >
                                    {itemLabel}
                                </div>
                            );
                        })}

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
    );
}

export default SearchableDropdown;
