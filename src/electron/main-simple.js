import { app, BrowserWindow, Menu } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EXPRESS_PORT = 4050;

let mainWindow;
let expressServer;

const isDev = !app.isPackaged;

// Add this block to prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', (event, commandLine, workingDirectory) => {
        // Someone tried to run a second instance, we should focus our window.
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    // This method will be called when Electron has finished
    // initialization and is ready to create browser windows.
    // Some APIs can only be used after this event occurs.
    app.whenReady().then(() => {
        startExpress(); // Start the server once
        createWindow();

        app.on("activate", function () {
            // On macOS it's common to re-create a window in the app when the
            // dock icon is clicked and there are no other windows open.
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
    });
}

// ---------------------------
// Start Express server
// ---------------------------
async function startExpress() {
    console.log("Starting Express server...");

    // Use app.getPath('userData') for persistent database storage
    const dbPath = app.isPackaged
        ? path.join(app.getPath('userData'), "db")
        : path.resolve(__dirname, "..", "..", "db");

    console.log(`Database path: ${dbPath}`);

    // Ensure database directory exists
    if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
        console.log(`Created database directory: ${dbPath}`);
    }

    // Copy initial database files if they don't exist
    if (app.isPackaged) {
        const sourceDbPath = path.join(process.resourcesPath, "app.asar.unpacked", "db");
        if (fs.existsSync(sourceDbPath)) {
            const dbFiles = fs.readdirSync(sourceDbPath);
            dbFiles.forEach(file => {
                const sourceFile = path.join(sourceDbPath, file);
                const targetFile = path.join(dbPath, file);
                if (!fs.existsSync(targetFile)) {
                    fs.copyFileSync(sourceFile, targetFile);
                    console.log(`Copied database file: ${file}`);
                }
            });
        }
    }

    // Set environment variables for the server
    process.env.USER_DATA_PATH = dbPath;
    process.env.NODE_ENV = app.isPackaged ? "production" : "development";

    try {
        // Import Express and create a simple server
        const express = (await import('express')).default;
        const cors = (await import('cors')).default;

        const expressApp = express();

        // Basic middleware
        expressApp.use(cors());
        expressApp.use(express.json());
        expressApp.use(express.urlencoded({ extended: true }));

        // Health check endpoint
        expressApp.get('/api/health', (req, res) => {
            res.json({
                status: 'OK',
                message: 'Server is running',
                port: EXPRESS_PORT,
                environment: process.env.NODE_ENV,
                timestamp: new Date().toISOString()
            });
        });

        // API endpoints - simple test endpoints for now
        expressApp.get('/api/test', (req, res) => {
            res.json({ message: 'API is working!', timestamp: new Date() });
        });

        expressApp.get('/api/patients', (req, res) => {
            res.json({
                patients: [],
                message: 'Patients endpoint working',
                dbPath: process.env.USER_DATA_PATH
            });
        });

        // Handle 404s
        expressApp.use((req, res) => {
            res.status(404).json({
                error: 'Not Found',
                path: req.path,
                message: 'API endpoint not found'
            });
        });

        // Start the server with error handling
        function startServerOnPort(port) {
            return new Promise((resolve, reject) => {
                const server = expressApp.listen(port, () => {
                    console.log(`✅ Express server is running on http://localhost:${port}`);
                    console.log(`✅ Health check: http://localhost:${port}/api/health`);
                    console.log(`✅ Test endpoint: http://localhost:${port}/api/test`);
                    expressServer = server;
                    resolve(server);
                });

                server.on('error', (err) => {
                    if (err.code === 'EADDRINUSE') {
                        console.log(`Port ${port} is in use, trying port ${port + 1}`);
                        startServerOnPort(port + 1).then(resolve).catch(reject);
                    } else {
                        console.error('Server error:', err);
                        reject(err);
                    }
                });
            });
        }

        await startServerOnPort(EXPRESS_PORT);

    } catch (error) {
        console.error('❌ Failed to start Express server:', error);
    }
}

// ---------------------------
// Create Electron window
// ---------------------------
function createWindow() {
    // Create the browser window.
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    // and load the index.html of the app.
    const startUrl = isDev
        ? "http://localhost:5173"
        : `file://${path.join(__dirname, "../../dist-react/index.html")}`;

    mainWindow.loadURL(startUrl);
    // Open the DevTools.
    if (isDev) {
        mainWindow.webContents.openDevTools();
    }

    // ---------------------------
    // Menu
    // ---------------------------
    const menuTemplate = [
        {
            label: "File",
            submenu: [
                { role: "reload" },
                { role: "quit" },
            ],
        },
        {
            label: "View",
            submenu: [
                { role: "toggleDevTools" },
                { type: "separator" },
                { role: "resetZoom" },
                { role: "zoomIn" },
                { role: "zoomOut" },
                { type: "separator" },
                { role: "togglefullscreen" },
            ],
        },
        {
            label: "Help",
            submenu: [
                {
                    label: "About",
                    click: () => {
                        const aboutWin = new BrowserWindow({
                            width: 400,
                            height: 300,
                            title: "About",
                            modal: true,
                            parent: mainWindow,
                        });
                        aboutWin.loadURL(
                            "data:text/html,<h2>Hospital Management System</h2><p>Built with Electron + Express</p>"
                        );
                    },
                },
            ],
        },
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
}

// ---------------------------
// App lifecycle
// ---------------------------
app.on("ready", createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
    // Close the express server
    if (expressServer) {
        console.log("Closing Express server...");
        expressServer.close();
    }
});

app.on("activate", () => {
    if (mainWindow === null) createWindow();
});