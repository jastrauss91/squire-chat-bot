// Development User Configuration
// This file allows you to set your user information for development/testing

export interface DevUserConfig {
  enabled: boolean;
  username: string;
  email: string;
  name: string;
  department: string;
}

// Enable this for development to avoid authentication issues
export const DEV_USER_CONFIG: DevUserConfig = {
  enabled: true, // Set to false in production
  username: 'jstrauss',
  email: 'jstrauss@rmrgroup.com', 
  name: 'J Strauss',
  department: 'IT'
};

// Function to get the development user
export const getDevUser = () => {
  if (!DEV_USER_CONFIG.enabled) {
    return null;
  }

  return {
    id: DEV_USER_CONFIG.username,
    name: DEV_USER_CONFIG.name,
    email: DEV_USER_CONFIG.email,
    department: DEV_USER_CONFIG.department,
    role: 'employee' as const,
    isActive: true,
    lastLogin: new Date()
  };
};
