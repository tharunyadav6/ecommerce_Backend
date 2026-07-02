// const express = require('express');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');

// const app = express();
// const PORT = process.env.PORT || 5000;
// const api  = process.env.API || 'http://localhost:5173';

// const users = [];

// app.use(express.json());
// app.use(
//   cors({
//     origin: [api],
//     methods: ['GET', 'POST', 'OPTIONS'],
//     credentials: true,
//   })
// );

// app.get('/', (req, res) => {
//   res.json({ message: 'Auth backend is running.' });
// });

// app.post('/user', async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     if (!name || !email || !password) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide name, email, and password.',
//       });
//     }

//     if (password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: 'Password should be at least 6 characters long.',
//       });
//     }

//     const existingUser = users.find((user) => user.email === email);
//     if (existingUser) {
//       return res.status(409).json({
//         success: false,
//         message: 'User already exists. Please login instead.',
//       });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     users.push({ name, email, password: hashedPassword });

//     return res.status(201).json({
//       success: true,
//       message: 'Registration successful. You can now login.',
//     });
//   } catch (error) {
//     console.error('Registration error:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Registration failed. Please try again later.',
//     });
//   }
// });

// app.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please enter both email and password.',
//       });
//     }

//     const user = users.find((item) => item.email === email);
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: 'No user found with this email.',
//       });
//     }

//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(401).json({
//         success: false,
//         message: 'Incorrect password.',
//       });
//     }

//     const token = jwt.sign(
//       { email: user.email, name: user.name },
//       'secretKey',
//       { expiresIn: '24h' }
//     );

//     return res.status(200).json({
//       success: true,
//       message: 'Login successful.',
//       token,
//     });
//   } catch (error) {
//     console.error('Login error:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Login failed. Please try again later.',
//     });
//   }
// });

// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });

const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { connectDB, User } = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.use(
  cors({
    origin: '*',
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", async (req, res) => {
  try {
    const usersCount = await User.countDocuments();
    res.json({
      message: "Server Running Successfully",
      usersCount,
    });
  } catch (error) {
    res.status(500).json({ message: "Database error", error: error.message });
  }
});

app.post("/user", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Signup Successful",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        email: user.email,
      },
      "secretkey",
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Login Successful",
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
    });
  }
});

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});