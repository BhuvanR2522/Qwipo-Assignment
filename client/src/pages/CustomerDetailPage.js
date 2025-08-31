import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { customerAPI, addressAPI } from '../services/api';
import AddressList from '../components/AddressList';
import AddressForm from '../components/AddressForm';

function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Fetch customer details
  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await customerAPI.getById(id);
      setCustomer(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch customer details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  // Handle customer deletion
  const handleCustomerDelete = async () => {
    if (window.confirm('Are you sure you want to delete this customer? This will also delete all associated addresses.')) {
      try {
        await customerAPI.delete(id);
        navigate('/');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete customer');
      }
    }
  };

  // Handle address creation
  const handleAddressCreate = async (addressData) => {
    try {
      await addressAPI.create(id, addressData);
      setShowAddressForm(false);
      fetchCustomer(); // Refresh customer data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create address');
    }
  };

  // Handle address update
  const handleAddressUpdate = async (addressId, addressData) => {
    try {
      await addressAPI.update(addressId, addressData);
      setEditingAddress(null);
      fetchCustomer(); // Refresh customer data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update address');
    }
  };

  // Handle address deletion
  const handleAddressDelete = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        await addressAPI.delete(addressId);
        fetchCustomer(); // Refresh customer data
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete address');
      }
    }
  };

  // Handle address edit
  const handleAddressEdit = (address) => {
    setEditingAddress(address);
    setShowAddressForm(true);
  };

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading customer details...</h2>
      </div>
    );
  }

  if (error && !customer) {
    return (
      <div className="alert alert-danger">
        <h2>Error</h2>
        <p>{error}</p>
        <Link to="/" className="btn btn-primary">Back to Customers</Link>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="empty-state">
        <h2>Customer not found</h2>
        <Link to="/" className="btn btn-primary">Back to Customers</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Customer Information */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Customer Details</h2>
          <div>
            <Link to={`/customers/${id}/edit`} className="btn btn-secondary">
              Edit Customer
            </Link>
            <button onClick={handleCustomerDelete} className="btn btn-danger">
              Delete Customer
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <label className="form-label">First Name</label>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>{customer.first_name}</p>
          </div>
          <div>
            <label className="form-label">Last Name</label>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>{customer.last_name}</p>
          </div>
          <div>
            <label className="form-label">Phone Number</label>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>{customer.phone_number}</p>
          </div>
          <div>
            <label className="form-label">Total Addresses</label>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>
              <span className="badge badge-primary">{customer.addresses?.length || 0}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Addresses Section */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>Addresses</h3>
          <button 
            onClick={() => setShowAddressForm(true)} 
            className="btn btn-primary"
            disabled={showAddressForm}
          >
            Add New Address
          </button>
        </div>

        {showAddressForm && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <h4>{editingAddress ? 'Edit Address' : 'Add New Address'}</h4>
            <AddressForm
              address={editingAddress}
              onSubmit={editingAddress ? handleAddressUpdate : handleAddressCreate}
              onCancel={() => {
                setShowAddressForm(false);
                setEditingAddress(null);
              }}
            />
          </div>
        )}

        <AddressList
          addresses={customer.addresses || []}
          onEdit={handleAddressEdit}
          onDelete={handleAddressDelete}
        />
      </div>

      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <Link to="/" className="btn btn-secondary">
          Back to Customer List
        </Link>
      </div>
    </div>
  );
}

export default CustomerDetailPage;
