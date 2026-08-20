const Database = require("better-sqlite3");

const db = new Database("database.db");

// Enable foreign keys
db.pragma("foreign_keys = ON");


// =========================
// USERS TABLE
// =========================

db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`).run();


// =========================
// ROOMS TABLE
// =========================

db.prepare(`
    CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room_number TEXT UNIQUE NOT NULL,
        room_type TEXT NOT NULL,
        price REAL NOT NULL,
        guests INTEGER DEFAULT 2,
        description TEXT,
        available INTEGER DEFAULT 1
    )
`).run();


// =========================
// BOOKINGS TABLE
// =========================

db.prepare(`
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        room_id INTEGER NOT NULL,
        check_in TEXT NOT NULL,
        check_out TEXT NOT NULL,
        guests INTEGER DEFAULT 1,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'Confirmed',
        booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
            REFERENCES users(id),

        FOREIGN KEY (room_id)
            REFERENCES rooms(id)
    )
`).run();


// =========================
// REVIEWS TABLE
// =========================

db.prepare(`
    CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        room_id INTEGER NOT NULL,
        rating INTEGER NOT NULL,
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id)
            REFERENCES users(id),

        FOREIGN KEY (room_id)
            REFERENCES rooms(id)
    )
`).run();


// =========================
// SAMPLE ROOMS
// =========================

const roomCount =
    db.prepare(
        "SELECT COUNT(*) AS count FROM rooms"
    ).get().count;


if (roomCount === 0) {

    const insertRoom = db.prepare(`
        INSERT INTO rooms
        (
            room_number,
            room_type,
            price,
            guests,
            description,
            available
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `);


    insertRoom.run(
        "101",
        "Deluxe Room",
        5499,
        2,
        "Elegant deluxe room with a comfortable king-size bed and modern amenities.",
        1
    );


    insertRoom.run(
        "202",
        "Executive Suite",
        7999,
        3,
        "Spacious executive suite with premium interiors and luxurious facilities.",
        1
    );


    insertRoom.run(
        "303",
        "Royal Suite",
        11999,
        4,
        "Luxury royal suite featuring a large bedroom, living area and premium services.",
        1
    );


    insertRoom.run(
        "404",
        "Family Room",
        6499,
        4,
        "Comfortable family room designed for guests travelling together.",
        1
    );

}


// =========================
// EXPORT DATABASE
// =========================

module.exports = db;


console.log("✓ Royal Stay database connected");
console.log("✓ Tables created successfully");