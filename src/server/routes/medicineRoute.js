import express from 'express';
import { createMedicine, getAllMedicines, getMedicineById, updateMedicine, deleteMedicine, getExpiredMedicines } from '../controllers/medicineController.js';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// CRUD routes

router.use(authenticate);
router.post('/', createMedicine);
router.get('/', getAllMedicines);
router.get('/expired', getExpiredMedicines);
router.get('/:id', getMedicineById);
router.put('/:id', isAdmin, updateMedicine);
router.delete('/:id', isAdmin, deleteMedicine);

export default router;
