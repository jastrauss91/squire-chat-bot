// Resource Links for Squire
export interface ResourceLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  department: string[];
  icon: string;
  isInternal: boolean;
  requiresVPN: boolean;
}

export const resourceData: ResourceLink[] = [
  // IT & Technology
  {
    id: 'it-001',
    title: 'ServiceNow IT Portal',
    description: 'Submit IT tickets, request software, and track support requests',
    url: 'https://rmr.service-now.com',
    category: 'IT Support',
    department: ['All'],
    icon: '🎫',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'it-002',
    title: 'Software Center',
    description: 'Self-service software installation and updates',
    url: 'ms-windows-store://home',
    category: 'Software',
    department: ['All'],
    icon: '💿',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'it-003',
    title: 'Office 365 Portal',
    description: 'Access Outlook, Teams, SharePoint, and Office apps online',
    url: 'https://office.com',
    category: 'Office Apps',
    department: ['All'],
    icon: '📧',
    isInternal: false,
    requiresVPN: false
  },

  // Property Management Systems
  {
    id: 'pm-001',
    title: 'Yardi Voyager',
    description: 'Property management system for accounting and operations',
    url: 'https://yardi.rmr.com',
    category: 'Property Management',
    department: ['Property Management', 'Accounting', 'Leasing'],
    icon: '🏢',
    isInternal: true,
    requiresVPN: true
  },
  {
    id: 'pm-002',
    title: 'Argus Enterprise',
    description: 'Commercial real estate valuation and portfolio management',
    url: 'https://argus.rmr.com',
    category: 'Property Management',
    department: ['Asset Management', 'Investment'],
    icon: '📊',
    isInternal: true,
    requiresVPN: true
  },
  {
    id: 'pm-003',
    title: 'Property Portal',
    description: 'Tenant portal for lease information and maintenance requests',
    url: 'https://tenant.rmr.com',
    category: 'Tenant Services',
    department: ['Property Management', 'Leasing'],
    icon: '🏠',
    isInternal: false,
    requiresVPN: false
  },

  // HR & Benefits
  {
    id: 'hr-001',
    title: 'ADP Workforce Now',
    description: 'Payroll, benefits, time off requests, and employee information',
    url: 'https://workforcenow.adp.com',
    category: 'HR & Payroll',
    department: ['All'],
    icon: '💼',
    isInternal: false,
    requiresVPN: false
  },
  {
    id: 'hr-002',
    title: 'Benefits Hub',
    description: 'Manage health insurance, retirement, and other employee benefits',
    url: 'https://benefits.rmr.com',
    category: 'Benefits',
    department: ['All'],
    icon: '🏥',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'hr-003',
    title: 'Learning Management System',
    description: 'Online training courses and compliance certifications',
    url: 'https://learning.rmr.com',
    category: 'Training',
    department: ['All'],
    icon: '📚',
    isInternal: true,
    requiresVPN: false
  },

  // Accounting & Finance
  {
    id: 'acc-001',
    title: 'Concur Expense',
    description: 'Submit and track expense reports for reimbursement',
    url: 'https://concur.rmr.com',
    category: 'Expense Management',
    department: ['All'],
    icon: '💳',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'acc-002',
    title: 'Vendor Payment Portal',
    description: 'Submit vendor information and track payment status',
    url: 'https://vendors.rmr.com',
    category: 'Vendor Management',
    department: ['Accounting', 'Property Management'],
    icon: '🏪',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'acc-003',
    title: 'Financial Reporting Dashboard',
    description: 'Real-time financial reports and KPI dashboards',
    url: 'https://reports.rmr.com',
    category: 'Reporting',
    department: ['Accounting', 'Executive', 'Asset Management'],
    icon: '📈',
    isInternal: true,
    requiresVPN: true
  },

  // Communication & Collaboration
  {
    id: 'comm-001',
    title: 'Microsoft Teams',
    description: 'Chat, video calls, file sharing, and team collaboration',
    url: 'https://teams.microsoft.com',
    category: 'Communication',
    department: ['All'],
    icon: '💬',
    isInternal: false,
    requiresVPN: false
  },
  {
    id: 'comm-002',
    title: 'SharePoint - RMR Connect',
    description: 'Company intranet with news, policies, and shared documents',
    url: 'https://reitmr.sharepoint.com/sites/rmrconnect',
    category: 'Intranet',
    department: ['All'],
    icon: '🌐',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'comm-003',
    title: 'Zoom',
    description: 'Video conferencing for meetings with external clients',
    url: 'https://zoom.us',
    category: 'Video Conferencing',
    department: ['All'],
    icon: '📹',
    isInternal: false,
    requiresVPN: false
  },

  // Security & Compliance
  {
    id: 'sec-001',
    title: 'Multi-Factor Authentication Setup',
    description: 'Configure MFA for enhanced account security',
    url: 'https://mysignins.microsoft.com/security-info',
    category: 'Security',
    department: ['All'],
    icon: '🔐',
    isInternal: false,
    requiresVPN: false
  },
  {
    id: 'sec-002',
    title: 'Password Manager',
    description: 'Company-approved password manager for secure credentials',
    url: 'https://passwords.rmr.com',
    category: 'Security',
    department: ['All'],
    icon: '🔑',
    isInternal: true,
    requiresVPN: false
  },

  // Department-Specific Tools
  {
    id: 'mkt-001',
    title: 'Marketing Materials Library',
    description: 'Brand guidelines, logos, and marketing collateral',
    url: 'https://marketing.rmr.com',
    category: 'Marketing',
    department: ['Marketing', 'Leasing', 'Property Management'],
    icon: '🎨',
    isInternal: true,
    requiresVPN: false
  },
  {
    id: 'legal-001',
    title: 'Contract Management System',
    description: 'Legal document templates and contract tracking',
    url: 'https://contracts.rmr.com',
    category: 'Legal',
    department: ['Legal', 'Property Management', 'Asset Management'],
    icon: '📋',
    isInternal: true,
    requiresVPN: true
  }
];

// Function to get resources by department
export const getResourcesByDepartment = (department: string): ResourceLink[] => {
  return resourceData.filter(resource => 
    resource.department.includes(department) || resource.department.includes('All')
  );
};

// Function to get resources by category
export const getResourcesByCategory = (category: string): ResourceLink[] => {
  return resourceData.filter(resource => resource.category === category);
};

// Function to search resources
export const searchResources = (query: string): ResourceLink[] => {
  const lowercaseQuery = query.toLowerCase();
  return resourceData.filter(resource =>
    resource.title.toLowerCase().includes(lowercaseQuery) ||
    resource.description.toLowerCase().includes(lowercaseQuery) ||
    resource.category.toLowerCase().includes(lowercaseQuery)
  );
};

// Get all resource categories
export const getResourceCategories = (): string[] => {
  return [...new Set(resourceData.map(resource => resource.category))];
};

// Get all departments
export const getDepartments = (): string[] => {
  const allDepts = resourceData.flatMap(resource => resource.department);
  return [...new Set(allDepts)].filter(dept => dept !== 'All').sort();
};
