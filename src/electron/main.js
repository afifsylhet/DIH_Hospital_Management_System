import { app, BrowserWindow, Menu, ipcMain, dialog } from "electron";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

console.log("🚀 Electron main process starting...");
console.log("📁 Current working directory:", process.cwd());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("🏠 __dirname:", __dirname);
const EXPRESS_PORT = 4050;

console.log("✅ Basic imports successful");

let mainWindow;
let expressServer;

const isDev = !app.isPackaged;
console.log(`🔧 Running in ${isDev ? 'development' : 'production'} mode`);
console.log("📦 app.isPackaged:", app.isPackaged);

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
    console.log("🚀 Starting Express server...");
    console.log("📦 app.isPackaged:", app.isPackaged);
    console.log("📁 process.resourcesPath:", process.resourcesPath);
    console.log("📁 app.getAppPath():", app.getAppPath());
    console.log("📁 __dirname:", __dirname);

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

        // CORS Configuration - match standalone server configuration
        const allowedOrigins = [
            'http://localhost:5173', // Vite dev server
            `http://localhost:${EXPRESS_PORT}`, // Electron embedded server
            'https://iridescent-scone-f2b866.netlify.app', // Netlify deployment
            'https://web.hospitalmanagementsystemforrtm.com' // Cloudflare tunnel
        ];

        // Debug incoming requests
        expressApp.use((req, res, next) => {
            console.log(`\n📥 ${req.method} ${req.url}`);
            console.log(`   Origin: ${req.headers.origin || 'no origin'}`);
            console.log(`   Host: ${req.headers.host}`);
            next();
        });

        // CORS middleware with proper origin handling
        expressApp.use(cors({
            origin: function (origin, callback) {
                // Allow requests with no origin (like Electron webview, mobile apps, curl, postman)
                if (!origin) {
                    console.log('   ⚠️ No origin - allowing');
                    return callback(null, true);
                }

                if (allowedOrigins.indexOf(origin) !== -1) {
                    console.log(`   ✅ CORS allowing origin: ${origin}`);
                    callback(null, true);
                } else {
                    console.log(`   ❌ CORS blocking origin: ${origin}`);
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
            exposedHeaders: ['Content-Range', 'X-Content-Range'],
            maxAge: 0, // No caching - match standalone server
            preflightContinue: false,
            optionsSuccessStatus: 204
        }));

        // Add no-cache headers for OPTIONS requests
        expressApp.use((req, res, next) => {
            if (req.method === 'OPTIONS') {
                res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                res.setHeader('Surrogate-Control', 'no-store');
            }
            next();
        });

        expressApp.use(express.json());
        expressApp.use(express.urlencoded({ extended: true }));

        // Serve static React files in production
        if (!isDev) {
            // Try multiple possible paths for the React build files
            const possibleStaticPaths = [
                path.join(__dirname, '..', '..', 'dist-react'),
                path.join(process.resourcesPath, 'app', 'dist-react'),
                path.join(process.resourcesPath, 'dist-react'),
                path.join(__dirname, '..', '..', '..', 'dist-react')
            ];

            let staticPath = null;
            for (const testPath of possibleStaticPaths) {
                if (fs.existsSync(testPath)) {
                    staticPath = testPath;
                    console.log(`✅ Found React static files at: ${staticPath}`);
                    break;
                } else {
                    console.log(`❌ React static files not found at: ${testPath}`);
                }
            }

            if (staticPath) {
                expressApp.use(express.static(staticPath));

                // Handle React Router - serve index.html for all non-API routes
                expressApp.get('/', (req, res) => {
                    console.log(`🏠 Serving React app for route: ${req.path}`);
                    res.sendFile(path.join(staticPath, 'index.html'));
                });

                // Catch-all route for React Router (must be last)
                expressApp.use((req, res, next) => {
                    // Skip API routes - let them fall through to 404 handler
                    if (req.path.startsWith('/api')) {
                        return next();
                    }
                    console.log(`🏠 Serving React app for route: ${req.path}`);
                    res.sendFile(path.join(staticPath, 'index.html'));
                });
            } else {
                console.error('❌ Could not find React static files in any expected location');
                console.log('Available paths checked:', possibleStaticPaths);
                console.log('Current __dirname:', __dirname);
                console.log('process.resourcesPath:', process.resourcesPath);

                // Fallback: serve a basic HTML response  
                expressApp.use((req, res, next) => {
                    if (req.path.startsWith('/api')) {
                        return next();
                    }
                    res.send(`
                        <!DOCTYPE html>
                        <html>
                        <head><title>React App Loading Error</title></head>
                        <body>
                            <h1>React App Could Not Load</h1>
                            <p>Static files not found. Please check the build configuration.</p>
                            <p>Paths checked: ${possibleStaticPaths.join(', ')}</p>
                        </body>
                        </html>
                    `);
                });
            }
        }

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

        // Load your application routes
        try {
            console.log(`Loading routes for ${isDev ? 'development' : 'production'} mode...`);

            // Determine the correct path to server directory
            let serverPath;
            if (isDev) {
                serverPath = path.resolve(__dirname, '..', 'server');
            } else {
                // Try multiple possible paths for production/installed versions (no asar)
                const possiblePaths = [
                    path.join(process.resourcesPath, 'app', 'src', 'server'),
                    path.join(process.resourcesPath, 'app.asar.unpacked', 'src', 'server'),
                    path.join(__dirname, '..', 'server'),
                    path.join(__dirname, '..', '..', 'src', 'server'),
                ];

                for (const p of possiblePaths) {
                    const exists = fs.existsSync(p);
                    console.log(`Checking path: ${p} - exists: ${exists}`);
                    if (exists) {
                        serverPath = p;
                        break;
                    }
                }

                if (!serverPath) {
                    console.error('❌ Could not find server directory in any expected location');
                    console.log('Available paths checked:', possiblePaths);
                    console.log('process.resourcesPath:', process.resourcesPath);
                    console.log('__dirname:', __dirname);
                    console.log('app.getAppPath():', app.getAppPath());
                    throw new Error('Server directory not found');
                }
            }

            console.log(`✅ Server path found: ${serverPath}`);

            // Convert to file URL for import (handle Windows paths properly)
            const normalizedPath = serverPath.replace(/\\/g, '/');
            const serverUrl = normalizedPath.startsWith('/') ?
                `file://${normalizedPath}` :
                `file:///${normalizedPath}`;

            console.log(`Server URL: ${serverUrl}`);

            // Import your existing routes using file URLs
            const authRoute = (await import(`${serverUrl}/routes/authRoute.js`)).default;
            const patientRoute = (await import(`${serverUrl}/routes/patientRoute.js`)).default;
            const medicineRoute = (await import(`${serverUrl}/routes/medicineRoute.js`)).default;
            const invoiceRoute = (await import(`${serverUrl}/routes/invoiceRoute.js`)).default;
            const labtestRoute = (await import(`${serverUrl}/routes/labtestRoutes.js`)).default;
            const incomeRoute = (await import(`${serverUrl}/routes/incomeRoute.js`)).default;
            const expenseRoute = (await import(`${serverUrl}/routes/expenseRoute.js`)).default;
            const adminRoute = (await import(`${serverUrl}/routes/adminRoute.js`)).default;

            // Use the routes (matching server/app.js configuration)
            expressApp.use('/api/auth', authRoute);
            expressApp.use('/api/patients', patientRoute);
            expressApp.use('/api/medicines', medicineRoute);
            expressApp.use('/api/invoices', invoiceRoute);
            expressApp.use('/api', labtestRoute);  // Note: labtests are mounted at /api
            expressApp.use('/api/incomes', incomeRoute);  // Note: incomes not income
            expressApp.use('/api/expenses', expenseRoute);
            expressApp.use('/api/admin', adminRoute);

            console.log('✅ All routes loaded successfully');
        } catch (routeError) {
            console.error('❌ Error loading routes:', routeError);
            console.error('Error details:', {
                message: routeError.message,
                stack: routeError.stack,
                isDev: isDev,
            });
            console.log('⚠️ Server will run with basic endpoints only');

            // Fallback test endpoints
            expressApp.get('/api/test', (req, res) => {
                res.json({
                    message: 'API is working (fallback mode)!',
                    timestamp: new Date(),
                    error: 'Some routes failed to load',
                    isDev: isDev,
                    errorMessage: routeError.message
                });
            });
        }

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
                // Bind to localhost for security in Electron apps
                // Use 0.0.0.0 only if you need external access (not typical for Electron)
                const host = isDev ? '0.0.0.0' : 'localhost';
                const server = expressApp.listen(port, host, () => {
                    console.log(`✅ Express server is running on http://localhost:${port}`);
                    console.log(`✅ Server bound to: ${host}:${port}`);
                    console.log(`✅ Health check: http://localhost:${port}/api/health`);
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
    // Prevent multiple windows - if mainWindow already exists, focus it instead
    if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
        return;
    }

    // Create the browser window.
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,  // Disable sandbox to fix preload loading issue
        },
    });

    // and load the index.html of the app.
    const startUrl = isDev
        ? "http://localhost:5173"
        : `http://localhost:${EXPRESS_PORT}`;  // Serve React app from Express server

    console.log(`📱 Loading React app from: ${startUrl}`);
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
                {
                    label: "Home",
                    click: () => {
                        console.log("🏠 Menu: Home clicked");
                        mainWindow?.webContents.send("navigate", "/");
                    }
                },
                {
                    label: "Login",
                    click: () => {
                        console.log("🔐 Menu: Login clicked");
                        mainWindow?.webContents.send("navigate", "/login");
                    }
                },
                {
                    label: "Register",
                    click: () => {
                        console.log("📝 Menu: Register clicked");
                        mainWindow?.webContents.send("navigate", "/register");
                    }
                },
                {
                    label: "Reset Password",
                    click: () => {
                        console.log("🔄 Menu: Reset Password clicked");
                        mainWindow?.webContents.send("navigate", "/request-reset-password");
                    }
                },
                {
                    label: "Profile",
                    click: () => {
                        console.log("👤 Menu: Profile clicked");
                        mainWindow?.webContents.send("navigate", "/profile");
                    }
                },
                {
                    label: "Logout",
                    click: () => {
                        console.log("🚪 Menu: Logout clicked");
                        mainWindow?.webContents.send("logout");
                    }
                },
                { type: "separator" },
                {
                    label: "Exit",
                    click: () => {
                        console.log("🚪 Menu: Exit clicked");
                        app.quit();
                    }
                },
            ],
        },
        {
            label: "Insert",
            submenu: [
                {
                    label: "New Invoice",
                    click: () => {
                        console.log("📄 Menu: New Invoice clicked");
                        mainWindow?.webContents.send("navigate", "/billing/new-invoice");
                    }
                },
                {
                    label: "New Expense",
                    click: () => {
                        console.log("💸 Menu: New Expense clicked");
                        mainWindow?.webContents.send("navigate", "/expenses/create");
                    }
                },
                {
                    label: "New Patient",
                    click: () => {
                        console.log("🏥 Menu: New Patient clicked");
                        mainWindow?.webContents.send("navigate", "/patients/create");
                    }
                },
                {
                    label: "New Medicine",
                    click: () => {
                        console.log("💊 Menu: New Medicine clicked");
                        mainWindow?.webContents.send("navigate", "/medicines/new");
                    }
                },
                {
                    label: "New Lab Test",
                    click: () => {
                        console.log("🧪 Menu: New Lab Test clicked");
                        mainWindow?.webContents.send("navigate", "/labtests/new");
                    }
                },
            ],
        },
        {
            label: "Service",
            submenu: [
                {
                    label: "All Invoice",
                    click: () => {
                        console.log("📋 Menu: All Invoice clicked");
                        mainWindow?.webContents.send("navigate", "/invoices");
                    }
                },
                {
                    label: "All Expense",
                    click: () => {
                        console.log("📊 Menu: All Expense clicked");
                        mainWindow?.webContents.send("navigate", "/expenses");
                    }
                },
                {
                    label: "All Income",
                    click: () => {
                        console.log("💰 Menu: All Income clicked");
                        mainWindow?.webContents.send("navigate", "/incomes");
                    }
                },
                {
                    label: "All Patient",
                    click: () => {
                        console.log("👥 Menu: All Patient clicked");
                        mainWindow?.webContents.send("navigate", "/patients");
                    }
                },
                {
                    label: "All Medicine",
                    click: () => {
                        console.log("💊 Menu: All Medicine clicked");
                        mainWindow?.webContents.send("navigate", "/medicines");
                    }
                },
                {
                    label: "All Lab Test",
                    click: () => {
                        console.log("🧪 Menu: All Lab Test clicked");
                        mainWindow?.webContents.send("navigate", "/labtests");
                    }
                },
                {
                    label: "Expired Medicine",
                    click: () => {
                        console.log("⚠️ Menu: Expired Medicine clicked");
                        mainWindow?.webContents.send("navigate", "/medicines/expired");
                    }
                },
            ],
        },
        {
            label: "Admin",
            submenu: [
                {
                    label: "Make Admin",
                    click: () => {
                        console.log("👑 Menu: Make Admin clicked");
                        mainWindow?.webContents.send("navigate", "/admin");
                    }
                },
                {
                    label: "Profit & Loss Report",
                    click: () => {
                        console.log("📈 Menu: Profit & Loss Report clicked");
                        mainWindow?.webContents.send("navigate", "/profit-loss");
                    }
                },
            ],
        },
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
    console.log("✅ Electron application menu has been set up successfully");
}

// ---------------------------
// IPC Handlers for Print Functionality
// ---------------------------

// Handle print request with native OS print dialog (includes preview)
ipcMain.handle("print-document", async (event, options = {}) => {
    console.log("🖨️ Print request received with options:", options);

    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) {
        console.error("❌ No window found for print request");
        return { success: false, error: "No window found" };
    }

    const printOptions = {
        silent: false,  // Show OS print dialog WITH preview
        printBackground: true,
        color: true,
        margins: {
            marginType: "none"  // No margins - full page
        },
        landscape: options?.landscape || false,
        scaleFactor: 100,
        pageSize: options?.pageSize || "A4",
        ...options
    };

    try {
        console.log("📄 Opening print dialog...");
        await win.webContents.print(printOptions);
        console.log("✅ Print completed successfully");
        return { success: true };
    } catch (err) {
        console.error("❌ Print failed:", err);
        return { success: false, error: err.message };
    }
});

// Handle print to PDF request
ipcMain.handle("print-to-pdf", async (event, options = {}) => {
    console.log("📄 Print to PDF request received with options:", options);

    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) {
        console.error("❌ No window found for PDF request");
        return { success: false, error: "No window found" };
    }

    // Show save dialog
    const { filePath, canceled } = await dialog.showSaveDialog(win, {
        title: "Save PDF",
        defaultPath: options?.filename || "document.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
        properties: ["createDirectory", "showOverwriteConfirmation"]
    });

    if (canceled || !filePath) {
        console.log("📄 PDF save canceled by user");
        return { success: false, canceled: true };
    }

    // Wait a moment for images and content to fully load
    await new Promise(resolve => setTimeout(resolve, 100));

    const pdfOptions = {
        marginsType: 0,  // No margins
        printBackground: true,
        printSelectionOnly: false,
        landscape: options?.landscape || false,
        pageSize: options?.pageSize || "A4",
        preferCSSPageSize: false,
        displayHeaderFooter: false,
        ...options
    };

    try {
        console.log(`📄 Generating PDF with options:`, pdfOptions);
        const data = await win.webContents.printToPDF(pdfOptions);

        if (!data || data.length === 0) {
            console.error("❌ PDF data is empty");
            return { success: false, error: "Generated PDF is empty" };
        }

        fs.writeFileSync(filePath, data);
        console.log(`✅ PDF saved successfully (${data.length} bytes)`);
        return { success: true, filePath };
    } catch (err) {
        console.error("❌ PDF generation failed:", err);
        return { success: false, error: err.message };
    }
});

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