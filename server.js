// Import required modules
const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const session = require('express-session');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const crypto = require('crypto'); // For MD5 hashing
const NodeRSA = require('node-rsa');

// Initialize the app and server
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Set the port
const PORT = process.env.PORT || 3000;

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files
app.set('view engine', 'ejs'); // Set EJS as the templating engine

// Session setup
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// MySQL database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'dearmannu', // Replace with your MySQL password
    database: 'manikya' // Replace with your database name
});

// Connect to the database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to the database.');
});

// Function to hash passwords using MD5
function md5Hash(password) {
    return crypto.createHash('md5').update(password).digest('hex');
}

// Routes
app.get('/', (req, res) => {
    res.render('index'); // Render the homepage
});

app.get('/login', (req, res) => {
    res.render('login'); // Render the login page
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = md5Hash(password); // Hash the password

    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(query, [username, hashedPassword], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error querying database.');
        }

        if (results.length > 0) {
            req.session.user = { username: results[0].username }; // Store user info in session
            return res.redirect('/chat'); // Redirect to chat
        } else {
            return res.status(401).send('Invalid username or password.'); // Unauthorized
        }
    });
});

app.get('/signup', (req, res) => {
    res.render('signup'); // Render the signup page
});

app.post('/signup', (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = md5Hash(password); // Hash the password

    const query = 'INSERT INTO users (username, password) VALUES (?, ?)';
    db.query(query, [username, hashedPassword], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error registering user.');
        }
        generateAndInsertUserKeys(username); // Generate and insert keys after successful signup
        res.redirect('/login'); // Redirect to login after successful signup
    });
});

app.get('/chat', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login'); // Redirect if not logged in
    }

    const user = req.session.user; // Get the logged-in user
    const query = 'SELECT username FROM users WHERE username != ?'; // Fetch all users except the logged-in user

    db.query(query, [user.username], (err, users) => {
        if (err) {
            console.error(err);
            return res.status(500).send('Error fetching users.');
        }

        // Pass both the user object and the list of users to the chat page
        res.render('chat', { user: user, users });
    });
});

// Socket.IO setup
io.on('connection', (socket) => {
    console.log('A user connected');

    // Listen for user connection event
    socket.on('connect user', (username) => {
        console.log(`${username} has connected to the chat.`);
    });

    socket.on('send message', (message) => {
        // Emit the message to all connected users, including the sender
        io.emit('receive message', message);
    })

    socket.on('disconnect', () => {
        console.log('A user disconnected');
    });
});

// Function to generate RSA key pair for a user
function generateUserKeys() {
    const key = new NodeRSA({ b: 2048 }); // 2048-bit key for better security
    const publicKey = key.exportKey('public');
    const privateKey = key.exportKey('private');

    return { publicKey, privateKey };
}

// Function to generate and insert user keys
function generateAndInsertUserKeys(username) {
    const { publicKey, privateKey } = generateUserKeys();

    // Insert the keys into the user_keys table
    const query = 'INSERT INTO user_keys (username, public_key, private_key) VALUES (?, ?, ?)';
    db.query(query, [username, publicKey, privateKey], (err, results) => {
        if (err) {
            console.error(`Error inserting keys for user ${username}:`, err);
        } else {
            console.log(`Keys inserted successfully for user: ${username}`);
        }
    });
}

// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

// Close the database connection when the server is shutting down
process.on('SIGINT', () => {
    db.end((err) => {
        if (err) {
            console.error('Error closing the database connection:', err);
        } else {
            console.log('Database connection closed.');
        }
        process.exit();
    });
});
