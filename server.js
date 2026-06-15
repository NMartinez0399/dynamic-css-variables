require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt'); // Corrected import syntax
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000; // or choose your own port from your .env file

// security Check: ensure JWT_SECRET exists
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error('CRITICAL ERROR: JWT_SECRET is missing from .env file!');
    console.error('Please check your .env file and ensure it contains JWT_SECRET=your-random-string');
    process.exit(1);
}

// middleware
app.use(cors());
app.use(express.json());

// serve static files from the 'public' folder (Fixed typo: was 'pulic')
app.use(express.static(path.join(__dirname, 'public')));

// user Storage (In-memory for demo)
const users = [
    {
        username: 'testuser',
        passwordHash: '$2b$12$RC8x616wgrdquQ82J.Egxusnc0mJzEQrg5CIYH/iz25HMdfGbhFWO' // <-- PASTE HASH HERE
    }
];

// login Endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // validate input exists
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Username and password are required'
            });
        }

        // find user
        const user = users.find(u => u.username === username);

        if (!user) {
            console.log(`[DEBUG] Login attempt for non-existent user: ${username}`);
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password' // generic message for security
            });
        }

        // verify credentials using timing-safe comparison
        const isValid = await bcrypt.compare(password, user.passwordHash);

        if (!isValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password'
            });
        }

        // generate JWT token (expires in 1 hour)
        const token = jwt.sign(
            { userId: user.username },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            success: true,
            token: token,
            expires: Date.now() + 3600000 // 1 hour in ms
        });

    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({
            success: false,
            error: "Server error. Please try again."
        });
    }
});

// protected endpoint example (requires valid JWT)
app.get('/api/profile', (req, res) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided or invalid format' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ 
            success: true, 
            user: decoded.userId,
            message: "You have successfully accessed a protected route!"
        });
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
});

// start Server
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Press Ctrl+C to stop`);
    console.log(`========================================`);
});