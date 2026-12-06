/* ==========================================================================
   StudentInfo ERP - Shared Shell, Sidebar, Topbar, Theme & UI Helpers
   ========================================================================== */

(function (window) {
  'use strict';

  const { THEME_KEY } = window.SI.Constants;
  const Storage = window.SI.Storage;
  const Auth = window.SI.Auth;

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    const toggleBtn = document.getElementById('themeToggleBtn');
    if (toggleBtn) {
      toggleBtn.innerHTML = t === 'dark'
        ? '<i data-lucide="sun"></i>'
        : '<i data-lucide="moon"></i>';
      refreshIcons();
    }
    const settingsDarkToggle = document.getElementById('darkModeSwitch');
    if (settingsDarkToggle) settingsDarkToggle.checked = t === 'dark';
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
    window.dispatchEvent(new CustomEvent('themechange'));
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const iconName =
      type === 'error' ? 'alert-circle' :
      type === 'warning' ? 'alert-triangle' :
      type === 'info' ? 'info' : 'check-circle-2';
    const iconColor =
      type === 'error' ? 'var(--danger)' :
      type === 'warning' ? 'var(--warning)' :
      type === 'info' ? 'var(--info)' : 'var(--primary)';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i data-lucide="${iconName}" style="width:18px;height:18px;color:${iconColor};flex-shrink:0;"></i>
      <span style="flex:1;">${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    refreshIcons();
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = '0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderAvatar(student, sizeClass = '') {
    if (student && student.photo) {
      return `<img src="${student.photo}" alt="${escapeHtml(student.fullName)}" class="avatar ${sizeClass}">`;
    }
    const initials = Storage.getInitials(student ? student.fullName : 'ST');
    const bg = (student && student.avatarColor) || '#059669';
    return `<span class="avatar ${sizeClass}" style="background:${bg};">${initials}</span>`;
  }

  function renderAppShell(activeKey, pageTitle, breadcrumb) {
    const session = Auth.requireAuth();
    if (!session) return null;

    initTheme();
    const db = Storage.getData();

    const isStudentsSection = activeKey === 'students' || activeKey === 'student-registration' || activeKey === 'student-profile';

    const sidebarHTML = `
      <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
      <aside class="sidebar" id="appSidebar">
        <div class="sidebar-header">
          <a href="dashboard.html" class="brand-link">
            <img src="../assets/images/logo.svg" alt="StudentInfo Logo" class="brand-logo">
            <div class="brand-text">
              <span class="brand-title">StudentInfo</span>
              <span class="brand-subtitle">Campus ERP Portal</span>
            </div>
          </a>
          <button type="button" class="sidebar-toggle-btn" id="sidebarCollapseBtn" title="Toggle Sidebar">
            <i data-lucide="panel-left-close" style="width:16px;height:16px;"></i>
          </button>
        </div>

        <nav class="sidebar-nav">
          <span class="nav-section-title">Overview</span>
          <a href="dashboard.html" class="nav-item ${activeKey === 'dashboard' ? 'active' : ''}">
            <i data-lucide="layout-dashboard"></i>
            <span class="nav-label">Dashboard</span>
          </a>

          <span class="nav-section-title">Student Lifecycle</span>
          <div class="nav-group ${isStudentsSection ? 'open' : ''}" id="studentsNavGroup">
            <button type="button" class="nav-item ${isStudentsSection ? 'active' : ''}" id="studentsGroupToggle">
              <i data-lucide="users"></i>
              <span class="nav-label">Students</span>
              <i data-lucide="chevron-down" class="nav-chevron"></i>
            </button>
            <div class="nav-submenu">
              <a href="students.html" class="nav-subitem ${activeKey === 'students' ? 'active' : ''}">Student List</a>
              <a href="student-registration.html" class="nav-subitem ${activeKey === 'student-registration' ? 'active' : ''}">Add Student</a>
              <a href="student-profile.html" class="nav-subitem ${activeKey === 'student-profile' ? 'active' : ''}">Student Profile</a>
            </div>
          </div>

          <a href="academics.html" class="nav-item ${activeKey === 'academics' ? 'active' : ''}">
            <i data-lucide="graduation-cap"></i>
            <span class="nav-label">Academic Records</span>
          </a>

          <a href="attendance.html" class="nav-item ${activeKey === 'attendance' ? 'active' : ''}">
            <i data-lucide="calendar-check-2"></i>
            <span class="nav-label">Attendance</span>
          </a>

          <a href="fees.html" class="nav-item ${activeKey === 'fees' ? 'active' : ''}">
            <i data-lucide="indian-rupee"></i>
            <span class="nav-label">Fee Management</span>
          </a>

          <a href="documents.html" class="nav-item ${activeKey === 'documents' ? 'active' : ''}">
            <i data-lucide="folder-open"></i>
            <span class="nav-label">Documents</span>
          </a>

          <span class="nav-section-title">Insights & System</span>
          <a href="reports.html" class="nav-item ${activeKey === 'reports' ? 'active' : ''}">
            <i data-lucide="bar-chart-3"></i>
            <span class="nav-label">Reports</span>
          </a>

          <a href="settings.html" class="nav-item ${activeKey === 'settings' ? 'active' : ''}">
            <i data-lucide="settings"></i>
            <span class="nav-label">Settings</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="sidebar-footer-card">
            <div class="college-tag">${escapeHtml(db.settings.institutionName)}</div>
            <div class="term-tag">${escapeHtml(db.settings.academicYear)}</div>
          </div>
          <button type="button" class="nav-item nav-logout" id="sidebarLogoutBtn">
            <i data-lucide="log-out"></i>
            <span class="nav-label">Logout</span>
          </button>
        </div>
      </aside>
    `;

    const topbarHTML = `
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open Navigation">
            <i data-lucide="menu" style="width:20px;height:20px;"></i>
          </button>
          <div class="page-heading-group">
            <h1 class="page-title">${escapeHtml(pageTitle)}</h1>
            <span class="page-breadcrumb">${escapeHtml(breadcrumb || 'StudentInfo ERP / ' + pageTitle)}</span>
          </div>
        </div>

        <div class="topbar-right">
          <div class="topbar-search">
            <i data-lucide="search"></i>
            <input type="text" id="globalStudentSearch" placeholder="Quick find student or ID..." autocomplete="off">
            <div class="topbar-search-results" id="globalSearchResults"></div>
          </div>

          <button type="button" class="icon-btn" id="themeToggleBtn" title="Toggle Dark / Light Mode">
            <i data-lucide="moon"></i>
          </button>

          <div class="dropdown-wrap">
            <button type="button" class="icon-btn" id="notifDropdownBtn" title="Notifications">
              <i data-lucide="bell"></i>
              <span class="notif-dot"></span>
            </button>
            <div class="dropdown-menu" id="notifDropdownMenu">
              <div style="padding:12px 16px;border-bottom:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.86rem;">Recent Campus Alerts</strong>
                <span class="badge badge-success">${db.activities.length}</span>
              </div>
              <div style="max-height:260px;overflow-y:auto;">
                ${db.activities.slice(0, 5).map((a) => `
                  <div style="padding:10px 14px;border-bottom:1px solid var(--border-light);font-size:0.8rem;">
                    <div style="font-weight:600;color:var(--text-primary);">${escapeHtml(a.title)}</div>
                    <div style="color:var(--text-secondary);margin-top:2px;">${escapeHtml(a.desc)}</div>
                    <div style="color:var(--text-muted);font-size:0.7rem;margin-top:3px;">${escapeHtml(a.time)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <a href="settings.html" class="user-pill" title="Account Settings">
            <span class="avatar avatar-sm" style="background:var(--primary);">${Storage.getInitials(session.name)}</span>
            <div class="user-pill-info">
              <span class="user-pill-name">${escapeHtml(session.name)}</span>
              <span class="user-pill-role">${escapeHtml(session.role)}</span>
            </div>
          </a>
        </div>
      </header>
    `;

    const shellMount = document.getElementById('appShell');
    if (shellMount) {
      const existingContent = document.getElementById('pageMainContent');
      const wrapper = document.createElement('div');
      wrapper.className = 'main-wrapper';
      wrapper.innerHTML = topbarHTML;
      if (existingContent) {
        wrapper.appendChild(existingContent);
      }
      shellMount.innerHTML = sidebarHTML;
      shellMount.appendChild(wrapper);
    }

    bindShellEvents();
    applyTheme(localStorage.getItem(THEME_KEY) || 'light');
    refreshIcons();
    return session;
  }

  function bindShellEvents() {
    const sidebar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const studentsGroupToggle = document.getElementById('studentsGroupToggle');
    const studentsNavGroup = document.getElementById('studentsNavGroup');
    const logoutBtn = document.getElementById('sidebarLogoutBtn');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const notifBtn = document.getElementById('notifDropdownBtn');
    const notifMenu = document.getElementById('notifDropdownMenu');

    const collapsedSaved = localStorage.getItem('studentinfo_sidebar_collapsed') === '1';
    if (collapsedSaved && window.innerWidth > 960 && sidebar) {
      sidebar.classList.add('collapsed');
      document.body.classList.add('sidebar-collapsed');
    }

    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener('click', () => {
        const isCollapsed = sidebar.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-collapsed', isCollapsed);
        localStorage.setItem('studentinfo_sidebar_collapsed', isCollapsed ? '1' : '0');
      });
    }

    if (mobileMenuBtn && sidebar && backdrop) {
      mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.add('mobile-open');
        backdrop.classList.add('open');
      });
      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        backdrop.classList.remove('open');
      });
    }

    if (studentsGroupToggle && studentsNavGroup) {
      studentsGroupToggle.addEventListener('click', () => {
        if (sidebar && sidebar.classList.contains('collapsed')) {
          window.location.href = 'students.html';
          return;
        }
        studentsNavGroup.classList.toggle('open');
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => Auth.logout());
    }

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', toggleTheme);
    }

    if (notifBtn && notifMenu) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifMenu.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!notifMenu.contains(e.target) && e.target !== notifBtn) {
          notifMenu.classList.remove('open');
        }
      });
    }

    // Global Quick Student Search
    const searchInput = document.getElementById('globalStudentSearch');
    const resultsBox = document.getElementById('globalSearchResults');
    if (searchInput && resultsBox) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          resultsBox.classList.remove('open');
          resultsBox.innerHTML = '';
          return;
        }
        const students = Storage.getData().students;
        const matches = students.filter(
          (s) => s.fullName.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.department.toLowerCase().includes(q)
        ).slice(0, 6);

        if (matches.length === 0) {
          resultsBox.innerHTML = '<div style="padding:12px;font-size:0.82rem;color:var(--text-secondary);">No matching students found</div>';
        } else {
          resultsBox.innerHTML = matches.map((s) => `
            <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="search-result-item">
              ${renderAvatar(s, 'avatar-sm')}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:600;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.fullName)}</div>
                <div style="font-size:0.72rem;color:var(--text-secondary);">${escapeHtml(s.id)} • ${escapeHtml(window.SI.Constants.DEPT_CODES[s.department] || s.department)}</div>
              </div>
            </a>
          `).join('');
        }
        resultsBox.classList.add('open');
      });

      document.addEventListener('click', (e) => {
        if (!resultsBox.contains(e.target) && e.target !== searchInput) {
          resultsBox.classList.remove('open');
        }
      });
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  window.SI = window.SI || {};
  window.SI.App = {
    renderAppShell,
    initTheme,
    applyTheme,
    toggleTheme,
    refreshIcons,
    showToast,
    escapeHtml,
    renderAvatar,
    openModal,
    closeModal
  };
})(window);
