import express from 'express';
import { createExpense, getAllExpenses, getExpenseById, updateExpense, deleteExpense } from '../controllers/expenseController.js';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

router.use(authenticate);
router.post('/', createExpense);
router.get('/', getAllExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', isAdmin, updateExpense);
router.delete('/:id', isAdmin, deleteExpense);

export default router;
