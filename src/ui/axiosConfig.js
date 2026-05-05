import axios from "axios";

// Detect if running in Electron - multiple reliable checks
const isElectron =
    // Check if loaded from file:// protocol (Electron production)
    window.location.protocol === 'file:' ||
    // Check for Electron API
    window.electronAPI !== undefined ||
    // Check for Electron process
    window.process?.type === 'renderer' ||
    // Check user agent
    navigator.userAgent.toLowerCase().includes('electron');

// Use environment variable or fallback to production URL
// In Electron, always use local embedded server
// In web browser, use localhost for dev or Cloudflare tunnel for production
const baseURL = import.meta.env.VITE_API_URL ||
    (isElectron
        ? "http://localhost:4050"  // Electron: embedded server
        : (window.location.hostname === 'localhost'
            ? "http://localhost:4050"  // Web dev: local server
            : "https://web.hospitalmanagementsystemforrtm.com")); // Web production: Cloudflare tunnel

console.log('🔧 Window protocol:', window.location.protocol);
console.log('🔧 Running in Electron:', isElectron);
console.log('🔧 Axios baseURL:', baseURL);

const instance = axios.create({
    baseURL: baseURL,
    withCredentials: true,
});

// Add a request interceptor to always attach the token
instance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers = config.headers || {};
            config.headers["Authorization"] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle 401 errors
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear invalid token
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            // Redirect to login page
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default instance;
