/**
 * Navigation Guard Utility
 * Prevents back navigation to protected pages after logout
 */

export const setupNavigationGuard = () => {
  // Prevent back navigation after logout
  window.addEventListener('popstate', () => {
    const token = localStorage.getItem('token');
    const currentPath = window.location.pathname;
    
    // If no token and trying to access protected route, redirect to login
    if (!token && !currentPath.startsWith('/login')) {
      window.history.pushState(null, '', '/login');
      window.location.href = '/login';
    }
  });

  // Prevent forward navigation to login when already authenticated
  window.addEventListener('load', () => {
    const token = localStorage.getItem('token');
    const currentPath = window.location.pathname;
    
    if (token && currentPath === '/login') {
      // User is logged in but on login page, redirect to dashboard
      const user = localStorage.getItem('user');
      if (user) {
        try {
          const userData = JSON.parse(user);
          const role = userData.role;
          
          switch (role) {
            case 'ADMIN':
              window.location.href = '/admin/dashboard';
              break;
            case 'DEALER':
              window.location.href = '/dealer/dashboard';
              break;
            case 'EMPLOYEE':
              window.location.href = '/employee/dashboard';
              break;
            default:
              break;
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    }
  });
};

/**
 * Clear navigation history
 * Called after logout to prevent back navigation
 */
export const clearNavigationHistory = () => {
  // Replace current history state
  window.history.replaceState(null, '', '/login');
  
  // Push a new state to prevent back navigation
  window.history.pushState(null, '', '/login');
};

/**
 * Validate token format and expiration
 */
export const isTokenValid = (token: string): boolean => {
  try {
    const tokenPayload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = tokenPayload.exp * 1000;
    const currentTime = Date.now();
    
    return currentTime < expirationTime;
  } catch (error) {
    console.error('Error validating token:', error);
    return false;
  }
};

/**
 * Get token expiration time in milliseconds
 */
export const getTokenExpiration = (token: string): number | null => {
  try {
    const tokenPayload = JSON.parse(atob(token.split('.')[1]));
    return tokenPayload.exp * 1000;
  } catch (error) {
    console.error('Error getting token expiration:', error);
    return null;
  }
};

/**
 * Check if token will expire soon (within 5 minutes)
 */
export const isTokenExpiringSoon = (token: string): boolean => {
  const expirationTime = getTokenExpiration(token);
  if (!expirationTime) return false;
  
  const currentTime = Date.now();
  const fiveMinutes = 5 * 60 * 1000;
  
  return (expirationTime - currentTime) < fiveMinutes;
};
