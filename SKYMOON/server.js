const express = require('express');
const bodyParser = require('body-parser');
const db = require('./database');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API ROUTES ---

// Get all items for dropdown
app.get('/api/items', (req, res) => {
    db.all("SELECT * FROM items", [], (err, rows) => {
        if (err) return res.status(400).json({error: err.message});
        res.json({data: rows});
    });
});

// Add new item (Admin)
app.post('/api/items', (req, res) => {
    const { name, price } = req.body;
    db.run("INSERT INTO items (name, price) VALUES (?, ?)", [name, price], function(err) {
        if (err) return res.status(400).json({error: err.message});
        res.json({id: this.lastID});
    });
});

// Save a Bill
app.post('/api/bills', (req, res) => {
    const { customer_name, vehicle_number, assigning_person, total_amount, items } = req.body;
    const date = new Date().toISOString();
    const items_json = JSON.stringify(items);
    
    db.run(`INSERT INTO bills (customer_name, vehicle_number, assigning_person, total_amount, items_json, date) 
            VALUES (?, ?, ?, ?, ?, ?)`, 
            [customer_name, vehicle_number, assigning_person, total_amount, items_json, date], 
            function(err) {
        if (err) return res.status(400).json({error: err.message});
        res.json({id: this.lastID});
    });
});

// Get Bill History (Admin)
app.get('/api/bills', (req, res) => {
    db.all("SELECT * FROM bills ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(400).json({error: err.message});
        res.json({data: rows});
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Skymoon Factory System running on http://localhost:${PORT}`);
});