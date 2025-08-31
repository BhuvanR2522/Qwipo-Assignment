const express = require('express');
const router = express.Router();
const { getConnection } = require('../database/db');
const { 
  validateAddress, 
  validateId, 
  validateAddressId, 
  handleValidationErrors 
} = require('../middleware/validation');

// GET all addresses for a specific customer
router.get('/customers/:id/addresses', validateId, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { id } = req.params;
  
  // First check if customer exists
  db.get('SELECT id FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking customer', error: err.message });
    }
    
    if (!customer) {
      db.close();
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // Get all addresses for the customer
    const sql = `
      SELECT id, address_details, city, state, pin_code
      FROM addresses
      WHERE customer_id = ?
      ORDER BY id
    `;
    
    db.all(sql, [id], (err, rows) => {
      db.close();
      if (err) {
        return res.status(500).json({ message: 'Error fetching addresses', error: err.message });
      }
      
      res.json({
        message: 'success',
        data: rows
      });
    });
  });
});

// POST add new address for a specific customer
router.post('/customers/:id/addresses', validateId, validateAddress, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { id } = req.params;
  const { address_details, city, state, pin_code } = req.body;
  
  // First check if customer exists
  db.get('SELECT id FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking customer', error: err.message });
    }
    
    if (!customer) {
      db.close();
      return res.status(404).json({ message: 'Customer not found' });
    }
    
    // Insert new address
    const sql = `
      INSERT INTO addresses (customer_id, address_details, city, state, pin_code)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    db.run(sql, [id, address_details, city, state, pin_code], function(err) {
      if (err) {
        db.close();
        return res.status(500).json({ message: 'Error creating address', error: err.message });
      }
      
      // Get the created address
      db.get('SELECT * FROM addresses WHERE id = ?', [this.lastID], (err, row) => {
        db.close();
        if (err) {
          return res.status(500).json({ message: 'Error fetching created address', error: err.message });
        }
        
        res.status(201).json({
          message: 'Address created successfully',
          data: row
        });
      });
    });
  });
});

// PUT update a specific address
router.put('/:addressId', validateAddressId, validateAddress, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { addressId } = req.params;
  const { address_details, city, state, pin_code } = req.body;
  
  // Check if address exists
  db.get('SELECT * FROM addresses WHERE id = ?', [addressId], (err, address) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking address', error: err.message });
    }
    
    if (!address) {
      db.close();
      return res.status(404).json({ message: 'Address not found' });
    }
    
    // Update address
    const sql = `
      UPDATE addresses 
      SET address_details = ?, city = ?, state = ?, pin_code = ?
      WHERE id = ?
    `;
    
    db.run(sql, [address_details, city, state, pin_code, addressId], function(err) {
      if (err) {
        db.close();
        return res.status(500).json({ message: 'Error updating address', error: err.message });
      }
      
      // Get the updated address
      db.get('SELECT * FROM addresses WHERE id = ?', [addressId], (err, row) => {
        db.close();
        if (err) {
          return res.status(500).json({ message: 'Error fetching updated address', error: err.message });
        }
        
        res.json({
          message: 'Address updated successfully',
          data: row
        });
      });
    });
  });
});

// DELETE a specific address
router.delete('/:addressId', validateAddressId, handleValidationErrors, (req, res) => {
  const db = getConnection();
  const { addressId } = req.params;
  
  // Check if address exists
  db.get('SELECT * FROM addresses WHERE id = ?', [addressId], (err, address) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: 'Error checking address', error: err.message });
    }
    
    if (!address) {
      db.close();
      return res.status(404).json({ message: 'Address not found' });
    }
    
    // Delete address
    const sql = 'DELETE FROM addresses WHERE id = ?';
    
    db.run(sql, [addressId], function(err) {
      db.close();
      if (err) {
        return res.status(500).json({ message: 'Error deleting address', error: err.message });
      }
      
      res.json({
        message: 'Address deleted successfully',
        data: { id: parseInt(addressId) }
      });
    });
  });
});

module.exports = router;
