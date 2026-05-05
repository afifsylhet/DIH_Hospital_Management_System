import React from 'react';

/**
 * HamburgerMenuDemo Component
 * A visual guide and testing component for the responsive hamburger menu
 * This component can be temporarily added to any route to test the menu behavior
 */
export default function HamburgerMenuDemo() {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-navy mb-6">
                🍔 Responsive Hamburger Menu Demo
            </h1>

            <div className="bg-gray-light rounded-lg p-6 mb-6">
                <h2 className="text-2xl font-semibold text-navy mb-4">
                    Features Overview
                </h2>
                <ul className="space-y-3">
                    <li className="flex items-start">
                        <span className="text-green text-xl mr-3">✓</span>
                        <span className="text-gray-dark">
                            <strong>Desktop Mode (≥1024px):</strong> Sidebar is always visible, no hamburger button
                        </span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-green text-xl mr-3">✓</span>
                        <span className="text-gray-dark">
                            <strong>Mobile Mode (&lt;1024px):</strong> Sidebar hidden, hamburger button in top-left
                        </span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-green text-xl mr-3">✓</span>
                        <span className="text-gray-dark">
                            <strong>Smooth Animations:</strong> Slide-in/out with backdrop fade effect
                        </span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-green text-xl mr-3">✓</span>
                        <span className="text-gray-dark">
                            <strong>Auto-close:</strong> Menu closes after navigation or clicking backdrop
                        </span>
                    </li>
                    <li className="flex items-start">
                        <span className="text-green text-xl mr-3">✓</span>
                        <span className="text-gray-dark">
                            <strong>Body Scroll Lock:</strong> Background doesn't scroll when menu is open
                        </span>
                    </li>
                </ul>
            </div>

            <div className="bg-lightblue/10 border-l-4 border-lightblue rounded p-6 mb-6">
                <h2 className="text-xl font-semibold text-navy mb-3">
                    📱 Testing Instructions
                </h2>
                <ol className="list-decimal list-inside space-y-2 text-gray-dark">
                    <li>
                        <strong>Desktop Testing:</strong> Resize your browser to &gt;1024px width
                        <ul className="ml-6 mt-1 text-sm">
                            <li>• Sidebar should be visible on the left</li>
                            <li>• No hamburger button should appear</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Mobile Testing:</strong> Resize your browser to &lt;1024px width
                        <ul className="ml-6 mt-1 text-sm">
                            <li>• Sidebar should be hidden</li>
                            <li>• Hamburger button (☰) appears in top-left</li>
                            <li>• Click hamburger to open menu</li>
                            <li>• Icon transforms to (✕)</li>
                            <li>• Dark backdrop appears</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Interaction Testing:</strong>
                        <ul className="ml-6 mt-1 text-sm">
                            <li>• Click menu item → menu should close</li>
                            <li>• Click backdrop → menu should close</li>
                            <li>• Click hamburger again → menu toggles</li>
                        </ul>
                    </li>
                </ol>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white border border-gray rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-navy mb-2">
                        🖥️ Desktop View
                    </h3>
                    <div className="text-sm text-gray-dark space-y-1">
                        <p>• Sidebar: Always visible</p>
                        <p>• Width: 224px (14rem)</p>
                        <p>• Position: Static</p>
                        <p>• Hamburger: Hidden</p>
                    </div>
                </div>

                <div className="bg-white border border-gray rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-navy mb-2">
                        📱 Mobile View
                    </h3>
                    <div className="text-sm text-gray-dark space-y-1">
                        <p>• Sidebar: Slide-in overlay</p>
                        <p>• Width: 224px (14rem)</p>
                        <p>• Position: Fixed</p>
                        <p>• Hamburger: Visible</p>
                    </div>
                </div>
            </div>

            <div className="bg-yellow-50 border border-warning/30 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-navy mb-3 flex items-center">
                    <span className="text-warning mr-2">⚡</span>
                    Quick Tips
                </h2>
                <ul className="space-y-2 text-gray-dark text-sm">
                    <li>
                        <strong>Chrome DevTools:</strong> Press F12 → Click device toolbar icon → Test on different screen sizes
                    </li>
                    <li>
                        <strong>Responsive Design Mode:</strong> Ctrl+Shift+M (Windows) or Cmd+Shift+M (Mac)
                    </li>
                    <li>
                        <strong>Breakpoint:</strong> Menu switches at 1024px (Tailwind's 'lg' breakpoint)
                    </li>
                    <li>
                        <strong>Z-Index Layers:</strong> Hamburger (50) → Menu (40) → Backdrop (30)
                    </li>
                </ul>
            </div>

            <div className="mt-8 p-6 bg-green/10 border border-green rounded-lg">
                <h2 className="text-xl font-semibold text-navy mb-3">
                    ✅ Component Files Created
                </h2>
                <ul className="space-y-1 text-sm font-mono text-gray-dark">
                    <li>📄 src/ui/components/HamburgerButton.jsx</li>
                    <li>📄 src/ui/components/MobileBackdrop.jsx</li>
                    <li>📄 src/ui/components/CustomMenu.jsx (updated)</li>
                    <li>📄 src/ui/App.jsx (updated)</li>
                    <li>📄 src/ui/index.css (updated)</li>
                    <li>📄 HAMBURGER-MENU-DOCS.md (documentation)</li>
                </ul>
            </div>

            <div className="mt-6 text-center text-sm text-gray-dark">
                <p>Built with React 19, Vite, and Tailwind CSS v4</p>
                <p className="mt-2">Resize your browser to test responsiveness! 🎨</p>
            </div>
        </div>
    );
}
