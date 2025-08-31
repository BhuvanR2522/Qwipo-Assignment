const express = require('express');
const router = express.Router();
const { getConnection } = require('../database/db');
const { 
  validateCustomer, 
  validateId, 
  validateCustomerQuery, 
  handleValidationErrors 
} = require('../middleware/validation');

// GET all customers with search, filtering, sorting, and pagination
router.get('/', validateCustomerQuery, handleValidationErrors, (req, res) => {
  const db = getConnection();
  
  const {
    page = 1,
    limit = 10,
    search = '',
    sortBy = 'first_name',
    sortOrder = 'asc'
  } = req.query;
  
  const offset = (page - 1) * limit;
  
  let sql = `
    SELECT 
      c.id,
      c.first_name,
      c.last_name,
      c.phone_number,
      COUNT(a.id) as address_count
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
  `;
  
  const params = [];
  
  // Add search functionality
  if (search) {
    sql += `
      WHERE c.first_name LIKE ? OR c.last_name LIKE ? OR c.phone_number LIKE ?
    `;
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }
  
  sql += ` GROUP BY c.id`;
  
  // Add sorting
  sql += ` ORDER BY c.${sortBy} ${sortOrder.toUpperCase()}`;
  
  // Add pagination
  sql += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);
  
  // Get total count for pagination
  let countSql = `
    SELECT COUNT(*) as total
    FROM customers c
  `;
  
  const countParams = [];
  
  if (search) {
    countSql += `
      WHERE c.first_name LIKE ? OR c.last_name LIKE ? OR c.phone_number LIKE ?
    `;
    const searchTerm = `%${search}%`;
    countParams.push(searchTerm, searchTerm, searchTerm);
  }
  
  db.get(countSql, countParams, (err, countRow) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error counting customers', error: err.message });
    }
    
    const total = countRow.total;
    
    db.all(sql, params, (err, rows) => {
      db.close();
      if (err) {
        return res.status(500).json({ message: 'Error fetching customers', error: err.message });
      }
      
      res.json({
        message: 'success',
        data: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    });
  });
});

// GET single customer by ID
router.get('/:id', validateId, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { id } = req.params;
  
  const sql = `
    SELECT 
      c.id,
      c.first_name,
      c.last_name,
      c.phone_number,
      a.id as address_id,
      a.address_details,
      a.city,
      a.state,
      a.pin_code
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    WHERE c.id = ?
  `;
  
  db.all(sql, [id], (err, rows) => {
    db.close();
    if (err) {
      return res.status(500).json({ message: 'Error fetching customer', error: err.message });
    }
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // Format the response
    const customer = {
      id: rows[0].id,
      first_name: rows[0].first_name,
      last_name: rows[0].last_name,
      phone_number: rows[0].phone_number,
      addresses: []
    };
    
    rows.forEach(row => {
      if (row.address_id) {
        customer.addresses.push({
          id: row.address_id,
          address_details: row.address_details,
          city: row.city,
          state: row.state,
          pin_code: row.pin_code
        });
      }
    });
    
    res.json({
      message: 'success',
      data: customer
    });
  });
});

// POST create new customer
router.post('/', validateCustomer, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { first_name, last_name, phone_number } = req.body;
  
  const sql = `
    INSERT INTO customers (first_name, last_name, phone_number)
    VALUES (?, ?, ?)
  `;
  
  db.run(sql, [first_name, last_name, phone_number], function(err) {
    if (err) {
      db.close();
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(400).json({ message: 'Phone number already exists' });
      }
      return res.status(500).json({ message: 'Error creating customer', error: err.message });
    }
    
    // Get the created customer
    db.get('SELECT * FROM customers WHERE id = ?', [this.lastID], (err, row) => {
      db.close();
      if (err) {
        return res.status(500).json({ message: 'Error fetching created customer', error: err.message });
      }
      
      res.status(201).json({
        message: 'Customer created successfully',
        data: row
      });
    });
  });
});

// PUT update customer
router.put('/:id', validateId, validateCustomer, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { id } = req.params;
  const { first_name, last_name, phone_number } = req.body;
  
  // Check if customer exists
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, row) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking customer', error: err.message });
    }
    
    if (!row) {
      db.close();
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // Check if phone number is being changed and if it conflicts with another customer
    if (phone_number !== row.phone_number) {
      db.get('SELECT id FROM customers WHERE phone_number = ? AND id != ?', [phone_number, id], (err, conflictRow) => {
        if (err) {
          db.close();
          return res.status(500).json({ message: 'Error checking phone number conflict', error: err.message });
        }
        
        if (conflictRow) {
          db.close();
          return res.status(400).json({ message: 'Phone number already exists' });
        }
        
        // Update customer
        updateCustomer();
      });
    } else {
      updateCustomer();
    }
    
    function updateCustomer() {
      const sql = `
        UPDATE customers 
        SET first_name = ?, last_name = ?, phone_number = ?
        WHERE id = ?
      `;
      
      db.run(sql, [first_name, last_name, phone_number, id], function(err) {
        if (err) {
          db.close();
          return res.status(500).json({ message: 'Error updating customer', error: err.message });
        }
        
        // Get the updated customer
        db.get('SELECT * FROM customers WHERE id = ?', [id], (err, row) => {
          db.close();
          if (err) {
            return res.status(500).json({ message: 'Error fetching updated customer', error: err.message });
          }
          
          res.json({
            message: 'Customer updated successfully',
            data: row
          });
        });
      });
    }
  });
});

// DELETE customer
router.delete('/:id', validateId, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { id } = req.params;
  
  // Check if customer exists
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, row) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking customer', error: err.message });
    }
    
    if (!row) {
      db.close();
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // Delete customer (addresses will be deleted automatically due to CASCADE)
    const sql = 'DELETE FROM customers WHERE id = ?';
    
    db.run(sql, [id], function(err) {
      db.close();
      if (err) {
        return res.status(500).json({ message: 'Error deleting customer', error: err.message });
      }
      
      res.json({
        message: 'Customer deleted successfully',
        data: { id: parseInt(id) }
      });
    });
  });
});

module.exports = router;
