/* ==========================================================================
   StudentInfo ERP - Settings & Preferences Module
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const Auth = window.SI.Auth;
  const App = window.SI.App;

  document.addEventListener('DOMContentLoaded', () => {
    const session = App.renderAppShell('settings', 'Settings', 'StudentInfo ERP / Settings');
    if (!session) return;

    const db = Storage.getData();

    // Populate User Profile
    document.getElementById('setProfileName').value = session.name || '';
    document.getElementById('setProfileEmail').value = session.email || '';
    document.getElementById('setProfilePhone').value = session.phone || '';
    document.getElementById('setProfileRole').value = session.role || '';
    document.getElementById('setProfileDept').value = session.department || '';

    // Populate App Info
    document.getElementById('appInfoInst').textContent = db.settings.institutionName;
    document.getElementById('appInfoTerm').textContent = db.settings.academicYear;

    // Populate Toggles
    const darkSwitch = document.getElementById('darkModeSwitch');
    darkSwitch.checked = (document.documentElement.getAttribute('data-theme') === 'dark');
    darkSwitch.addEventListener('change', () => {
      App.applyTheme(darkSwitch.checked ? 'dark' : 'light');
      App.showToast(`Switched to ${darkSwitch.checked ? 'Dark' : 'Light'} Mode.`);
    });

    const notifFee = document.getElementById('notifFeeSwitch');
    const notifAtt = document.getElementById('notifAttSwitch');
    const notifAdm = document.getElementById('notifAdmSwitch');
    notifFee.checked = Boolean(db.settings.notifications?.feeAlerts);
    notifAtt.checked = Boolean(db.settings.notifications?.attendanceAlerts);
    notifAdm.checked = Boolean(db.settings.notifications?.newAdmissions);

    const saveNotifs = () => {
      const latest = Storage.getData();
      latest.settings.notifications = {
        ...latest.settings.notifications,
        feeAlerts: notifFee.checked,
        attendanceAlerts: notifAtt.checked,
        newAdmissions: notifAdm.checked
      };
      Storage.saveData(latest);
      App.showToast('Notification preferences updated.');
    };
    notifFee.addEventListener('change', saveNotifs);
    notifAtt.addEventListener('change', saveNotifs);
    notifAdm.addEventListener('change', saveNotifs);

    // Save Profile
    document.getElementById('profileSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      Auth.updateProfile({
        name: document.getElementById('setProfileName').value.trim(),
        phone: document.getElementById('setProfilePhone').value.trim(),
        role: document.getElementById('setProfileRole').value.trim(),
        department: document.getElementById('setProfileDept').value.trim()
      });
      App.showToast('User profile settings saved.');
      setTimeout(() => window.location.reload(), 500);
    });

    // Update Password
    document.getElementById('passwordSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const curr = document.getElementById('setCurrPwd').value;
      const next = document.getElementById('setNewPwd').value;
      const conf = document.getElementById('setConfPwd').value;
      if (next !== conf) {
        App.showToast('New password and confirmation do not match.', 'error');
        return;
      }
      const res = Auth.changePassword(curr, next);
      if (!res.ok) {
        App.showToast(res.message, 'error');
        return;
      }
      document.getElementById('passwordSettingsForm').reset();
      App.showToast('Account password updated successfully.');
    });

    // Export JSON Backup
    document.getElementById('exportBackupBtn').addEventListener('click', () => {
      const dataStr = JSON.stringify(Storage.getData(), null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `studentinfo_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      App.showToast('Full ERP JSON backup downloaded.');
    });

    // Reset Demo Data
    document.getElementById('resetDemoDataBtn').addEventListener('click', () => {
      if (window.confirm('Restore all 30 original Tamil Nadu student records, fees, attendance, and academics? Any unsaved custom edits will be replaced.')) {
        Storage.resetDemoData();
        App.showToast('Demo dataset restored successfully.');
        setTimeout(() => window.location.reload(), 500);
      }
    });

    // Logout
    document.getElementById('settingsLogoutBtn').addEventListener('click', () => Auth.logout());

    App.refreshIcons();
  });
})(window);
