

import Datastore from 'nedb';
import path from 'path';
import fs from 'fs';

// Intelligent database path detection for both development and production
function getDbPath() {
    // Check if USER_DATA_PATH environment variable is set (from main process)
    if (process.env.USER_DATA_PATH) {
        return process.env.USER_DATA_PATH;
    }

    // Try to detect if we're in a packaged environment
    const possiblePaths = [
        // Production: unpacked from asar
        process.resourcesPath ? path.join(process.resourcesPath, "app.asar.unpacked", "db") : null,
        // Production: in resources
        process.resourcesPath ? path.join(process.resourcesPath, "db") : null,
        // Development: relative to project root
        path.resolve("db"),
        // Development: relative to server location
        path.join(__dirname, "../../../db")
    ].filter(Boolean);

    for (const dbPath of possiblePaths) {
        if (fs.existsSync(dbPath)) {
            console.log(`✅ Found database directory: ${dbPath}`);
            return dbPath;
        }
    }

    // Fallback to default
    const fallback = path.resolve("./db");
    console.log(`⚠️ Using fallback database path: ${fallback}`);
    return fallback;
}

const userDataPath = getDbPath();

// Ensure database directory exists
if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
    console.log(`📁 Created database directory: ${userDataPath}`);
}

console.log('NeDB file:', path.join(userDataPath, 'users.db'));

const db = new Datastore({
    filename: path.join(userDataPath, 'users.db'),
    autoload: true
});

db.ensureIndex({ fieldName: 'email', unique: true }, function (err) {
    if (err) console.error('NeDB index error:', err);
});

export default db;