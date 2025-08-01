// Windows Authentication Helper
// This file helps extract Windows user information for RMR Chat Bot

/**
 * Attempts to get the current Windows user information
 * This works when the web application is running in an enterprise environment
 * where Windows authentication is passed to the browser
 */

// Try to get Windows user from various browser APIs and contexts
export const getWindowsUserInfo = async () => {
  console.log('🔍 Looking for Windows user information...');
  
  // Method 1: Try to get from current URL path (if running locally or from file system)
  try {
    const urlPath = window.location.href;
    const pathname = window.location.pathname;
    console.log('🔍 URL path analysis:', { urlPath, pathname });
    
    // More comprehensive path patterns to detect jstrauss
    const pathPatterns = [
      /[\\\/]Users[\\\/]([^\\\/]+)[\\\/]/i,      // \Users\username\ or /Users/username/
      /OneDrive[^\\\/]*[\\\/]([^\\\/]+)[\\\/]/i, // OneDrive - Company\username\
      /file:\/\/\/[A-Za-z]:[\\\/]Users[\\\/]([^\\\/]+)/i, // file:///C:/Users/username
      /localhost:\d+.*[\\\/]([^\\\/]+)[\\\/]OneDrive/i,   // localhost:3001/.../username/OneDrive
    ];
    
    for (const pattern of pathPatterns) {
      const match = urlPath.match(pattern);
      console.log(`🔍 Testing pattern ${pattern.source}:`, match);
      
      if (match && match[1] && !['Documents', 'Desktop', 'Public', 'The RMR Group', 'www'].includes(match[1])) {
        const username = match[1];
        console.log('✅ Found username in path:', username);
        return {
          username: username,
          displayName: username.replace(/\./g, ' ').replace(/([A-Z])/g, ' $1').trim(),
          source: 'URLPath'
        };
      }
    }
    
    // Also try just the pathname
    for (const pattern of pathPatterns) {
      const match = pathname.match(pattern);
      console.log(`🔍 Testing pathname pattern ${pattern.source}:`, match);
      
      if (match && match[1] && !['Documents', 'Desktop', 'Public', 'The RMR Group', 'www'].includes(match[1])) {
        const username = match[1];
        console.log('✅ Found username in pathname:', username);
        return {
          username: username,
          displayName: username.replace(/\./g, ' ').replace(/([A-Z])/g, ' $1').trim(),
          source: 'Pathname'
        };
      }
    }
  } catch (error) {
    console.log('Path detection failed:', error);
  }

  // Method 2: Try to get from environment variables if exposed
  try {
    // Check if any Windows environment info is available
    const win = window as any;
    const possibleUserSources = [
      win.navigator?.credentials?.username,
      win.clientInformation?.username,
      win.external?.getUserName?.(),
    ];

    for (const source of possibleUserSources) {
      if (source && typeof source === 'string') {
        console.log('✅ Found user via browser environment:', source);
        return {
          username: source,
          displayName: source,
          source: 'BrowserEnvironment'
        };
      }
    }
  } catch (error) {
    console.log('Browser environment detection failed');
  }

  // Method 3: Try ActiveX for Internet Explorer/Edge legacy mode
  try {
    const win = window as any;
    if (win.ActiveXObject || 'ActiveXObject' in win) {
      try {
        const network = new win.ActiveXObject('WScript.Network');
        const username = network.UserName;
        if (username) {
          console.log('✅ Found user via ActiveX:', username);
          return {
            username: username,
            displayName: username,
            source: 'ActiveX'
          };
        }
      } catch (axError) {
        console.log('ActiveX not available or blocked');
      }
    }
  } catch (error) {
    console.log('ActiveX detection failed');
  }

  // Method 4: Try to detect from OneDrive path (since you're using OneDrive)
  try {
    const currentPath = window.location.href;
    const oneDriveMatch = currentPath.match(/OneDrive[^\/\\]*[\/\\]([^\/\\]+)/i);
    if (oneDriveMatch && oneDriveMatch[1] && oneDriveMatch[1] !== 'Documents') {
      const username = oneDriveMatch[1];
      console.log('✅ Found username from OneDrive path:', username);
      return {
        username: username,
        displayName: username.replace(/\./g, ' ').replace(/([A-Z])/g, ' $1').trim(),
        source: 'OneDrivePath'
      };
    }
  } catch (error) {
    console.log('OneDrive path detection failed');
  }

  // Method 5: Try to extract from document.location
  try {
    const fullPath = document.location.href;
    console.log('Current path:', fullPath);
    
    // Look for common Windows username patterns in the path
    const patterns = [
      /Users[\/\\]([^\/\\]+)[\/\\]/i,
      /OneDrive[^\/\\]*[\/\\]([^\/\\]+)[\/\\]/i,
      /Documents and Settings[\/\\]([^\/\\]+)[\/\\]/i
    ];

    for (const pattern of patterns) {
      const match = fullPath.match(pattern);
      if (match && match[1] && !['Documents', 'Desktop', 'Public'].includes(match[1])) {
        const username = match[1];
        console.log('✅ Found username in document path:', username);
        return {
          username: username,
          displayName: username.replace(/\./g, ' ').replace(/([A-Z])/g, ' $1').trim(),
          source: 'DocumentPath'
        };
      }
    }
  } catch (error) {
    console.log('Document path detection failed');
  }

  console.log('❌ Could not detect Windows user automatically');
  return null;
};

// Try Windows Credential Management APIs
const tryWindowsCredentialAPIs = async () => {
  try {
    // Web Authentication API (might work in enterprise environments)
    if ('credentials' in navigator && (navigator as any).credentials) {
      const creds = await (navigator as any).credentials.get({
        password: true,
        mediation: 'silent'
      });
      
      if (creds && creds.id) {
        console.log('✅ Found user via Web Credentials API:', creds.id);
        return {
          username: creds.id,
          displayName: creds.name || creds.id,
          source: 'WebCredentials'
        };
      }
    }
  } catch (error) {
    console.log('Web Credentials API not available or failed');
  }
  return null;
};

// Try to get from browser security context
const tryBrowserSecurityContext = async () => {
  try {
    // Some enterprise browsers expose security context
    const win = window as any;
    
    // Check for common Windows/AD integration points
    const possibleSources = [
      win.external?.getUserName?.(),
      win.clientInformation?.username,
      win.navigator?.credentials?.username,
      // Some corporate environments expose these
      win.ActiveXObject && new win.ActiveXObject('WScript.Network')?.UserName,
    ];
    
    for (const source of possibleSources) {
      if (source && typeof source === 'string') {
        console.log('✅ Found user via browser security context:', source);
        return {
          username: source,
          displayName: source,
          source: 'BrowserSecurity'
        };
      }
    }
  } catch (error) {
    console.log('Browser security context not accessible');
  }
  return null;
};

// Try to extract from domain context
const tryDomainContext = () => {
  try {
    // Look for domain information in the current URL or referrer
    const currentUrl = window.location.href;
    const referrer = document.referrer;
    
    // Check if we're in a corporate domain
    const rmrDomainPattern = /rmr\.com|rmrgroup/i;
    
    if (rmrDomainPattern.test(currentUrl) || rmrDomainPattern.test(referrer)) {
      console.log('✅ Detected RMR corporate domain context');
      
      // Try to extract user info from URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const userParam = urlParams.get('user') || 
                       urlParams.get('username') || 
                       urlParams.get('upn') ||
                       urlParams.get('userPrincipalName');
      
      if (userParam) {
        console.log('✅ Found user in URL parameters:', userParam);
        return {
          username: userParam,
          displayName: userParam.split('@')[0],
          source: 'URLParameters'
        };
      }
    }
  } catch (error) {
    console.log('Domain context detection failed');
  }
  return null;
};

// Get user from local storage/session storage (if previously cached)
export const getCachedUserInfo = () => {
  try {
    // Check session storage first (temporary)
    const sessionUser = sessionStorage.getItem('rmr_current_user');
    if (sessionUser) {
      const parsed = JSON.parse(sessionUser);
      console.log('✅ Found cached user in session storage:', parsed.email);
      return parsed;
    }
    
    // Check local storage (persistent)
    const localUser = localStorage.getItem('rmr_current_user');
    if (localUser) {
      const parsed = JSON.parse(localUser);
      console.log('✅ Found cached user in local storage:', parsed.email);
      return parsed;
    }
  } catch (error) {
    console.log('No cached user found');
  }
  return null;
};

// Cache user info for future use
export const cacheUserInfo = (userInfo: any) => {
  try {
    const userString = JSON.stringify(userInfo);
    sessionStorage.setItem('rmr_current_user', userString);
    localStorage.setItem('rmr_current_user', userString);
    console.log('✅ Cached user info for future use');
  } catch (error) {
    console.warn('Failed to cache user info:', error);
  }
};
