# Dr. Irshad Ali Hospital Management System

A comprehensive Hospital Management System (HMS) for managing patient records, invoices, medicines, lab tests, expenses, and income operations for Dr. Irshad Ali Hospital.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Patient Management**: Add, update, and manage patient records
- **Invoice Management**: Create and track patient invoices
- **Medicine Management**: Manage medicines inventory with expiration tracking
- **Lab Tests**: Record and manage lab test results
- **Expense & Income Tracking**: Track hospital expenses and income
- **Admin Dashboard**: Comprehensive admin panel with user management
- **Authentication**: Secure login with JWT-based authentication
- **Responsive UI**: Mobile and desktop responsive design
- **Print Functionality**: Print invoices and reports

## Tech Stack

### Frontend
- **React 18** with Vite
- **CSS3** for styling
- **Axios** for API calls
- **Electron** for desktop application

### Backend
- **Node.js** with Express.js
- **MongoDB** for database
- **JWT** for authentication
- **Passport.js** for authentication strategies

### Tools & Libraries
- **ESLint** for code quality
- **Nodemailer** for email notifications

## Prerequisites

- **Node.js** (v14 or higher)
- **npm** or **yarn** package manager
- **MongoDB** connection (local or cloud - MongoDB Atlas)
- **Git** for version control

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Dr_Irshad_Ali_Hospital
```

### 2. Install Dependencies

Install both frontend and backend dependencies:

```bash
# Install backend dependencies
cd src/server
npm install
cd ../..

# Install frontend dependencies
cd src/ui
npm install
cd ../..

# Or from root if configured
npm install
```

## Configuration

### Backend Configuration

1. Create a `.env` file in `src/server` directory:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your_jwt_secret_key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
NODE_ENV=development
```

2. Update database configuration in `src/server/config/db.js` if needed

### Frontend Configuration

1. Create a `.env` file in `src/ui` directory (if needed):

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

#### Terminal 1 - Start Backend Server

```bash
cd src/server
npm run dev
# Server runs on http://localhost:5000
```

#### Terminal 2 - Start Frontend Development Server

```bash
cd src/ui
npm run dev
# Frontend runs on http://localhost:5173
```

### Production Build

```bash
# Build frontend
cd src/ui
npm run build

# Build backend (if applicable)
cd src/server
npm run build
```

### Desktop Application (Electron)

```bash
npm run electron-dev   # Development mode
npm run electron-build # Build executable
```

## Project Structure

```
src/
├── server/                 # Backend Express application
│   ├── config/            # Database and authentication config
│   ├── controllers/       # Business logic controllers
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── middleware/        # Custom middleware
│   ├── validators/       # Input validators
│   ├── utils/            # Utility functions
│   └── app.js            # Express app setup
│
├── ui/                    # Frontend React application
│   ├── components/        # Reusable React components
│   ├── pages/            # Page components
│   ├── assets/           # Images, fonts, etc.
│   ├── utils/            # Utility functions
│   ├── App.jsx           # Root component
│   └── main.jsx          # React entry point
│
└── electron/             # Electron main process
    ├── main.js           # Electron main process
    └── preload.cjs       # Preload script
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Patients
- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Invoices
- `GET /api/invoices` - Get all invoices
- `POST /api/invoices` - Create new invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice

### Medicines
- `GET /api/medicines` - Get all medicines
- `POST /api/medicines` - Add new medicine
- `GET /api/medicines/expired` - Get expired medicines

### Lab Tests
- `GET /api/labtests` - Get all lab tests
- `POST /api/labtests` - Create lab test record

### Expenses & Income
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create expense record
- `GET /api/income` - Get all income records
- `POST /api/income` - Record income

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id` - Update user role

## Contributing

1. Create a feature branch: `git checkout -b feature/YourFeature`
2. Commit changes: `git commit -m 'Add YourFeature'`
3. Push to branch: `git push origin feature/YourFeature`
4. Submit a pull request

## License

This project is proprietary software for Dr. Irshad Ali Hospital. All rights reserved.
