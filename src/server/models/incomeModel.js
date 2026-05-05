


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'income.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'income.db'), autoload: true });

db.ensureIndex({ fieldName: 'category', sparse: true });
// Schema (for reference):
// category: string (required)
// amount: number (required)
// price: number (totalPrice from invoice item)
// remarks: string (optional, required for 'Others Fee/Charge')
// date: Date (default: now)
// linkedInvoiceId: string (reference to invoice)
// discount: number (proportional discount applied to this income item)
// adjustedAmount: number (price - discount)
// discountPercentage: string (percentage of discount applied)

export default db;
