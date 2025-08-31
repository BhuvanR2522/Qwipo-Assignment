import React from 'react';

function AddressList({ addresses, onEdit, onDelete }) {
  if (!addresses || addresses.length === 0) {
    return (
      <div className="empty-state">
        <h4>No addresses found</h4>
        <p>This customer doesn't have any addresses yet.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table">
        <thead>
          <tr>
            <th>Address Details</th>
            <th>City</th>
            <th>State</th>
            <th>Pin Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {addresses.map(address => (
            <tr key={address.id}>
              <td>{address.address_details}</td>
              <td>{address.city}</td>
              <td>{address.state}</td>
              <td>{address.pin_code}</td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => onEdit(address)}
                    className="btn btn-sm btn-secondary"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(address.id)}
                    className="btn btn-sm btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AddressList;
