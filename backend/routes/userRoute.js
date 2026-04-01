import express from 'express';
import { createUser, login } from '../controllers/userController.js';

const router = express.Router();

// Public routes
router.post('/register', createUser);
router.post('/login', login);

export default router;