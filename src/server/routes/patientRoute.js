import express from 'express';
import { createPatient, getAllPatients, getPatientById, updatePatient, deletePatient, searchPatients } from '../controllers/patientController.js';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

router.use(authenticate);
router.post('/', createPatient);
router.get('/search', searchPatients);
router.get('/', getAllPatients);
router.get('/:id', getPatientById);
router.put('/:id', isAdmin, updatePatient);
router.delete('/:id', isAdmin, deletePatient);

export default router;
