import express from 'express';
import cors from 'cors';
import passport from './config/passport.js';

import authRoutes from './routes/authRoute.js';
import incomeRoutes from './routes/incomeRoute.js';
import medicineRoutes from './routes/medicineRoute.js';
import expenseRoutes from './routes/expenseRoute.js';
import patientRoutes from './routes/patientRoute.js';
import adminRoutes from './routes/adminRoute.js';
import invoiceRoutes from './routes/invoiceRoute.js';
import labtestRoutes from './routes/labtestRoutes.js';

const app = express();

// CORS Configuration
const allowedOrigins = [
    'http://localhost:5173',
    'https://iridescent-scone-f2b866.netlify.app',
    'https://web.hospitalmanagementsystemforrtm.com'
];

// Debug incoming requests
app.use((req, res, next) => {
    console.log(`\n📥 ${req.method} ${req.url}`);
    console.log(`   Origin: ${req.headers.origin || 'no origin'}`);
    console.log(`   Host: ${req.headers.host}`);
    next();
});

// CORS middleware with proper origin handling
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, postman)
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
    maxAge: 0, // CHANGED: No caching - forces Cloudflare to always forward to server
    preflightContinue: false,
    optionsSuccessStatus: 204
}));

// Add no-cache headers for OPTIONS requests to prevent Cloudflare caching
app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store');
    }
    next();
});

// Log response headers being sent
app.use((req, res, next) => {
    const originalSend = res.send;
    res.send = function (data) {
        console.log(`📤 Response for ${req.method} ${req.url}:`);
        console.log(`   Access-Control-Allow-Origin: ${res.getHeader('Access-Control-Allow-Origin')}`);
        console.log(`   Access-Control-Allow-Credentials: ${res.getHeader('Access-Control-Allow-Credentials')}`);
        return originalSend.call(this, data);
    };
    next();
});// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Sample route
app.get('/', (req, res) => {
    res.send('Hello, World!');
});

// Test CORS endpoint
app.get('/api/test-cors', (req, res) => {
    res.json({
        success: true,
        message: 'CORS is working!',
        origin: req.headers.origin,
        timestamp: new Date().toISOString()
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/incomes', incomeRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api', labtestRoutes);

export default app;