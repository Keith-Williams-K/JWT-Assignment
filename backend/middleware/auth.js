import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Authentication middleware
export const authenticateToken = async (req, res, next) => {
    try {
        // Get token from authorization header
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }
        
        // Check if token has Bearer prefix
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token format. Use Bearer <token>'
            });
        }
        
        // Extract token
        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Token missing.'
            });
        }
        
        // Verify token
        const decoded = jwt.verify(token, env.jwtSecret);
        
        // Attach user info to request
        req.user = {
            id: decoded.id,
            email: decoded.email,
            fullname: decoded.fullname,
            username: decoded.username
        };
        
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(403).json({
                success: false,
                message: 'Invalid token.'
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(403).json({
                success: false,
                message: 'Token expired.'
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Authentication error.',
            error: error.message
        });
    }
};