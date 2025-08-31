import React, { useState, useEffect } from 'react';

function CustomerForm({ customer, onSubmit, loading, isEditing }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone_number: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Initialize form data when customer prop changes
  useEffect(() => {
    if (customer) {
      setFormData({
        first_name: customer.first_name || '',
        last_name: customer.last_name || '',
        phone_number: customer.phone_number || ''
      });
    }
  }, [customer]);

  // Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case 'first_name':
        if (!value.trim()) return 'First name is required';
        if (value.trim().length > 50) return 'First name must be 50 characters or less';
        return '';
      case 'last_name':
        if (!value.trim()) return 'Last name is required';
        if (value.trim().length > 50) return 'Last name must be 50 characters or less';
        return '';
      case 'phone_number':
        if (!value.trim()) return 'Phone number is required';
        if (!/^[+]?[1-9][\d]{0,15}$/.test(value.trim())) {
          return 'Phone number must be a valid international format';
        }
        return '';
      default:
        return '';
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle input blur (for validation)
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Validate entire form
  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      first_name: true,
      last_name: true,
      phone_number: true
    });

    if (validateForm()) {
      onSubmit(formData);
    }
  };

  // Check if form is valid
  const isFormValid = Object.keys(errors).length === 0 && 
                     Object.values(formData).every(value => value.trim() !== '');

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="first_name" className="form-label">
          First Name *
        </label>
        <input
          type="text"
          id="first_name"
          name="first_name"
          className={`form-control ${errors.first_name && touched.first_name ? 'error' : ''}`}
          value={formData.first_name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter first name"
          disabled={loading}
        />
        {errors.first_name && touched.first_name && (
          <div className="error-message">{errors.first_name}</div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="last_name" className="form-label">
          Last Name *
        </label>
        <input
          type="text"
          id="last_name"
          name="last_name"
          className={`form-control ${errors.last_name && touched.last_name ? 'error' : ''}`}
          value={formData.last_name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter last name"
          disabled={loading}
        />
        {errors.last_name && touched.last_name && (
          <div className="error-message">{errors.last_name}</div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="phone_number" className="form-label">
          Phone Number *
        </label>
        <input
          type="tel"
          id="phone_number"
          name="phone_number"
          className={`form-control ${errors.phone_number && touched.phone_number ? 'error' : ''}`}
          value={formData.phone_number}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="+1234567890"
          disabled={loading}
        />
        {errors.phone_number && touched.phone_number && (
          <div className="error-message">{errors.phone_number}</div>
        )}
        <small style={{ color: '#666', marginTop: '4px', display: 'block' }}>
          Enter phone number in international format (e.g., +1234567890)
        </small>
      </div>

      <div style={{ marginTop: '30px' }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || !isFormValid}
        >
          {loading ? 'Saving...' : (isEditing ? 'Update Customer' : 'Create Customer')}
        </button>
      </div>
    </form>
  );
}

export default CustomerForm;
