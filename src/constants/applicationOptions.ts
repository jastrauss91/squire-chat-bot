/**
 * Company-specific application and service options for ServiceNow integration
 */

export interface ApplicationOption {
  id: string;
  name: string;
  group: string;
  icon: string;
}

/**
 * Mapping from display names to actual ServiceNow service names
 * This ensures we use the correct service names that exist in ServiceNow
 */
export const SERVICE_NAME_MAPPING: Record<string, string> = {
  'Yardi Voyager': 'Yardi 7s',
  // Add more mappings as needed
};

/**
 * Get the correct ServiceNow service name for a given display name
 */
export function getServiceNowServiceName(displayName: string): string {
  return SERVICE_NAME_MAPPING[displayName] || displayName;
}

export const APPLICATION_OPTIONS: ApplicationOption[] = [
  { id: 'yardi', name: 'Yardi Voyager', group: 'yardi-support', icon: '🏢' },
  { id: 'outlook', name: 'Outlook/Email', group: 'email-support', icon: '📧' },
  { id: 'vpn', name: 'VPN/Network', group: 'network-support', icon: '🌐' },
  { id: 'adp', name: 'ADP/Payroll', group: 'hr-support', icon: '💰' },
  { id: 'concur', name: 'Concur/Expenses', group: 'finance-support', icon: '💳' },
  { id: 'sharepoint', name: 'SharePoint/OneDrive', group: 'collaboration-support', icon: '📁' },
  { id: 'printer', name: 'Printer/Scanning', group: 'hardware-support', icon: '🖨️' },
  { id: 'software', name: 'Software Installation', group: 'software-support', icon: '💻' },
  { id: 'password', name: 'Password/Login', group: 'identity-support', icon: '🔐' },
  { id: 'other', name: 'Other/General IT', group: 'general-support', icon: '🔧' }
];

export const ACCESS_REQUEST_OPTIONS: ApplicationOption[] = [
  { id: 'yardi-access', name: 'Yardi Voyager Access', group: 'yardi-admin', icon: '🏢' },
  { id: 'folder-access', name: 'Shared Folder/Drive Access', group: 'file-admin', icon: '📁' },
  { id: 'email-group', name: 'Email Distribution List', group: 'email-admin', icon: '📧' },
  { id: 'security-group', name: 'Security Group/Active Directory', group: 'identity-admin', icon: '👥' },
  { id: 'application-access', name: 'Application/System Access', group: 'app-admin', icon: '💻' },
  { id: 'database-access', name: 'Database Access', group: 'database-admin', icon: '🗄️' },
  { id: 'vpn-access', name: 'VPN/Remote Access', group: 'network-admin', icon: '🌐' },
  { id: 'printer-access', name: 'Printer/Scanner Access', group: 'hardware-admin', icon: '🖨️' },
  { id: 'role-change', name: 'Role/Permission Change', group: 'access-admin', icon: '🔑' },
  { id: 'other-access', name: 'Other Access Request', group: 'general-admin', icon: '🔧' }
];

export const ONBOARDING_REQUEST_OPTIONS: ApplicationOption[] = [
  { id: 'full-onboarding', name: 'Complete New Employee Setup', group: 'hr-onboarding', icon: '👤' },
  { id: 'contractor-setup', name: 'Contractor/Temporary Setup', group: 'contractor-onboarding', icon: '🤝' },
  { id: 'intern-setup', name: 'Intern/Student Setup', group: 'intern-onboarding', icon: '🎓' },
  { id: 'executive-setup', name: 'Executive/Leadership Setup', group: 'executive-onboarding', icon: '💼' },
  { id: 'remote-employee', name: 'Remote Employee Setup', group: 'remote-onboarding', icon: '🏠' },
  { id: 'rehire-setup', name: 'Rehire/Returning Employee', group: 'rehire-onboarding', icon: '🔄' },
  { id: 'department-transfer', name: 'Department Transfer Setup', group: 'transfer-onboarding', icon: '📋' },
  { id: 'equipment-only', name: 'Equipment/Hardware Only', group: 'equipment-onboarding', icon: '💻' },
  { id: 'access-only', name: 'System Access Only', group: 'access-onboarding', icon: '🔐' },
  { id: 'custom-onboarding', name: 'Custom Onboarding Request', group: 'custom-onboarding', icon: '⚙️' }
];
