import { Configuration, PublicClientApplication } from '@azure/msal-browser';

// MSAL configuration for RMR Group Microsoft 365 integration
export const msalConfig: Configuration = {
  auth: {
    clientId: process.env.REACT_APP_AZURE_CLIENT_ID || '00000000-0000-0000-0000-000000000000', // Replace with actual client ID
    authority: process.env.REACT_APP_AZURE_AUTHORITY || 'https://login.microsoftonline.com/rmr.com', // Replace with RMR tenant
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
};

// Scopes for Microsoft Graph API
export const loginRequest = {
  scopes: ['User.Read', 'profile', 'openid', 'email']
};

// Additional scopes for extended functionality
export const graphConfig = {
  graphMeEndpoint: 'https://graph.microsoft.com/v1.0/me',
  graphUsersEndpoint: 'https://graph.microsoft.com/v1.0/users',
};

// Create MSAL instance
export const msalInstance = new PublicClientApplication(msalConfig);

// Initialize MSAL
msalInstance.initialize().then(() => {
  console.log('MSAL initialized successfully');
}).catch((error) => {
  console.error('MSAL initialization failed:', error);
});
