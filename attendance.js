/* ==========================================================================
   StudentInfo ERP - Attendance Management Module
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES } = window.SI.Constants;

  let currentDate = '2026-12-05';
  let workingDraft = {};
  let deptChart = null;

  function loadDraftForDate(date) {
    const db = Storage.getData();
    const savedForDate = db.attendance[date] || {};
    workingDraft = {};
    db.students.forEach((s) => {
      workingDraft[s.id] = savedForDate[s.id] || 'Present';
    });
  }

  function renderStats(db) {
    const students = db.students;
    const avg = students.length
      ? Math.round(students.reduce((a, s) => a + Number(s.attendancePercent || 0), 0) / students.length)
      : 0;
    const vals = Object.values(workingDraft);
    const present = vals.filter((v) => v === 'Present').length;
    const late = vals.filter((v) => v === 'Late').length;
    const absent = vals.filter((v) => v === 'Absent').length;
    const shortage = students.filter((s) => Number(s.attendancePercent) < 75).length;

    document.getElementById('attendanceStatsGrid').innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Campus Avg. Attendance</span><span class="stat-icon"><i data-lucide="percent"></i></span></div>
        <div class="stat-value">${avg}%</div>
        <div class="stat-meta">${shortage} shortage alert(s) &lt;75%</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Present (${currentDate.slice(5)})</span><span class="stat-icon"><i data-lucide="user-check"></i></span></div>
        <div class="stat-value">${present}</div>
        <div class="stat-meta">Out of ${students.length} students</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Late Arrivals</span><span class="stat-icon amber"><i data-lucide="clock"></i></span></div>
        <div class="stat-value">${late}</div>
        <div class="stat-meta">Marked late for date</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Absent</span><span class="stat-icon red"><i data-lucide="user-x"></i></span></div>
        <div class="stat-value">${absent}</div>
        <div class="stat-meta">SMS alert eligible</div>
      </div>
    `;
  }

  function renderMarkTable() {
    const db = Storage.getData();
    const q = document.getElementById('attSearchInput').value.trim().toLowerCase();
    const dept = document.getElementById('attDeptFilter').value;

    const list = db.students.filter((s) => {
      const mQ = !q || s.fullName.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      const mD = !dept || s.department === dept;
      return mQ && mD;
    });

    const tbody = document.getElementById('attMarkTableBody');
    tbody.innerHTML = list.map((s) => {
      const st = workingDraft[s.id] || 'Present';
      return `
        <tr>
          <td><strong>${App.escapeHtml(s.id)}</strong></td>
          <td>
            <div class="student-cell">
              ${App.renderAvatar(s, 'avatar-sm')}
              <div>
                <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="student-cell-name auth-link">${App.escapeHtml(s.fullName)}</a>
                <div class="student-cell-sub">Year ${s.year} • Sem ${s.semester}</div>
              </div>
            </div>
          </td>
          <td>${App.escapeHtml(DEPT_CODES[s.department] || s.department)}</td>
          <td>
            <span class="badge ${s.attendancePercent >= 85 ? 'badge-success' : s.attendancePercent >= 75 ? 'badge-warning' : 'badge-danger'}">${s.attendancePercent}%</span>
          </td>
          <td>
            <div class="att-toggle-group" data-stu="${App.escapeHtml(s.id)}">
              <button type="button" class="att-pill ${st === 'Present' ? 'active-present' : ''}" data-status="Present">Present</button>
              <button type="button" class="att-pill ${st === 'Late' ? 'active-late' : ''}" data-status="Late">Late</button>
              <button type="button" class="att-pill ${st === 'Absent' ? 'active-absent' : ''}" data-status="Absent">Absent</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    renderStats(db);
    App.refreshIcons();
  }

  function renderMonthlyReport() {
    const db = Storage.getData();
    const dates = Object.keys(db.attendance).sort();

    const tbody = document.getElementById('attMonthlyTableBody');
    tbody.innerHTML = db.students.map((s) => {
      let present = 0, late = 0, absent = 0;
      dates.forEach((d) => {
        const st = db.attendance[d][s.id];
        if (st === 'Present') present++;
        else if (st === 'Late') late++;
        else if (st === 'Absent') absent++;
      });
      const pct = s.attendancePercent;
      const barClass = pct < 75 ? 'danger' : pct < 85 ? 'warning' : '';
      return `
        <tr>
          <td>
            <div class="student-cell">
              ${App.renderAvatar(s, 'avatar-sm')}
              <div>
                <div class="student-cell-name">${App.escapeHtml(s.fullName)}</div>
                <div class="student-cell-sub">${App.escapeHtml(s.id)}</div>
              </div>
            </div>
          </td>
          <td>${App.escapeHtml(DEPT_CODES[s.department] || s.department)}</td>
          <td>${present}</td>
          <td>${late}</td>
          <td>${absent}</td>
          <td><strong>${pct}%</strong></td>
          <td style="min-width:140px;">
            <div class="progress-track"><div class="progress-fill ${barClass}" style="width:${pct}%;"></div></div>
          </td>
        </tr>
      `;
    }).join('');

    const shortageStudents = db.students.filter((s) => s.attendancePercent < 75);
    document.getElementById('attShortageList').innerHTML = shortageStudents.length
      ? shortageStudents.map((s) => `
        <div class="feed-item">
          ${App.renderAvatar(s, 'avatar-sm')}
          <div class="feed-content">
            <div class="feed-title">${App.escapeHtml(s.fullName)} (${App.escapeHtml(s.id)})</div>
            <div class="feed-desc">${App.escapeHtml(s.department)} • Guardian: ${App.escapeHtml(s.parent?.guardianContact || '')}</div>
          </div>
          <span class="badge badge-danger">${s.attendancePercent}%</span>
        </div>
      `).join('')
      : '<p style="color:var(--primary);font-size:0.88rem;">All students currently meet the 75% attendance requirement.</p>';

    if (window.Chart) {
      if (deptChart) deptChart.destroy();
      const labels = DEPARTMENTS.map((d) => DEPT_CODES[d]);
      const data = DEPARTMENTS.map((d) => {
        const list = db.students.filter((s) => s.department === d);
        return list.length ? Math.round(list.reduce((a, s) => a + s.attendancePercent, 0) / list.length) : 0;
      });
      deptChart = new Chart(document.getElementById('attDeptChart'), {
        type: 'bar',
        data: {
          labels,
          datasets: [{ label: 'Avg Attendance %', data, backgroundColor: '#059669', borderRadius: 6 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { min: 0, max: 100 } }
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('attendance', 'Attendance', 'StudentInfo ERP / Attendance Management')) return;

    const deptSel = document.getElementById('attDeptFilter');
    DEPARTMENTS.forEach((d) => {
      deptSel.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    const db = Storage.getData();
    const dates = Object.keys(db.attendance).sort();
    currentDate = dates[dates.length - 1] || new Date().toISOString().slice(0, 10);
    const picker = document.getElementById('attDatePicker');
    picker.value = currentDate;

    loadDraftForDate(currentDate);
    renderMarkTable();
    renderMonthlyReport();

    picker.addEventListener('change', (e) => {
      currentDate = e.target.value;
      loadDraftForDate(currentDate);
      renderMarkTable();
    });

    document.getElementById('attSearchInput').addEventListener('input', renderMarkTable);
    deptSel.addEventListener('change', renderMarkTable);

    document.getElementById('attMarkTableBody').addEventListener('click', (e) => {
      const btn = e.target.closest('.att-pill');
      if (!btn) return;
      const group = btn.closest('.att-toggle-group');
      const stuId = group.getAttribute('data-stu');
      workingDraft[stuId] = btn.getAttribute('data-status');
      renderMarkTable();
    });

    document.getElementById('markAllPresentBtn').addEventListener('click', () => {
      Object.keys(workingDraft).forEach((k) => { workingDraft[k] = 'Present'; });
      renderMarkTable();
      App.showToast('Marked all students as Present in draft. Click Save Attendance to commit.', 'info');
    });

    document.getElementById('saveAttendanceBtn').addEventListener('click', () => {
      Storage.saveAttendanceForDate(currentDate, workingDraft);
      App.showToast(`Attendance saved for ${Storage.formatDate(currentDate)}!`);
      renderMarkTable();
      renderMonthlyReport();
    });

    document.getElementById('attTabsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('#attTabsNav .tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`att-tab-${tab}`).classList.add('active');
      if (tab === 'monthly') renderMonthlyReport();
    });

    document.getElementById('exportAttCsvBtn').addEventListener('click', () => {
      const latestDb = Storage.getData();
      Storage.exportCSV(
        `studentinfo_attendance_${currentDate}.csv`,
        ['Student ID', 'Full Name', 'Department', 'Selected Date Status', 'Overall Attendance %'],
        latestDb.students.map((s) => [s.id, s.fullName, s.department, workingDraft[s.id] || 'Present', s.attendancePercent + '%'])
      );
      App.showToast('Attendance CSV exported.');
    });
  });
})(window);
