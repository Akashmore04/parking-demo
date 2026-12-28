
const express = require('express');

// Create an Express application
const app = express();

// Define the port number
const PORT = 5000;

// Create the home route
app.get('/', (req, res) => {
    res.send('Welcome to ParkSmart Backend!');
});

// Start the server
app.listen(PORT, () => {
    console.log(`ParkSmart server running on port ${PORT}`);
});
