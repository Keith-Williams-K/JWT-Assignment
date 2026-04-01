import express from 'express';
import { env } from './config/env.js';
import { testConnection } from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import adviceRoutes from './routes/adviceRoutes.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/advice', adviceRoutes);

// Home route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Advice API is running',
        endpoints: {
            users: {
                register: 'POST /api/users/register',
                login: 'POST /api/users/login'
            },
            advice: {
                random: 'GET /api/advice/random',
                byId: 'GET /api/advice/:id',
                search: 'GET /api/advice/search/:keyword',
                create: 'POST /api/advice',
                update: 'PUT /api/advice/:id',
                delete: 'DELETE /api/advice/:id'
            }
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: env.nodeEnv === 'development' ? err.message : undefined
    });
});

// Start server
const startServer = async () => {
    // Test database connection
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        console.error('❌ Cannot start server without database connection');
        process.exit(1);
    }
    
    app.listen(env.port, () => {
        console.log(`🚀 Server running on http://localhost:${env.port}`);
        console.log(`📝 Environment: ${env.nodeEnv}`);
        console.log(`🔐 JWT expires in: ${env.jwtExpiresIn}`);
    });
};

startServer();