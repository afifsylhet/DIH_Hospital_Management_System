


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'medicine.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'medicine.db'), autoload: true });

db.ensureIndex({ fieldName: 'name', unique: true });
// Schema (for reference):
// name: string (required)
// purchasePrice: number (required)
// salePrice: number (required)
// quantity: number (required)
// expiryDate: Date
// createdAt: Date (default: now)

export default db;
