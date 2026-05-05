

import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';

const userDataPath = process.env.USER_DATA_PATH || path.resolve('./db');
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
}
console.log('NeDB file:', path.join(userDataPath, 'users.db'));
const db = new Datastore({ filename: path.join(userDataPath, 'users.db'), autoload: true });

db.ensureIndex({ fieldName: 'email', unique: true }, function (err) {
    if (err) console.error('NeDB index error:', err);
});

export default db;
