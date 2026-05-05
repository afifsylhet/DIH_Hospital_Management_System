import express from 'express';
import { createInvoice, getAllInvoices, getInvoiceById, updateInvoice, deleteInvoice, addPayment, getInvoicesByPatient, updateDiscount } from '../controllers/invoiceController.js';
import authenticate from '../middleware/authenticate.js';
import isAdmin from '../middleware/isAdmin.js';

const router = express.Router();

// CRUD routes

router.use(authenticate);
router.post('/', createInvoice);
router.get('/', getAllInvoices);
router.get('/patient/:patientId', getInvoicesByPatient);
router.post('/:id/payment', addPayment);
router.post('/:id/discount', updateDiscount);
router.get('/:id', getInvoiceById);
router.put('/:id', isAdmin, updateInvoice);
router.delete('/:id', isAdmin, deleteInvoice);

export default router;
