import express from 'express';
import { createLabTest, getLabTests, getLabTestById, updateLabTest, deleteLabTest } from '../controllers/labtestController.js';

const router = express.Router();

router.post('/labtests', createLabTest);
router.get('/labtests', getLabTests);
router.get('/labtests/:id', getLabTestById);
router.put('/labtests/:id', updateLabTest);
router.delete('/labtests/:id', deleteLabTest);

export default router;
