#!/bin/bash

echo "Starting Customer Management System..."
echo

echo "Installing dependencies..."
npm run install-all

echo
echo "Initializing database..."
npm run db:init

echo
echo "Starting the application..."
npm start
