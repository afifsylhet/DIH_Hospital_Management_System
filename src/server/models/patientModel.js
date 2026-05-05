


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'patient.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'patient.db'), autoload: true });

// Schema (for reference):
// name: string (required, min 2, max 50)
// phone: string (required, min 10, max 15)
// email: string (optional, valid email)
// age: number (optional, positive)
// gender: string (optional, male/female/other)
// address: string (optional)
// admissionDate: date (optional)
// dischargeDate: date (optional)
// createdAt: date (default: now)
// invoices: array of objects (optional) - stores invoice history with payment details
//   Each invoice object: {
//     invoiceId: string (invoice _id)
//     invoiceNo: string
//     grandTotal: number
//     discount: number (optional, default 0)
//     payableAmount: number (grandTotal - discount)
//     date: date
//     payments: array of payment objects [{
//       amountPaid: number
//       collectorName: string
//       collectionDate: date
//       paymentMethod: string (optional)
//       remarks: string (optional)
//     }]
//     totalPaid: number (sum of all payments)
//     balance: number (payableAmount - totalPaid)
//   }

export default db;
