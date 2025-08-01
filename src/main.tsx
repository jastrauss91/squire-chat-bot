import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Check if running in SharePoint environment
const isSharePointEnvironment = window.location.hostname.includes('sharepoint.com');

// Create root element if it doesn't exist (for SharePoint embedding)
let rootElement = document.getElementById('rmr-assistant-root');
if (!rootElement) {
  rootElement = document.createElement('div');
  rootElement.id = 'rmr-assistant-root';
  rootElement.style.position = 'fixed';
  rootElement.style.zIndex = '9999';
  rootElement.style.pointerEvents = 'none';
  
  // Only allow pointer events on the widget itself
  rootElement.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  
  document.body.appendChild(rootElement);
}

// Enable pointer events for the widget
rootElement.style.pointerEvents = 'auto';

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Global error handler for SharePoint integration
window.addEventListener('error', (event) => {
  console.error('RMR Assistant Error:', event.error);
  
  // Don't show errors to end users in production
  if (import.meta.env.DEV) {
    console.error('Development Error:', event.error);
  }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise Rejection:', event.reason);
  event.preventDefault(); // Prevent the default browser error handling
});

// Export for SharePoint SPFx if needed
if (isSharePointEnvironment) {
  (window as any).RMRAssistant = {
    init: () => {
      console.log('RMR Assistant initialized in SharePoint environment');
    },
    destroy: () => {
      ReactDOM.unmountComponentAtNode(rootElement!);
      rootElement?.remove();
    }
  };
}
