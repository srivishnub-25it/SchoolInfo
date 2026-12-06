/* ==========================================================================
   StudentInfo ERP - Dashboard Analytics & Charts
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES } = window.SI.Constants;

  const chartInstances = {};

  function getChartColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: isDark ? '#94A3B8' : '#64748B',
      grid: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)'
    };
  }

  function destroyChart(key) {
    if (chartInstances[key]) {
      chartInstances[key].destroy();
      delete chartInstances[key];
    }
  }

  function renderStats(db) {
    const students = db.students;
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.academicStatus === 'Active').length;
    const newAdmissions = students.filter((s) => String(s.enrollmentDate || '').startsWith('2026')).length;
    const avgAttendance = totalStudents
      ? Math.round(students.reduce((acc, s) => acc + Number(s.attendancePercent || 0), 0) / totalStudents)
      : 0;

    let totalCollected = 0;
    let totalPending = 0;
    Object.values(db.fees).forEach((f) => {
      totalCollected += Number(f.paidAmount || 0);
      totalPending += Math.max(0, Number(f.totalFee || 0) - Number(f.paidAmount || 0));
    });

    const stats = [
      { label: 'Total Students', value: totalStudents, meta: 'Across 7 departments', icon: 'users', tone: '' },
      { label: 'Active Students', value: activeStudents, meta: `${totalStudents ? Math.round((activeStudents / totalStudents) * 100) : 0}% active roll`, icon: 'user-check', tone: '' },
      { label: 'New Admissions', value: newAdmissions, meta: '2026-27 Academic Batch', icon: 'user-plus', tone: 'blue' },
      { label: 'Avg. Attendance', value: `${avgAttendance}%`, meta: 'Target threshold: 75%', icon: 'calendar-check', tone: '' },
      { label: 'Fee Collected', value: Storage.formatINR(totalCollected), meta: 'Verified receipts', icon: 'indian-rupee', tone: '' },
      { label: 'Pending Fees', value: Storage.formatINR(totalPending), meta: 'Due before 18 Dec', icon: 'clock', tone: 'amber' }
    ];

    document.getElementById('dashboardStatsGrid').innerHTML = stats.map((st) => `
      <div class="stat-card">
        <div class="stat-top">
          <span class="stat-label">${App.escapeHtml(st.label)}</span>
          <span class="stat-icon ${st.tone}"><i data-lucide="${st.icon}"></i></span>
        </div>
        <div class="stat-value">${App.escapeHtml(String(st.value))}</div>
        <div class="stat-meta"><span class="up">●</span> ${App.escapeHtml(st.meta)}</div>
      </div>
    `).join('');
  }

  function renderCharts(db) {
    if (!window.Chart) return;
    const colors = getChartColors();
    const students = db.students;

    // 1. Enrollment Trend (by Batch Year)
    destroyChart('enrollment');
    const batchYears = ['2023', '2024', '2025', '2026'];
    const batchCounts = batchYears.map(
      (yr) => students.filter((s) => String(s.enrollmentDate || '').startsWith(yr)).length
    );
    const cumulative = [];
    batchCounts.reduce((acc, v, i) => (cumulative[i] = acc + v), 0);

    chartInstances.enrollment = new Chart(document.getElementById('enrollmentChart'), {
      type: 'line',
      data: {
        labels: ['2023 Batch (IV Yr)', '2024 Batch (III Yr)', '2025 Batch (II Yr)', '2026 Batch (I Yr)'],
        datasets: [
          {
            label: 'New Intake',
            data: batchCounts,
            borderColor: '#059669',
            backgroundColor: 'rgba(5, 150, 105, 0.14)',
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointRadius: 5,
            pointBackgroundColor: '#059669'
          },
          {
            label: 'Cumulative Strength',
            data: cumulative,
            borderColor: '#0284C7',
            borderDash: [6, 4],
            borderWidth: 2,
            fill: false,
            tension: 0.3,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: colors.text } } },
        scales: {
          x: { ticks: { color: colors.text }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: colors.text, precision: 0 }, grid: { color: colors.grid } }
        }
      }
    });

    // 2. Department-wise Distribution
    destroyChart('dept');
    const deptLabels = DEPARTMENTS.map((d) => DEPT_CODES[d]);
    const deptCounts = DEPARTMENTS.map((d) => students.filter((s) => s.department === d).length);
    chartInstances.dept = new Chart(document.getElementById('departmentChart'), {
      type: 'doughnut',
      data: {
        labels: deptLabels,
        datasets: [{
          data: deptCounts,
          backgroundColor: ['#059669', '#047857', '#10B981', '#0284C7', '#0D9488', '#F59E0B', '#6366F1'],
          borderWidth: 2,
          borderColor: 'transparent'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 12, padding: 12 } }
        }
      }
    });

    // 3. Academic Performance (Avg CGPA per Dept)
    destroyChart('academic');
    const deptCgpa = DEPARTMENTS.map((d) => {
      const list = students.filter((s) => s.department === d);
      if (!list.length) return 0;
      return Number((list.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) / list.length).toFixed(2));
    });
    chartInstances.academic = new Chart(document.getElementById('academicPerfChart'), {
      type: 'bar',
      data: {
        labels: deptLabels,
        datasets: [{
          label: 'Avg CGPA',
          data: deptCgpa,
          backgroundColor: '#059669',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: colors.text }, grid: { display: false } },
          y: { min: 0, max: 10, ticks: { color: colors.text }, grid: { color: colors.grid } }
        }
      }
    });

    // 4. Attendance Overview (Last 6 Recorded Dates)
    destroyChart('attendance');
    const dates = Object.keys(db.attendance).sort().slice(-6);
    const presentCounts = dates.map((d) => Object.values(db.attendance[d]).filter((v) => v === 'Present').length);
    const lateCounts = dates.map((d) => Object.values(db.attendance[d]).filter((v) => v === 'Late').length);
    const absentCounts = dates.map((d) => Object.values(db.attendance[d]).filter((v) => v === 'Absent').length);

    chartInstances.attendance = new Chart(document.getElementById('attendanceChart'), {
      type: 'bar',
      data: {
        labels: dates.map((d) => d.slice(5)),
        datasets: [
          { label: 'Present', data: presentCounts, backgroundColor: '#059669', borderRadius: 4 },
          { label: 'Late', data: lateCounts, backgroundColor: '#F59E0B', borderRadius: 4 },
          { label: 'Absent', data: absentCounts, backgroundColor: '#EF4444', borderRadius: 4 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 10 } } },
        scales: {
          x: { stacked: true, ticks: { color: colors.text }, grid: { display: false } },
          y: { stacked: true, ticks: { color: colors.text }, grid: { color: colors.grid } }
        }
      }
    });

    // 5. Fee Collection Overview
    destroyChart('fees');
    const paidCount = Object.values(db.fees).filter((f) => f.status === 'Paid').length;
    const partialCount = Object.values(db.fees).filter((f) => f.status === 'Partial').length;
    const pendingCount = Object.values(db.fees).filter((f) => f.status === 'Pending').length;
    chartInstances.fees = new Chart(document.getElementById('feeOverviewChart'), {
      type: 'pie',
      data: {
        labels: [`Paid (${paidCount})`, `Partial (${partialCount})`, `Pending (${pendingCount})`],
        datasets: [{
          data: [paidCount, partialCount, pendingCount],
          backgroundColor: ['#059669', '#F59E0B', '#EF4444'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 12 } }
        }
      }
    });
  }

  function renderFeeds(db) {
    // Recent Registrations
    const recent = [...db.students]
      .sort((a, b) => String(b.enrollmentDate).localeCompare(String(a.enrollmentDate)))
      .slice(0, 5);

    document.getElementById('recentRegistrationsList').innerHTML = recent.map((s) => `
      <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="feed-item">
        ${App.renderAvatar(s, 'avatar-sm')}
        <div class="feed-content">
          <div class="feed-title">${App.escapeHtml(s.fullName)}</div>
          <div class="feed-desc">${App.escapeHtml(s.id)} • ${App.escapeHtml(DEPT_CODES[s.department] || s.department)}</div>
        </div>
        <span class="feed-time">${Storage.formatDate(s.enrollmentDate)}</span>
      </a>
    `).join('');

    // Recent Activities
    document.getElementById('recentActivitiesList').innerHTML = db.activities.slice(0, 5).map((a) => `
      <div class="feed-item">
        <div class="feed-dot"><i data-lucide="${App.escapeHtml(a.icon || 'activity')}"></i></div>
        <div class="feed-content">
          <div class="feed-title">${App.escapeHtml(a.title)}</div>
          <div class="feed-desc">${App.escapeHtml(a.desc)}</div>
        </div>
        <span class="feed-time">${App.escapeHtml(a.time)}</span>
      </div>
    `).join('');

    // Upcoming Events
    document.getElementById('upcomingEventsList').innerHTML = db.events.map((ev) => `
      <div class="feed-item">
        <div class="event-date-box">
          <span class="day">${App.escapeHtml(ev.day)}</span>
          <span class="mon">${App.escapeHtml(ev.month)}</span>
        </div>
        <div class="feed-content">
          <div class="feed-title">${App.escapeHtml(ev.title)}</div>
          <div class="feed-desc">${App.escapeHtml(ev.location)}</div>
        </div>
        <span class="badge badge-neutral">${App.escapeHtml(ev.tag)}</span>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const session = App.renderAppShell('dashboard', 'Dashboard', 'StudentInfo ERP / Dashboard');
    if (!session) return;

    const welcomeEl = document.getElementById('welcomeHeading');
    if (welcomeEl) welcomeEl.textContent = `Welcome, ${session.name}`;

    const db = Storage.getData();
    renderStats(db);
    renderFeeds(db);
    renderCharts(db);
    App.refreshIcons();

    window.addEventListener('themechange', () => {
      renderCharts(Storage.getData());
    });
  });
})(window);
