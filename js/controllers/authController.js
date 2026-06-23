/**
 * CogMedi Hospital Management System - Authentication Controller
 * Manages user sessions, portal authorizations, and security checks.
 */

(function (window) {
  'use strict';

  const authController = {};

  // Login handler
  authController.login = function (username, role) {
    const users = window.hospitalModel.getUsers();
    const matched = users[username.toLowerCase()];

    if (matched && matched.role === role) {
      const sessionUser = {
        username: matched.username,
        name: matched.name,
        role: matched.role,
        avatar: matched.avatar
      };
      window.hospitalModel.setCurrentUser(sessionUser);
      return true;
    }
    
    // Fallback/auto-create for custom test logins
    const sessionUser = {
      username: username.toLowerCase(),
      name: role + ' Employee',
      role: role,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    };
    window.hospitalModel.setCurrentUser(sessionUser);
    return true;
  };

  // Logout handler
  authController.logout = function () {
    window.hospitalModel.setCurrentUser(null);
    // Redirect to roles page (which will be at the root levels or sibling folder)
    const currentPath = window.location.pathname;
    if (currentPath.includes('/dashboards/')) {
      window.location.href = '../roles.html';
    } else {
      window.location.href = 'roles.html';
    }
  };

  // Enforce session security check on dashboard pages
  authController.checkSession = function (requiredRole) {
    const currentUser = window.hospitalModel.getCurrentUser();
    const currentPath = window.location.pathname;
    
    if (!currentUser) {
      // Redirect to roles selection page
      if (currentPath.includes('/dashboards/')) {
        window.location.href = '../roles.html';
      } else {
        window.location.href = 'roles.html';
      }
      return false;
    }

    // Role verification (if specific dashboard requires it)
    if (requiredRole && requiredRole !== 'Admin' && currentUser.role !== 'Admin' && currentUser.role !== requiredRole) {
      alert('Access Denied: You do not have permissions to view this portal.');
      // Send back to their appropriate dashboard
      const roleFolder = currentUser.role.toLowerCase() === 'labtechnician' ? 'lab' : currentUser.role.toLowerCase() === 'billingofficer' ? 'billing' : currentUser.role.toLowerCase() === 'dischargeofficer' ? 'discharge' : currentUser.role.toLowerCase();
      window.location.href = roleFolder + '.html';
      return false;
    }

    return true;
  };

  // Bind to window global object
  window.authController = authController;

})(window);
