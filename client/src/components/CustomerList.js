import React from 'react';
import { Link } from 'react-router-dom';

function CustomerList({ customers, onDelete }) {
  if (!customers || customers.length === 0) {
    return (
      <div className="empty-state">
        <h3>No customers found</h3>
        <p>Start by adding your first customer.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone Number</th>
            <th>Addresses</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(customer => (
            <tr key={customer.id}>
              <td>
                <Link 
                  to={`/customers/${customer.id}`}
                  style={{ 
                    color: '#007bff', 
                    textDecoration: 'none', 
                    fontWeight: '500' 
                  }}
                >
                  {customer.first_name} {customer.last_name}
                </Link>
              </td>
              <td>{customer.phone_number}</td>
              <td>
                <span className="badge badge-secondary">
                  {customer.address_count || 0} address{customer.address_count !== 1 ? 'es' : ''}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link 
                    to={`/customers/${customer.id}`} 
                    className="btn btn-sm btn-primary"
                  >
                    View
                  </Link>
                  <Link 
                    to={`/customers/${customer.id}/edit`} 
                    className="btn btn-sm btn-secondary"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => onDelete(customer.id)}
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

export default CustomerList;
