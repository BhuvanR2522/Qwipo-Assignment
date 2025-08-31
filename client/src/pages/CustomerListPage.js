import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { customerAPI } from '../services/api';
import CustomerList from '../components/CustomerList';
import SearchAndFilters from '../components/SearchAndFilters';
import Pagination from '../components/Pagination';

function CustomerListPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    sortBy: 'first_name',
    sortOrder: 'asc'
  });

  // Fetch customers based on current filters and pagination
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await customerAPI.getAll({
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      });
      
      setCustomers(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  // Fetch customers when filters or pagination changes
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Handle search and filter changes
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Handle limit change
  const handleLimitChange = (newLimit) => {
    setPagination(prev => ({ ...prev, page: 1, limit: newLimit }));
  };

  // Handle customer deletion
  const handleCustomerDelete = async (customerId) => {
    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      try {
        await customerAPI.delete(customerId);
        // Refresh the current page
        fetchCustomers();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete customer');
      }
    }
  };

  if (loading && customers.length === 0) {
    return (
      <div className="loading">
        <h2>Loading customers...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Customer List</h2>
          <Link to="/customers/new" className="btn btn-primary">
            Add New Customer
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <SearchAndFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onLimitChange={handleLimitChange}
          currentLimit={pagination.limit}
        />

        {customers.length === 0 ? (
          <div className="empty-state">
            <h3>No customers found</h3>
            <p>Try adjusting your search criteria or add a new customer.</p>
          </div>
        ) : (
          <>
            <CustomerList
              customers={customers}
              onDelete={handleCustomerDelete}
            />
            
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default CustomerListPage;
