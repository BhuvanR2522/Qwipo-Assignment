import React, { useState, useEffect } from 'react';

function AddressForm({ address, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    address_details: '',
    city: '',
    state: '',
    pin_code: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Initialize form data when address prop changes
  useEffect(() => {
    if (address) {
      setFormData({
        address_details: address.address_details || '',
        city: address.city || '',
        state: address.state || '',
        pin_code: address.pin_code || ''
      });
    }
  }, [address]);

  // Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case 'address_details':
        if (!value.trim()) return 'Address details are required';
        if (value.trim().length > 200) return 'Address details must be 200 characters or less';
        return '';
      case 'city':
        if (!value.trim()) return 'City is required';
        if (value.trim().length > 50) return 'City must be 50 characters or less';
        return '';
      case 'state':
        if (!value.trim()) return 'State is required';
        if (value.trim().length > 50) return 'State must be 50 characters or less';
        return '';
      case 'pin_code':
        if (!value.trim()) return 'Pin code is required';
        if (value.trim().length > 10) return 'Pin code must be 10 characters or less';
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
      address_details: true,
      city: true,
      state: true,
      pin_code: true
    });

    if (validateForm()) {
      if (address) {
        // Editing existing address
        onSubmit(address.id, formData);
      } else {
        // Creating new address
        onSubmit(formData);
      }
    }
  };

  // Check if form is valid
  const isFormValid = Object.keys(errors).length === 0 && 
                     Object.values(formData).every(value => value.trim() !== '');

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="address_details" className="form-label">
          Address Details *
        </label>
        <textarea
          id="address_details"
          name="address_details"
          className={`form-control ${errors.address_details && touched.address_details ? 'error' : ''}`}
          value={formData.address_details}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Enter street address, building, apartment, etc."
          rows="3"
        />
        {errors.address_details && touched.address_details && (
          <div className="error-message">{errors.address_details}</div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <div className="form-group">
          <label htmlFor="city" className="form-label">
            City *
          </label>
          <input
            type="text"
            id="city"
            name="city"
            className={`form-control ${errors.city && touched.city ? 'error' : ''}`}
            value={formData.city}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter city name"
          />
          {errors.city && touched.city && (
            <div className="error-message">{errors.city}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="state" className="form-label">
            State *
          </label>
          <input
            type="text"
            id="state"
            name="state"
            className={`form-control ${errors.state && touched.state ? 'error' : ''}`}
            value={formData.state}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter state name"
          />
          {errors.state && touched.state && (
            <div className="error-message">{errors.state}</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="pin_code" className="form-label">
            Pin Code *
          </label>
          <input
            type="text"
            id="pin_code"
            name="pin_code"
            className={`form-control ${errors.pin_code && touched.pin_code ? 'error' : ''}`}
            value={formData.pin_code}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter pin code"
          />
          {errors.pin_code && touched.pin_code && (
            <div className="error-message">{errors.pin_code}</div>
          )}
        </div>
      </div>

      <div style={{ marginTop: '30px', display: 'flex', gap: '10px' }}>
        <button
          type="submit"
          className="btn btn-success"
          disabled={!isFormValid}
        >
          {address ? 'Update Address' : 'Add Address'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default AddressForm;
