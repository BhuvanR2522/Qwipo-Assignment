import React, { useState, useEffect } from 'react';

function SearchAndFilters({ filters, onFilterChange, onLimitChange, currentLimit }) {
  const [searchTerm, setSearchTerm] = useState(filters.search);
  const [sortBy, setSortBy] = useState(filters.sortBy);
  const [sortOrder, setSortOrder] = useState(filters.sortOrder);

  // Update local state when filters prop changes
  useEffect(() => {
    setSearchTerm(filters.search);
    setSortBy(filters.sortBy);
    setSortOrder(filters.sortOrder);
  }, [filters]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== filters.search) {
        onFilterChange({
          ...filters,
          search: searchTerm
        });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, filters, onFilterChange]);

  // Handle sort changes
  const handleSortChange = (newSortBy) => {
    const newSortOrder = newSortBy === sortBy && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    
    onFilterChange({
      ...filters,
      sortBy: newSortBy,
      sortOrder: newSortOrder
    });
  };

  // Handle limit change
  const handleLimitChange = (e) => {
    const newLimit = parseInt(e.target.value);
    onLimitChange(newLimit);
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          className="form-control"
          placeholder="Search customers by name or phone number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="filters">
        <div>
          <label className="form-label">Sort by:</label>
          <select
            className="form-control"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <option value="first_name">First Name</option>
            <option value="last_name">Last Name</option>
            <option value="phone_number">Phone Number</option>
          </select>
        </div>

        <div>
          <label className="form-label">Sort Order:</label>
          <select
            className="form-control"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              onFilterChange({
                ...filters,
                sortOrder: e.target.value
              });
            }}
          >
            <option value="asc">Ascending (A-Z)</option>
            <option value="desc">Descending (Z-A)</option>
          </select>
        </div>

        <div>
          <label className="form-label">Items per page:</label>
          <select
            className="form-control"
            value={currentLimit}
            onChange={handleLimitChange}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px', color: '#666' }}>
            Current sort: <strong>{sortBy.replace('_', ' ')}</strong> 
            ({sortOrder === 'asc' ? 'A-Z' : 'Z-A'})
          </span>
        </div>
      </div>
    </div>
  );
}

export default SearchAndFilters;
