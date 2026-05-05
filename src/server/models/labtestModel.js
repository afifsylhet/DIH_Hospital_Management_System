


import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'labtest.db'));
const labtestDB = new Datastore({ filename: path.join(userDataPath, 'labtest.db'), autoload: true });

export default labtestDB;
