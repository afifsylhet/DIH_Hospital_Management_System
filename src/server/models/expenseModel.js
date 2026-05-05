


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'expense.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'expense.db'), autoload: true });

// Schema (for reference):
// category: string (required)
// amount: number (required)
// details: string (required)
// remarks: string (optional, required for 'Other Cost')
// date: Date (default: now)

export default db;
