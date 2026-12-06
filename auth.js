/* ==========================================================================
   StudentInfo ERP - Authentication & Session Management
   ========================================================================== */

(function (window) {
  'use strict';

  const { AUTH_KEY } = window.SI.Constants;
  const Storage = window.SI.Storage;

  function getSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(user, remember = true) {
    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department || 'Administration',
      designation: user.designation || user.role,
      phone: user.phone || '+91 98422 11001',
      loginAt: new Date().toISOString()
    };
    const serialized = JSON.stringify(payload);
    if (remember) {
      localStorage.setItem(AUTH_KEY, serialized);
      sessionStorage.removeItem(AUTH_KEY);
    } else {
      sessionStorage.setItem(AUTH_KEY, serialized);
      localStorage.removeItem(AUTH_KEY);
    }
    return payload;
  }

  function login(email, password, remember = true) {
    const db = Storage.getData();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!user) {
      return { ok: false, message: 'Invalid email address or password. Please check your credentials.' };
    }
    const session = setSession(user, remember);
    Storage.logActivity('User Logged In', `${user.name} (${user.role}) signed into portal`, 'log-in');
    return { ok: true, session };
  }

  function register(details) {
    const db = Storage.getData();
    const cleanEmail = String(details.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists.' };
    }
    const newUser = {
      id: 'USR' + Date.now().toString().slice(-5),
      name: details.name.trim(),
      email: cleanEmail,
      password: details.password,
      role: details.role || 'Staff',
      department: details.department || 'Information Technology',
      phone: details.phone || '+91 98422 00000',
      designation: details.role || 'Faculty Member'
    };
    db.users.push(newUser);
    Storage.saveData(db);
    Storage.logActivity('New Account Registered', `${newUser.name} (${newUser.role}) registered`, 'user-check');
    return { ok: true, user: newUser };
  }

  function resetPassword(email, newPassword) {
    const db = Storage.getData();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, message: 'No registered account found with this email.' };
    }
    user.password = newPassword;
    Storage.saveData(db);
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    const inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    window.location.href = inPages ? '../login.html' : 'login.html';
  }

  function requireAuth() {
    const session = getSession();
    if (!session) {
      const inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');
      window.location.href = inPages ? '../login.html' : 'login.html';
      return null;
    }
    return session;
  }

  function updateProfile(updates) {
    const session = getSession();
    if (!session) return null;
    const db = Storage.getData();
    const user = db.users.find((u) => u.id === session.id);
    if (user) {
      Object.assign(user, updates);
      Storage.saveData(db);
    }
    const remember = Boolean(localStorage.getItem(AUTH_KEY));
    return setSession({ ...session, ...updates }, remember);
  }

  function changePassword(currentPassword, newPassword) {
    const session = getSession();
    if (!session) return { ok: false, message: 'Session expired.' };
    const db = Storage.getData();
    const user = db.users.find((u) => u.id === session.id);
    if (!user || user.password !== currentPassword) {
      return { ok: false, message: 'Current password is incorrect.' };
    }
    user.password = newPassword;
    Storage.saveData(db);
    return { ok: true };
  }

  window.SI = window.SI || {};
  window.SI.Auth = {
    getSession,
    setSession,
    login,
    register,
    resetPassword,
    logout,
    requireAuth,
    updateProfile,
    changePassword
  };
})(window);
