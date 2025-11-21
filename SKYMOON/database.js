const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./skymoon.db');

db.serialize(() => {
    // Create Items Table (Inventory)
    db.run(`CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        price REAL
    )`);

    // Create Bills Table (History)
    db.run(`CREATE TABLE IF NOT EXISTS bills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT,
        vehicle_number TEXT,
        assigning_person TEXT,
        total_amount REAL,
        items_json TEXT,
        date TEXT
    )`);
    
    // Seed initial data if empty
    db.get("SELECT count(*) as count FROM items", (err, row) => {
        if (row.count === 0) {
            const stmt = db.prepare("INSERT INTO items (name, price) VALUES (?, ?)");
            stmt.run("Vanilla Family Pack (1L)", 180);
            stmt.run("Chocolate Tub (5L)", 850);
            stmt.run("Strawberry Cone Box (10pcs)", 250);
            stmt.finalize();
        }
    });
});

module.exports = db;