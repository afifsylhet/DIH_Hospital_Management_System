import express from 'express';
import { createIncome, getAllIncomes, getIncomeById, updateIncome, deleteIncome } from '../controllers/incomeController.js';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// CRUD routes

router.use(authenticate);
router.post('/', createIncome);
router.get('/', getAllIncomes);
router.get('/:id', getIncomeById);
router.put('/:id', isAdmin, updateIncome);
router.delete('/:id', isAdmin, deleteIncome);

export default router;
