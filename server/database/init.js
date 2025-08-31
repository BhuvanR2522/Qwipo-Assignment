const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in the server directory
const dbPath = path.join(__dirname, '..', 'database.db');
const db = new sqlite3.Database(dbPath);

console.log('Initializing database...');

// Create customers table
db.run(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone_number TEXT NOT NULL UNIQUE
  )
`, (err) => {
  if (err) {
    console.error('Error creating customers table:', err.message);
  } else {
    console.log('Customers table created successfully');
  }
});

// Create addresses table
db.run(`
  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    address_details TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pin_code TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) {
    console.error('Error creating addresses table:', err.message);
  } else {
    console.log('Addresses table created successfully');
  }
});

// Insert sample data
db.run(`
  INSERT OR IGNORE INTO customers (first_name, last_name, phone_number) 
  VALUES ('John', 'Doe', '+1234567890')
`, (err) => {
  if (err) {
    console.error('Error inserting sample customer:', err.message);
  } else {
    console.log('Sample customer inserted');
  }
});

db.run(`
  INSERT OR IGNORE INTO customers (first_name, last_name, phone_number) 
  VALUES ('Jane', 'Smith', '+1987654321')
`, (err) => {
  if (err) {
    console.error('Error inserting sample customer:', err.message);
  } else {
    console.log('Sample customer inserted');
  }
});

// Get the first customer ID to insert sample addresses
db.get('SELECT id FROM customers LIMIT 1', (err, row) => {
  if (err || !row) {
    console.error('Error getting customer ID for sample addresses:', err?.message);
    return;
  }
  
  const customerId = row.id;
  
  db.run(`
    INSERT OR IGNORE INTO addresses (customer_id, address_details, city, state, pin_code) 
    VALUES (?, '123 Main St, Apt 4B', 'New York', 'NY', '10001')
  `, [customerId], (err) => {
    if (err) {
      console.error('Error inserting sample address:', err.message);
    } else {
      console.log('Sample address inserted');
    }
  });
  
  db.run(`
    INSERT OR IGNORE INTO addresses (customer_id, address_details, city, state, pin_code) 
    VALUES (?, '456 Oak Ave, Suite 2C', 'Los Angeles', 'CA', '90210')
  `, [customerId], (err) => {
    if (err) {
      console.error('Error inserting sample address:', err.message);
    } else {
      console.log('Sample address inserted');
    }
  });
});

// Close database connection
setTimeout(() => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database initialization completed successfully!');
    }
  });
}, 1000);
