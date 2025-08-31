import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { customerAPI } from '../services/api';
import CustomerForm from '../components/CustomerForm';

function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const isEditing = Boolean(id && id !== 'new');

  // Fetch customer data if editing
  useEffect(() => {
    if (isEditing) {
      const fetchCustomer = async () => {
        try {
          setLoading(true);
          const response = await customerAPI.getById(id);
          setCustomer(response.data.data);
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to fetch customer');
        } finally {
          setLoading(false);
        }
      };

      fetchCustomer();
    }
  }, [id, isEditing]);

  // Handle form submission
  const handleSubmit = async (customerData) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      if (isEditing) {
        await customerAPI.update(id, customerData);
        setSuccess(true);
        // Redirect to customer detail page after a short delay
        setTimeout(() => {
          navigate(`/customers/${id}`);
        }, 1500);
      } else {
        const response = await customerAPI.create(customerData);
        setSuccess(true);
        // Redirect to the new customer's detail page
        setTimeout(() => {
          navigate(`/customers/${response.data.data.id}`);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save customer');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="loading">
        <h2>Loading customer data...</h2>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>{isEditing ? 'Edit Customer' : 'Add New Customer'}</h2>
          <Link to={isEditing ? `/customers/${id}` : '/'} className="btn btn-secondary">
            {isEditing ? 'Cancel' : 'Back to Customers'}
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {isEditing ? 'Customer updated successfully!' : 'Customer created successfully!'}
            <p>Redirecting...</p>
          </div>
        )}

        <CustomerForm
          customer={customer}
          onSubmit={handleSubmit}
          loading={loading}
          isEditing={isEditing}
        />
      </div>
    </div>
  );
}

export default CustomerFormPage;
