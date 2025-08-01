// ServiceNow Configuration
export interface ServiceNowConfig {
  instanceUrl: string;
  username: string;
  password: string;
  clientId?: string;
  clientSecret?: string;
  apiVersion: string;
  useProxy?: boolean; // For development CORS bypass
}

// Helper function to get the correct base URL based on environment
export const getServiceNowBaseUrl = (): string => {
  const hostname = window.location.hostname;
  console.log('getServiceNowBaseUrl - hostname:', hostname);
  
  // In development (localhost), use proxy to avoid CORS issues
  // Return empty string because endpoints already include /api/now/...
  // and the proxy will handle the base URL mapping
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    console.log('getServiceNowBaseUrl - returning empty string for proxy');
    return '';
  }
  
  // In production or when testing without proxy
  const instanceUrl = getServiceNowConfig().instanceUrl;
  console.log('getServiceNowBaseUrl - returning instance URL:', instanceUrl);
  return instanceUrl;
};

// ServiceNow API endpoints for different record types
export const SERVICENOW_ENDPOINTS = {
  incidents: '/api/now/table/incident',
  accessRequests: '/api/now/table/sc_request', // Service Catalog Request
  catalogRequestItems: '/api/now/table/sc_req_item', // Service Catalog Request Items
  onboardingRequests: '/api/now/table/sc_request', // Also service catalog but different category
  users: '/api/now/table/sys_user',
  groups: '/api/now/table/sys_user_group',
  catalogs: '/api/now/table/sc_catalog',
  categories: '/api/now/table/sc_category',
  catalogItems: '/api/now/table/sc_cat_item', // Service Catalog Items
  catalogCategories: '/api/now/table/sc_category', // Service Catalog Categories (same as categories)
  businessServices: '/api/now/table/cmdb_ci_service', // Business Services / Configuration Items
  oauth: '/oauth_token.do'
};

// Assignment groups for different request types
export const ASSIGNMENT_GROUPS = {
  // Incident Support Groups
  'yardi-support': 'Yardi Support Team',
  'email-support': 'Email & Collaboration',
  'network-support': 'Network Operations',
  'hr-support': 'HR Technology',
  'finance-support': 'Finance Systems',
  'collaboration-support': 'SharePoint Support',
  'hardware-support': 'Hardware Support',
  'software-support': 'Software Support',
  'identity-support': 'Identity Management',
  'general-support': 'IT Service Desk',

  // Access Request Admin Groups
  'yardi-admin': 'Yardi Administrators',
  'file-admin': 'File System Administrators',
  'email-admin': 'Exchange Administrators',
  'identity-admin': 'Active Directory Administrators',
  'app-admin': 'Application Administrators',
  'database-admin': 'Database Administrators',
  'network-admin': 'Network Administrators',
  'hardware-admin': 'Hardware Administrators',
  'access-admin': 'Access Control Team',
  'general-admin': 'System Administrators',

  // Onboarding Groups
  'hr-onboarding': 'HR Onboarding Team',
  'contractor-onboarding': 'Contractor Management',
  'intern-onboarding': 'Intern Program',
  'executive-onboarding': 'Executive Services',
  'remote-onboarding': 'Remote Employee Setup',
  'rehire-onboarding': 'Employee Relations',
  'transfer-onboarding': 'Internal Mobility',
  'equipment-onboarding': 'Equipment Provisioning',
  'access-onboarding': 'Access Management',
  'custom-onboarding': 'Special Projects'
};

// Service Catalog items for different request types
export const CATALOG_ITEMS = {
  ACCESS_REQUEST: {
    sys_id: 'access_request_catalog_item',
    name: 'Request System Access'
  },
  NEW_EMPLOYEE: {
    sys_id: 'new_employee_catalog_item',
    name: 'New Employee Setup'
  },
  CONTRACTOR_SETUP: {
    sys_id: 'contractor_setup_catalog_item',
    name: 'Contractor Setup'
  },
  EQUIPMENT_REQUEST: {
    sys_id: 'equipment_request_catalog_item',
    name: 'Equipment Request'
  }
};

// Priority and urgency mappings
export const PRIORITY_MAPPING = {
  'low': { priority: '4', urgency: '3' },
  'medium': { priority: '3', urgency: '2' },
  'high': { priority: '2', urgency: '1' },
  'critical': { priority: '1', urgency: '1' }
};

// Default ServiceNow configuration (these should come from environment variables in production)
export const getServiceNowConfig = (): ServiceNowConfig => ({
  instanceUrl: import.meta.env.VITE_SERVICENOW_INSTANCE || 'https://rmrgroupstaging.service-now.com',
  username: import.meta.env.VITE_SERVICENOW_USERNAME || 'rest.user',
  password: import.meta.env.VITE_SERVICENOW_PASSWORD || '',
  clientId: import.meta.env.VITE_SERVICENOW_CLIENT_ID || '9132ebf5bd744a40b371082822e8be81',
  clientSecret: import.meta.env.VITE_SERVICENOW_CLIENT_SECRET || '',
  apiVersion: import.meta.env.VITE_SERVICENOW_API_VERSION || 'v1'
});
