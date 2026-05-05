const { contextBridge, ipcRenderer } = require('electron');

console.log(' Preload script is loading...');

contextBridge.exposeInMainWorld('electronAPI', {
    // Print functionality
    print: async (options = {}) => {
        try {
            console.log(' Preload: Invoking print-document IPC...', options);
            const result = await ipcRenderer.invoke('print-document', options);
            console.log(' Preload: Print result:', result);
            return result;
        } catch (error) {
            console.error(' Preload: Print error:', error);
            return { success: false, error: error.message };
        }
    },
    
    printToPDF: async (options = {}) => {
        try {
            console.log(' Preload: Invoking print-to-pdf IPC...', options);
            const result = await ipcRenderer.invoke('print-to-pdf', options);
            console.log(' Preload: PDF result:', result);
            return result;
        } catch (error) {
            console.error(' Preload: PDF error:', error);
            return { success: false, error: error.message };
        }
    },
    
    // Navigation listener for Electron menu
    onNavigate: (callback) => {
        const handler = (event, route) => callback(route);
        ipcRenderer.on('navigate', handler);
        // Return cleanup function
        return () => ipcRenderer.removeListener('navigate', handler);
    },
    
    // Logout listener for Electron menu
    onLogout: (callback) => {
        const handler = () => callback();
        ipcRenderer.on('logout', handler);
        // Return cleanup function
        return () => ipcRenderer.removeListener('logout', handler);
    }
});

console.log(' Preload script loaded successfully');
console.log(' electronAPI exposed to renderer process');
