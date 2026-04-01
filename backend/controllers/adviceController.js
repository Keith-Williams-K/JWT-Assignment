import pool from '../config/db.js';

// Get random advice
export const getRandomAdvice = async (req, res) => {
    try {
        const [advice] = await pool.query(
            'SELECT id, advice_description FROM advice ORDER BY RAND() LIMIT 1'
        );
        
        if (advice.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No advice found'
            });
        }
        
        return res.status(200).json({
            success: true,
            data: advice[0]
        });
        
    } catch (error) {
        console.error('Get random advice error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get advice by ID
export const getAdviceById = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid advice ID'
            });
        }
        
        const [advice] = await pool.query(
            `SELECT a.id, a.advice_description, a.created_at, a.updated_at,
                    u1.fullname as created_by, u2.fullname as updated_by
             FROM advice a
             LEFT JOIN users u1 ON a.created_by = u1.id
             LEFT JOIN users u2 ON a.updated_by = u2.id
             WHERE a.id = ?`,
            [id]
        );
        
        if (advice.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Advice with ID ${id} not found`
            });
        }
        
        return res.status(200).json({
            success: true,
            data: advice[0]
        });
        
    } catch (error) {
        console.error('Get advice by ID error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Search advice by keyword
export const searchAdvice = async (req, res) => {
    try {
        const { keyword } = req.params;
        
        if (!keyword?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Search keyword is required'
            });
        }
        
        const [advice] = await pool.query(
            `SELECT a.id, a.advice_description, a.created_at,
                    u.fullname as created_by
             FROM advice a
             LEFT JOIN users u ON a.created_by = u.id
             WHERE a.advice_description LIKE ?
             ORDER BY a.created_at DESC`,
            [`%${keyword.trim()}%`]
        );
        
        return res.status(200).json({
            success: true,
            count: advice.length,
            data: advice
        });
        
    } catch (error) {
        console.error('Search advice error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Create new advice
export const createAdvice = async (req, res) => {
    try {
        const { advice_description } = req.body;
        const userId = req.user.id;
        
        if (!advice_description?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Advice description is required'
            });
        }
        
        const [result] = await pool.query(
            'INSERT INTO advice (advice_description, created_by, updated_by) VALUES (?, ?, ?)',
            [advice_description.trim(), userId, userId]
        );
        
        // Get the created advice
        const [newAdvice] = await pool.query(
            `SELECT a.id, a.advice_description, a.created_at,
                    u.fullname as created_by
             FROM advice a
             LEFT JOIN users u ON a.created_by = u.id
             WHERE a.id = ?`,
            [result.insertId]
        );
        
        return res.status(201).json({
            success: true,
            message: 'Advice created successfully',
            data: newAdvice[0]
        });
        
    } catch (error) {
        console.error('Create advice error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update advice
export const updateAdvice = async (req, res) => {
    try {
        const { id } = req.params;
        const { advice_description } = req.body;
        const userId = req.user.id;
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid advice ID'
            });
        }
        
        if (!advice_description?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Advice description is required'
            });
        }
        
        // Check if advice exists
        const [existingAdvice] = await pool.query(
            'SELECT id FROM advice WHERE id = ?',
            [id]
        );
        
        if (existingAdvice.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Advice with ID ${id} not found`
            });
        }
        
        // Update advice
        await pool.query(
            'UPDATE advice SET advice_description = ?, updated_by = ? WHERE id = ?',
            [advice_description.trim(), userId, id]
        );
        
        // Get updated advice
        const [updatedAdvice] = await pool.query(
            `SELECT a.id, a.advice_description, a.created_at, a.updated_at,
                    u1.fullname as created_by, u2.fullname as updated_by
             FROM advice a
             LEFT JOIN users u1 ON a.created_by = u1.id
             LEFT JOIN users u2 ON a.updated_by = u2.id
             WHERE a.id = ?`,
            [id]
        );
        
        return res.status(200).json({
            success: true,
            message: 'Advice updated successfully',
            data: updatedAdvice[0]
        });
        
    } catch (error) {
        console.error('Update advice error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete advice
export const deleteAdvice = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid advice ID'
            });
        }
        
        // Check if advice exists
        const [existingAdvice] = await pool.query(
            'SELECT id, advice_description FROM advice WHERE id = ?',
            [id]
        );
        
        if (existingAdvice.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Advice with ID ${id} not found`
            });
        }
        
        // Delete advice
        await pool.query('DELETE FROM advice WHERE id = ?', [id]);
        
        return res.status(200).json({
            success: true,
            message: 'Advice deleted successfully',
            data: {
                id: parseInt(id),
                description: existingAdvice[0].advice_description
            }
        });
        
    } catch (error) {
        console.error('Delete advice error:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};