// User data for Squire prototype
export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  title: string;
  manager: string;
  location: string;
  phone: string;
  hireDate: Date;
  permissions: string[];
}

export const userData: User[] = [
  {
    id: 'emp-001',
    name: 'John Doe',
    email: 'john.doe@rmr.com',
    department: 'IT',
    role: 'admin',
    title: 'IT Director',
    manager: 'Sarah Wilson',
    location: 'Newton, MA',
    phone: '(617) 555-5555',
    hireDate: new Date('2018-03-15'),
    permissions: ['admin_panel', 'user_management', 'system_settings', 'analytics']
  },
  {
    id: 'emp-002',
    name: 'Jane Smith',
    email: 'jane.smith@rmr.com',
    department: 'Property Management',
    role: 'user',
    title: 'Property Manager',
    manager: 'Mike Johnson',
    location: 'Boston, MA',
    phone: '(617) 555-1234',
    hireDate: new Date('2020-01-20'),
    permissions: ['faq_access', 'resource_access']
  },
  {
    id: 'emp-003',
    name: 'Mike Johnson',
    email: 'mike.johnson@rmr.com',
    department: 'Property Management',
    role: 'manager',
    title: 'Regional Property Manager',
    manager: 'David Chen',
    location: 'Boston, MA',
    phone: '(617) 555-2345',
    hireDate: new Date('2015-06-10'),
    permissions: ['faq_access', 'resource_access', 'team_management']
  },
  {
    id: 'emp-004',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@rmr.com',
    department: 'IT',
    role: 'it_staff',
    title: 'IT Support Specialist',
    manager: 'John Doe',
    location: 'Newton, MA',
    phone: '(617) 555-3456',
    hireDate: new Date('2019-09-01'),
    permissions: ['admin_panel', 'faq_management', 'user_support']
  },
  {
    id: 'emp-005',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@rmr.com',
    department: 'Accounting',
    role: 'user',
    title: 'Staff Accountant',
    manager: 'Robert Kim',
    location: 'Newton, MA',
    phone: '(617) 555-4567',
    hireDate: new Date('2021-11-15'),
    permissions: ['faq_access', 'resource_access']
  },
  {
    id: 'emp-006',
    name: 'Robert Kim',
    email: 'robert.kim@rmr.com',
    department: 'Accounting',
    role: 'manager',
    title: 'Controller',
    manager: 'David Chen',
    location: 'Newton, MA',
    phone: '(617) 555-5678',
    hireDate: new Date('2017-04-03'),
    permissions: ['faq_access', 'resource_access', 'financial_reports']
  },
  {
    id: 'emp-007',
    name: 'Lisa Thompson',
    email: 'lisa.thompson@rmr.com',
    department: 'HR',
    role: 'user',
    title: 'HR Generalist',
    manager: 'Amanda Foster',
    location: 'Newton, MA',
    phone: '(617) 555-6789',
    hireDate: new Date('2020-08-12'),
    permissions: ['faq_access', 'resource_access', 'hr_tools']
  },
  {
    id: 'emp-008',
    name: 'David Chen',
    email: 'david.chen@rmr.com',
    department: 'Executive',
    role: 'executive',
    title: 'Chief Operating Officer',
    manager: 'Adam Portnoy',
    location: 'Newton, MA',
    phone: '(617) 555-7890',
    hireDate: new Date('2012-01-15'),
    permissions: ['all_access', 'executive_dashboard', 'strategic_reports']
  },
  {
    id: 'emp-009',
    name: 'Amanda Foster',
    email: 'amanda.foster@rmr.com',
    department: 'HR',
    role: 'manager',
    title: 'Director of Human Resources',
    manager: 'David Chen',
    location: 'Newton, MA',
    phone: '(617) 555-8901',
    hireDate: new Date('2016-05-22'),
    permissions: ['faq_access', 'resource_access', 'hr_management', 'employee_data']
  },
  {
    id: 'emp-010',
    name: 'Chris Martinez',
    email: 'chris.martinez@rmr.com',
    department: 'Leasing',
    role: 'user',
    title: 'Leasing Consultant',
    manager: 'Jennifer Lee',
    location: 'Cambridge, MA',
    phone: '(617) 555-9012',
    hireDate: new Date('2022-02-28'),
    permissions: ['faq_access', 'resource_access', 'tenant_portal']
  }
];

// Function to get user by email
export const getUserByEmail = (email: string): User | undefined => {
  return userData.find(user => user.email.toLowerCase() === email.toLowerCase());
};

// Function to get users by department
export const getUsersByDepartment = (department: string): User[] => {
  return userData.filter(user => user.department === department);
};

// Function to get users by role
export const getUsersByRole = (role: string): User[] => {
  return userData.filter(user => user.role === role);
};

// Function to check user permissions
export const hasPermission = (user: User, permission: string): boolean => {
  return user.permissions.includes(permission) || user.permissions.includes('all_access');
};

// Get current user (for demo purposes)
export const getCurrentUser = async (): Promise<User> => {
  // In a real app, this would authenticate with SharePoint/Azure AD
  // For demo, return a default user
  return userData[0]; // John Doe - IT Director
};

// Department list
export const departments = [
  'IT',
  'Property Management',
  'Accounting',
  'HR',
  'Executive',
  'Leasing',
  'Marketing',
  'Legal',
  'Asset Management',
  'Investment'
];

// Role definitions
export const roles = {
  admin: 'System Administrator',
  it_staff: 'IT Support Staff',
  manager: 'Department Manager',
  user: 'Standard User',
  executive: 'Executive Team'
};
