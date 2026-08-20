const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");

const db = require("./database");

const app = express();
const PORT = 3000;


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// Serve frontend files
app.use(
    express.static(
        path.join(__dirname)
    )
);


// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "index.html"
        )
    );

});


// =====================================================
// TEST BACKEND
// =====================================================

app.get("/api/test", (req, res) => {

    res.json({

        success: true,

        message:
            "Royal Stay backend is working!"

    });

});


// =====================================================
// USER REGISTRATION
// =====================================================

app.post("/api/register", async (req, res) => {

    try {

        const {
            name,
            email,
            password,
            phone
        } = req.body;


        // Validate fields

        if (
            !name ||
            !email ||
            !password ||
            !phone
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Please fill all fields."

            });

        }


        // Check existing email

        const existingUser =
            db.prepare(`
                SELECT id
                FROM users
                WHERE email = ?
            `).get(email);


        if (existingUser) {

            return res.status(409).json({

                success: false,

                message:
                    "An account with this email already exists."

            });

        }


        // Hash password

        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );


        // Insert user

        const result =
            db.prepare(`
                INSERT INTO users
                (
                    name,
                    email,
                    password,
                    phone
                )
                VALUES (?, ?, ?, ?)
            `).run(
                name,
                email,
                hashedPassword,
                phone
            );


        res.status(201).json({

            success: true,

            message:
                "Account created successfully!",

            userId:
                result.lastInsertRowid

        });

    }

    catch (error) {

        console.error(
            "Registration error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Something went wrong while creating your account."

        });

    }

});


// =====================================================
// USER LOGIN
// =====================================================

app.post("/api/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        if (!email || !password) {

            return res.status(400).json({

                success: false,

                message:
                    "Email and password are required."

            });

        }


        // Find user

        const user =
            db.prepare(`
                SELECT *
                FROM users
                WHERE email = ?
            `).get(email);


        if (!user) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid email or password."

            });

        }


        // Compare password

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatch) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid email or password."

            });

        }


        res.json({

            success: true,

            message:
                "Login successful!",

            user: {

                id: user.id,

                name: user.name,

                email: user.email,

                phone: user.phone

            }

        });

    }

    catch (error) {

        console.error(
            "Login error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Unable to login."

        });

    }

});


// =====================================================
// GET USER PROFILE
// =====================================================

app.get("/api/users/:userId", (req, res) => {

    try {

        const userId =
            Number(req.params.userId);


        if (!userId) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid user ID."

            });

        }


        const user =
            db.prepare(`
                SELECT
                    id,
                    name,
                    email,
                    phone
                FROM users
                WHERE id = ?
            `).get(userId);


        if (!user) {

            return res.status(404).json({

                success: false,

                message:
                    "User not found."

            });

        }


        res.json({

            success: true,

            user: user

        });

    }

    catch (error) {

        console.error(
            "Profile fetch error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Unable to load profile."

        });

    }

});


// =====================================================
// UPDATE USER PROFILE
// =====================================================

app.put("/api/users/:userId", async (req, res) => {

    try {

        const userId =
            Number(req.params.userId);


        const {
            name,
            email,
            phone,
            password
        } = req.body;


        // Validate

        if (
            !name ||
            !email ||
            !phone
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Name, email and phone are required."

            });

        }


        // Check user exists

        const existingUser =
            db.prepare(`
                SELECT id
                FROM users
                WHERE id = ?
            `).get(userId);


        if (!existingUser) {

            return res.status(404).json({

                success: false,

                message:
                    "User not found."

            });

        }


        // Check duplicate email

        const emailUser =
            db.prepare(`
                SELECT id
                FROM users
                WHERE email = ?
                AND id != ?
            `).get(
                email,
                userId
            );


        if (emailUser) {

            return res.status(409).json({

                success: false,

                message:
                    "This email is already being used."

            });

        }


        // =================================================
        // UPDATE WITH NEW PASSWORD
        // =================================================

        if (
            password &&
            password.trim() !== ""
        ) {

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );


            db.prepare(`
                UPDATE users

                SET
                    name = ?,
                    email = ?,
                    phone = ?,
                    password = ?

                WHERE id = ?
            `).run(

                name,

                email,

                phone,

                hashedPassword,

                userId

            );

        }


        // =================================================
        // UPDATE WITHOUT PASSWORD
        // =================================================

        else {

            db.prepare(`
                UPDATE users

                SET
                    name = ?,
                    email = ?,
                    phone = ?

                WHERE id = ?
            `).run(

                name,

                email,

                phone,

                userId

            );

        }


        res.json({

            success: true,

            message:
                "Profile updated successfully."

        });

    }

    catch (error) {

        console.error(
            "Profile update error:",
            error
        );


        res.status(500).json({

            success: false,

            message:
                "Unable to update profile."

        });

    }

});


// =====================================================
// GET USER BOOKINGS
// =====================================================

app.get(
    "/api/bookings/:userId",
    (req, res) => {

        try {

            const userId =
                Number(
                    req.params.userId
                );


            const bookings =
                db.prepare(`

                    SELECT

                        bookings.id,

                        bookings.check_in,

                        bookings.check_out,

                        bookings.guests,

                        bookings.total_amount,

                        bookings.status,

                        bookings.booking_date,

                        rooms.room_type,

                        rooms.room_number

                    FROM bookings

                    INNER JOIN rooms

                        ON bookings.room_id =
                           rooms.id

                    WHERE bookings.user_id = ?

                    ORDER BY
                        bookings.booking_date DESC

                `).all(userId);


            res.json({

                success: true,

                bookings: bookings

            });

        }

        catch (error) {

            console.error(
                "Booking fetch error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to load bookings."

            });

        }

    }
);


// =====================================================
// CREATE BOOKING
// =====================================================

app.post(
    "/api/bookings",
    (req, res) => {

        try {

            const {

                userId,

                roomId,

                checkIn,

                checkOut,

                guests,

                totalAmount

            } = req.body;


            // Validate

            if (
                !userId ||
                !roomId ||
                !checkIn ||
                !checkOut ||
                !totalAmount
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Missing booking information."

                });

            }


            // Check room

            const room =
                db.prepare(`
                    SELECT *
                    FROM rooms
                    WHERE id = ?
                `).get(roomId);


            if (!room) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Room not found."

                });

            }


            // Create booking

            const result =
                db.prepare(`

                    INSERT INTO bookings

                    (
                        user_id,
                        room_id,
                        check_in,
                        check_out,
                        guests,
                        total_amount,
                        status
                    )

                    VALUES (?, ?, ?, ?, ?, ?, ?)

                `).run(

                    userId,

                    roomId,

                    checkIn,

                    checkOut,

                    guests || 1,

                    totalAmount,

                    "Confirmed"

                );


            res.status(201).json({

                success: true,

                message:
                    "Room booked successfully.",

                bookingId:
                    result.lastInsertRowid

            });

        }

        catch (error) {

            console.error(
                "Booking creation error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to create booking."

            });

        }

    }
);


// =====================================================
// CANCEL BOOKING
// =====================================================

app.put(
    "/api/bookings/:bookingId/cancel",
    (req, res) => {

        try {

            const bookingId =
                Number(
                    req.params.bookingId
                );


            // Find booking

            const booking =
                db.prepare(`
                    SELECT *
                    FROM bookings
                    WHERE id = ?
                `).get(bookingId);


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            // Already cancelled

            if (
                booking.status ===
                "Cancelled"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "This booking is already cancelled."

                });

            }


            // Cancel

            db.prepare(`

                UPDATE bookings

                SET status = 'Cancelled'

                WHERE id = ?

            `).run(bookingId);


            res.json({

                success: true,

                message:
                    "Reservation cancelled successfully."

            });

        }

        catch (error) {

            console.error(
                "Cancellation error:",
                error
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to cancel reservation."

            });

        }

    }
);


// =====================================================
// START SERVER
// =====================================================

app.listen(
    PORT,
    () => {

        console.log(
            `Royal Stay server running at http://localhost:${PORT}`
        );

    }
);