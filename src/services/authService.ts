import { User } from '../types';
import { getWindowsUserInfo, getCachedUserInfo, cacheUserInfo } from './windowsAuth';
import { getDevUser } from '../config/userConfig';

// Mock user data - In production, this would integrate with Active Directory
const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@rmrgroup.com',
    department: 'IT',
    role: 'it_staff',
    isActive: true,
    lastLogin: new Date()
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@rmrgroup.com',
    department: 'Accounting',
    role: 'employee',
    isActive: true,
    lastLogin: new Date()
  },
  {
    id: '3',
    name: 'Admin User',
    email: 'admin@rmrgroup.com',
    department: 'IT',
    role: 'admin',
    isActive: true,
    lastLogin: new Date()
  }
];

export const getCurrentUser = async (): Promise<User> => {
  try {
    console.log('🔍 Starting user authentication process...');

    // Method 0: Development user override (for testing)
    const devUser = getDevUser();
    if (devUser) {
      console.log('✅ Development user configuration enabled:', devUser.email);
      cacheUserInfo(devUser);
      return devUser;
    }

    // Method 1: Check for cached user info first (fastest)
    const cachedUser = getCachedUserInfo();
    if (cachedUser) {
      console.log('✅ Using cached user:', cachedUser.email);
      return cachedUser;
    }

    // Method 2: Try Windows authentication (most reliable for desktop)
    const windowsUserInfo = await getWindowsUserInfo();
    if (windowsUserInfo) {
      console.log('✅ Windows user info found:', windowsUserInfo);
      const user = convertWindowsUserToUser(windowsUserInfo);
      cacheUserInfo(user); // Cache for future use
      console.log('✅ Windows authentication successful, returning user:', user);
      return user;
    } else {
      console.log('❌ No Windows user info detected');
    }

    // Method 3: Try SharePoint context (if running in SharePoint)
    const sharepointUser = await getSharePointCurrentUser();
    if (sharepointUser) {
      console.log('✅ User identified via SharePoint:', sharepointUser.email);
      cacheUserInfo(sharepointUser);
      return sharepointUser;
    } else {
      console.log('❌ No SharePoint user context');
    }

    // Method 4: Try to extract from URL parameters (if passed from SharePoint)
    const urlUser = getUrlUserInfo();
    if (urlUser) {
      console.log('✅ User identified via URL parameters:', urlUser.email);
      cacheUserInfo(urlUser);
      return urlUser;
    } else {
      console.log('❌ No URL user parameters');
    }

    // Final fallback: Use system-based detection
    console.log('⚠️ Using system-based fallback user detection');
    const fallbackUser = getSystemBasedFallbackUser();
    console.log('✅ Fallback user detection result:', fallbackUser);
    return fallbackUser;

  } catch (error) {
    console.error('❌ Error getting current user:', error);
    return getSystemBasedFallbackUser();
  }
};

// Convert Windows user info to our User type
const convertWindowsUserToUser = (windowsInfo: any): User => {
  console.log('🔄 Converting Windows user info:', windowsInfo);
  
  const username = windowsInfo.username || '';
  console.log('Raw username detected:', username);
  
  // Construct RMR email using the Windows username + @rmrgroup.com
  const email = username.includes('@') 
    ? username 
    : `${username}@rmrgroup.com`;
  
  // Better display name formatting
  let displayName = windowsInfo.displayName || windowsInfo.username;
  if (!displayName.includes(' ') && displayName.includes('.')) {
    // Convert "john.doe" to "John Doe"
    displayName = displayName.split('.').map(part => 
      part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
    ).join(' ');
  } else if (!displayName.includes(' ')) {
    // Convert "jstrauss" to "J Strauss" 
    if (displayName.length > 2) {
      displayName = displayName.charAt(0).toUpperCase() + ' ' + 
        displayName.substring(1).charAt(0).toUpperCase() + 
        displayName.substring(2).toLowerCase();
    }
  }
  
  const user: User = {
    id: windowsInfo.username,
    name: displayName,
    email: email,
    department: 'IT', // Default to IT since you're testing this
    role: 'employee',
    isActive: true,
    lastLogin: new Date()
  };
  
  console.log('✅ Converted to user:', user);
  return user;
};

// Interactive user identification (as last resort)
const promptUserIdentification = async (): Promise<User | null> => {
  try {
    // Only prompt if we're in an interactive environment
    if (typeof window !== 'undefined' && !window.location.href.includes('headless')) {
      const email = prompt('Please enter your RMR email address (e.g., username@rmrgroup.com):');
      
      if (email && email.includes('@')) {
        console.log('✅ User provided email:', email);
        
        const name = email.split('@')[0].split('.').map(part => 
          part.charAt(0).toUpperCase() + part.slice(1)
        ).join(' ');
        
        return {
          id: email,
          name: name,
          email: email,
          department: 'Unknown',
          role: 'employee',
          isActive: true,
          lastLogin: new Date()
        };
      }
    }
  } catch (error) {
    console.log('Interactive user identification not possible');
  }
  return null;
};

// Get user from SharePoint REST API (works when running in SharePoint)
const getSharePointCurrentUser = async (): Promise<User | null> => {
  try {
    const response = await fetch('/_api/web/currentuser', {
      method: 'GET',
      headers: {
        'Accept': 'application/json;odata=nometadata',
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const userData = await response.json();
      return {
        id: userData.Id?.toString() || userData.LoginName || 'sp_user',
        name: userData.Title || 'SharePoint User',
        email: userData.Email || userData.LoginName || 'user@rmr.com',
        department: userData.Department || 'Unknown',
        role: 'employee',
        isActive: true,
        lastLogin: new Date()
      };
    }
  } catch (error) {
    console.log('SharePoint API not accessible (normal if not in SharePoint context)');
  }
  return null;
};

// Get user from URL parameters (if SharePoint passes user context)
const getUrlUserInfo = (): User | null => {
  try {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const userEmail = urlParams.get('user') || urlParams.get('userPrincipalName');
      const userName = urlParams.get('displayName');
      
      if (userEmail) {
        return {
          id: userEmail,
          name: userName || userEmail.split('@')[0].replace('.', ' '),
          email: userEmail,
          department: 'Unknown',
          role: 'employee',
          isActive: true,
          lastLogin: new Date()
        };
      }
    }
  } catch (error) {
    console.log('URL parameter detection failed');
  }
  return null;
};

// Fallback user based on system info
const getSystemBasedFallbackUser = (): User => {
  console.log('🔍 Trying to detect user from system context...');
  
  // Try to extract username from current path
  const currentPath = window.location.href || window.location.pathname || '';
  console.log('📍 Current full URL for user detection:', currentPath);
  console.log('📍 Pathname:', window.location.pathname);
  console.log('📍 Hostname:', window.location.hostname);
  
  // Look for username in various path patterns - be more aggressive
  const pathPatterns = [
    /OneDrive[^\\\/]*[\\\/]([^\\\/]+)[\\\/]/i,  // OneDrive - Company Name\username\
    /Users[\\\/]([^\\\/]+)[\\\/]/i,              // C:\Users\username\
    /Documents and Settings[\\\/]([^\\\/]+)[\\\/]/i,
    /\/([^\/]+)\/OneDrive/i,                     // /username/OneDrive
    /Users\/([^\/]+)/i,                          // Users/username (Unix style)
    /\\Users\\([^\\]+)/i                         // \Users\username (Windows style)
  ];
  
  for (const pattern of pathPatterns) {
    const match = currentPath.match(pattern);
    console.log(`🔍 Testing pattern ${pattern.source}:`, match);
    if (match && match[1] && !['Documents', 'Desktop', 'Public', 'The RMR Group', 'www', 'localhost'].includes(match[1])) {
      const detectedUsername = match[1];
      console.log('✅ Detected username from path:', detectedUsername);
      
      // Construct proper RMR email
      const email = `${detectedUsername}@rmrgroup.com`;
      
      // Convert to display name
      let displayName = detectedUsername;
      if (displayName.includes('.')) {
        displayName = displayName.split('.').map(part => 
          part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        ).join(' ');
      } else {
        // Convert "jstrauss" to "J Strauss"
        if (displayName.length > 2) {
          displayName = displayName.charAt(0).toUpperCase() + ' ' + 
            displayName.substring(1).charAt(0).toUpperCase() + 
            displayName.substring(2).toLowerCase();
        }
      }
      
      const user: User = {
        id: detectedUsername,
        name: displayName,
        email: email,
        department: 'IT',
        role: 'employee',
        isActive: true,
        lastLogin: new Date()
      };
      
      // Cache this detection for future use
      cacheUserInfo(user);
      console.log('✅ System-detected user:', user);
      return user;
    }
  }
  
  // If we still can't detect, try a different approach - check document.location
  console.log('🔄 Trying document.location approach...');
  try {
    const docLocation = document.location.href;
    console.log('📍 Document location:', docLocation);
    
    // Look for any part that might be a username
    const usernamePatterns = [
      /file:\/\/\/[A-Za-z]:\/Users\/([^\/]+)/i,
      /localhost:\d+.*\/([^\/]+)\/.*OneDrive/i,
    ];
    
    for (const pattern of usernamePatterns) {
      const match = docLocation.match(pattern);
      console.log(`🔍 Testing doc pattern ${pattern.source}:`, match);
      if (match && match[1] && match[1].length > 2) {
        const username = match[1];
        console.log('✅ Found username via document location:', username);
        
        const user: User = {
          id: username,
          name: username.charAt(0).toUpperCase() + ' ' + username.substring(1),
          email: `${username}@rmrgroup.com`,
          department: 'IT',
          role: 'employee',
          isActive: true,
          lastLogin: new Date()
        };
        
        cacheUserInfo(user);
        return user;
      }
    }
  } catch (error) {
    console.log('Document location detection failed:', error);
  }
  
  console.log('❌ Could not detect username from any path');
  
  // Final fallback
  return {
    id: 'unknown',
    name: 'RMR Employee',
    email: 'unknown@rmrgroup.com',
    department: 'Unknown',
    role: 'employee',
    isActive: true,
    lastLogin: new Date()
  };
};

export const authenticateUser = async (email: string, password: string): Promise<User> => {
  try {
    // Simulate authentication
    await new Promise(resolve => setTimeout(resolve, 1500));

    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      throw new Error('User not found');
    }

    if (!user.isActive) {
      throw new Error('User account is disabled');
    }

    // Update last login
    user.lastLogin = new Date();

    return user;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
};

export const checkUserPermissions = (user: User, requiredRole: string[]): boolean => {
  return requiredRole.includes(user.role);
};

export const getUserDepartment = (user: User): string => {
  return user.department;
};

export const isUserAdmin = (user: User): boolean => {
  return user.role === 'admin' || user.role === 'it_staff';
};

// SharePoint integration functions (mock implementations)
export const getSharePointUserProfile = async (userEmail: string) => {
  try {
    // In production, this would use Microsoft Graph API
    // https://docs.microsoft.com/en-us/graph/api/user-get
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      displayName: 'John Doe',
      mail: userEmail,
      department: 'IT',
      jobTitle: 'IT Support Specialist',
      officeLocation: 'Boston, MA'
    };
  } catch (error) {
    console.error('Error getting SharePoint user profile:', error);
    throw error;
  }
};

export const getActiveDirectoryGroups = async (userEmail: string): Promise<string[]> => {
  try {
    // In production, this would query AD groups via Graph API
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock groups based on user
    const mockGroups = [
      'All Employees',
      'IT Department',
      'Boston Office',
      'IT Admins'
    ];
    
    return mockGroups;
  } catch (error) {
    console.error('Error getting AD groups:', error);
    throw error;
  }
};
