import express from 'express';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';
import { getAllUsers, deleteUser, upgradeUserToAdmin } from '../controllers/adminController.js';
const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate, isAdmin);
router.get('/users', getAllUsers);
// Remove a user (cannot delete admin users)
router.delete('/user/:id', deleteUser);

// Upgrade a user to admin
router.put('/user/:id/upgrade', upgradeUserToAdmin);

export default router;
