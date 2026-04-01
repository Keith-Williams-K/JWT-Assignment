import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Create new user
export const createUser = async (req, res) => {
    try {
        const { fullname, email, username, password } = req.body;
        
        // Validate input
        if (!fullname?.trim() || !email?.trim() || !username?.trim() || !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: fullname, email, username, password'
            });
        }
        
        // Check if user already exists
        const [existingUser] = await pool.query(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username.trim(), email.trim()]
        );
        
        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Username or email already exists'
            });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password.trim(), 10);
        
        // Insert user
        const [result] = await pool.query(
            'INSERT INTO users (fullname, username, email, password) VALUES (?, ?, ?, ?)',
            [fullname.trim(), username.trim(), email.trim(), hashedPassword]
        );
        
        return res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                id: result.insertId,
                fullname: fullname.trim(),
                username: username.trim(),
                email: email.trim()
            }
        });
        
    } catch (error) {
        console.error('Create user error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// User login
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validate input
        if (!username?.trim() || !password?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }
        
        // Find user
        const [users] = await pool.query(
            'SELECT id, fullname, username, email, password FROM users WHERE username = ?',
            [username.trim()]
        );
        
        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        const user = users[0];
        
        // Verify password
        const isValidPassword = await bcrypt.compare(password.trim(), user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                fullname: user.fullname,
                username: user.username,
                email: user.email
            },
            env.jwtSecret,
            { expiresIn: env.jwtExpiresIn }
        );
        
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.id,
                    fullname: user.fullname,
                    username: user.username,
                    email: user.email
                }
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};