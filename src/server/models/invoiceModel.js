


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'invoice.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'invoice.db'), autoload: true });

// Schema (for reference):
// patient: { name, phone, admissionId }
// patientId: string (reference to patient._id)
// incomeItems: [ { category, amount, remarks, linkedIncomeId } ]
// totalAmount: number
// date: Date
// payments: array of payment objects [{
//   amountPaid: number
//   collectorName: string
//   collectionDate: date
//   paymentMethod: string (optional)
//   remarks: string (optional)
// }]
// grandTotal: number (sum of all incomeItems)
// discount: number (optional, default 0)
// payableAmount: number (grandTotal - discount)
// totalPaid: number (calculated sum of all payments)
// balance: number (payableAmount - totalPaid)

export default db;
