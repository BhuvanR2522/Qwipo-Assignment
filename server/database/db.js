const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in the server directory
const dbPath = path.join(__dirname, '..', 'database.db');

// Create a new database connection
const createConnection = () => {
  return new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
    } else {
      console.log('Connected to the SQLite database.');
    }
  });
};

// Get a database connection
const getConnection = () => {
  return createConnection();
};

module.exports = {
  createConnection,
  getConnection
};
