const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies (for POST requests)
app.use(express.json());

// Path to our mock database file
const DB_FILE = path.join(__dirname, 'products.json');


// Helper function to read the mock database
function readProducts() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading database:", error);
        return []; // Return empty array on error
    }
}

// Helper function to write to the mock database
function writeProducts(products) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(products, null, 4));
    } catch (error) {
        console.error("Error writing to database:", error);
    }
}

// ----------------------
// 1. GET ROUTE (Fetch all products)
// ----------------------
app.get('/api/products', (req, res) => {
    console.log('GET request received for /api/products');
    const products = readProducts();
    // Respond with a 200 OK status and the JSON data
    res.status(200).json(products);
});

// ----------------------
// 2. POST ROUTE (Add a new product - Simulates adding to inventory)
// ----------------------
app.post('/api/products', (req, res) => {
    const newProduct = req.body; // Data sent from the front-end

    if (!newProduct.name || !newProduct.price) {
        return res.status(400).json({ message: 'Missing required fields: name and price.' });
    }

    const products = readProducts();
    
    // Simple way to generate a unique ID
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 101;

    const productToAdd = {
        id: newId,
        name: newProduct.name,
        price: newProduct.price,
        stock: newProduct.stock || 1, // Default stock if not provided
        description: newProduct.description || "No description provided."
    };

    products.push(productToAdd);
    writeProducts(products); // Save the updated list to the file

    console.log(`POST request successful. Added product: ${productToAdd.name}`);
    
    // Respond with a 201 Created status and the new product data
    res.status(201).json(productToAdd);
});


// ----------------------
// Start the server
// ----------------------
app.listen(PORT, () => {
    console.log(`✅ E-Commerce Backend Server running at http://localhost:${PORT}`);
    console.log('Endpoints:');
    console.log(` - GET: http://localhost:${PORT}/api/products`);
    console.log(` - POST: http://localhost:${PORT}/api/products`);
});