import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
    getRandomAdvice,
    getAdviceById,
    searchAdvice,
    createAdvice,
    updateAdvice,
    deleteAdvice
} from '../controllers/adviceController.js';

const router = express.Router();

// All advice routes are protected
router.get('/random', authenticateToken, getRandomAdvice);
router.get('/:id', authenticateToken, getAdviceById);
router.get('/search/:keyword', authenticateToken, searchAdvice);
router.post('/', authenticateToken, createAdvice);
router.put('/:id', authenticateToken, updateAdvice);
router.delete('/:id', authenticateToken, deleteAdvice);

export default router;