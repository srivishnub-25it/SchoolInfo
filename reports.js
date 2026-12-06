/* ==========================================================================
   StudentInfo ERP - Institutional Reports & Analytics
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES } = window.SI.Constants;

  let activeReport = 'total';
  let chart1 = null;
  let chart2 = null;
  let lastExportHeaders = [];
  let lastExportRows = [];

  function destroyCharts() {
    if (chart1) { chart1.destroy(); chart1 = null; }
    if (chart2) { chart2.destroy(); chart2 = null; }
  }

  function getFilteredStudents(db) {
    const from = document.getElementById('repFromDate').value;
    const to = document.getElementById('repToDate').value;
    const dept = document.getElementById('repDeptFilter').value;

    return db.students.filter((s) => {
      const mDept = !dept || s.department === dept;
      const mFrom = !from || String(s.enrollmentDate) >= from;
      const mTo = !to || String(s.enrollmentDate) <= to;
      return mDept && mFrom && mTo;
    });
  }

  function setTable(headers, rows) {
    lastExportHeaders = headers;
    lastExportRows = rows;
    document.getElementById('reportTableHead').innerHTML = `<tr>${headers.map((h) => `<th>${App.escapeHtml(h)}</th>`).join('')}</tr>`;
    document.getElementById('reportTableBody').innerHTML = rows.length
      ? rows.map((r) => `<tr>${r.map((cell) => `<td>${App.escapeHtml(String(cell))}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${headers.length}"><div class="empty-state"><p>No matching data for selected filters.</p></div></td></tr>`;
    document.getElementById('reportRecordCount').textContent = `${rows.length} Row${rows.length === 1 ? '' : 's'}`;
  }

  function renderReport() {
    const db = Storage.getData();
    const students = getFilteredStudents(db);
    destroyCharts();

    const titleEl = document.getElementById('reportHeaderTitle');
    const c1Title = document.getElementById('repChart1Title');
    const c2Title = document.getElementById('repChart2Title');

    if (activeReport === 'total') {
      titleEl.textContent = 'Total Student Registry Report';
      c1Title.textContent = 'Students by Academic Status';
      c2Title.textContent = 'Students by Gender';

      const statuses = ['Active', 'On Leave', 'Probation', 'Graduated'];
      const stCounts = statuses.map((st) => students.filter((s) => s.academicStatus === st).length);
      const genders = ['Female', 'Male'];
      const gCounts = genders.map((g) => students.filter((s) => s.gender === g).length);

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'bar',
        data: { labels: statuses, datasets: [{ label: 'Students', data: stCounts, backgroundColor: ['#059669', '#F59E0B', '#EF4444', '#0284C7'], borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'doughnut',
        data: { labels: genders, datasets: [{ data: gCounts, backgroundColor: ['#059669', '#0284C7'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });

      setTable(
        ['Student ID', 'Full Name', 'Department', 'Year', 'City', 'CGPA', 'Attendance %', 'Status'],
        students.map((s) => [s.id, s.fullName, DEPT_CODES[s.department] || s.department, `Year ${s.year}`, s.city, s.cgpa, `${s.attendancePercent}%`, s.academicStatus])
      );
    } else if (activeReport === 'department') {
      titleEl.textContent = 'Department-wise Distribution Report';
      c1Title.textContent = 'Headcount by Department';
      c2Title.textContent = 'Average CGPA by Department';

      const rows = DEPARTMENTS.map((d) => {
        const list = students.filter((s) => s.department === d);
        const avgCgpa = list.length ? (list.reduce((a, s) => a + Number(s.cgpa), 0) / list.length).toFixed(2) : '0.00';
        const avgAtt = list.length ? Math.round(list.reduce((a, s) => a + Number(s.attendancePercent), 0) / list.length) : 0;
        return [d, DEPT_CODES[d], list.length, avgCgpa, `${avgAtt}%`];
      });

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'bar',
        data: { labels: rows.map((r) => r[1]), datasets: [{ label: 'Students', data: rows.map((r) => r[2]), backgroundColor: '#059669', borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'line',
        data: { labels: rows.map((r) => r[1]), datasets: [{ label: 'Avg CGPA', data: rows.map((r) => Number(r[3])), borderColor: '#0284C7', tension: 0.3 }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 10 } } }
      });

      setTable(['Department Name', 'Code', 'Total Students', 'Average CGPA', 'Average Attendance'], rows);
    } else if (activeReport === 'year') {
      titleEl.textContent = 'Year-wise Enrollment Report';
      c1Title.textContent = 'Students by Year of Study';
      c2Title.textContent = 'Enrollment by Intake Year';

      const years = [1, 2, 3, 4];
      const yrRows = years.map((y) => {
        const list = students.filter((s) => Number(s.year) === y);
        const active = list.filter((s) => s.academicStatus === 'Active').length;
        const avgCgpa = list.length ? (list.reduce((a, s) => a + Number(s.cgpa), 0) / list.length).toFixed(2) : '0.00';
        return [`Year ${y}`, list.length, active, avgCgpa];
      });

      const intakes = ['2023', '2024', '2025', '2026'];
      const intakeCounts = intakes.map((yr) => students.filter((s) => String(s.enrollmentDate).startsWith(yr)).length);

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'bar',
        data: { labels: yrRows.map((r) => r[0]), datasets: [{ label: 'Enrolled', data: yrRows.map((r) => r[1]), backgroundColor: '#059669', borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'pie',
        data: { labels: intakes.map((y) => `${y} Batch`), datasets: [{ data: intakeCounts, backgroundColor: ['#047857', '#059669', '#10B981', '#0284C7'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });

      setTable(['Academic Year', 'Total Students', 'Active Students', 'Average CGPA'], yrRows);
    } else if (activeReport === 'academic') {
      titleEl.textContent = 'Academic Performance Report';
      c1Title.textContent = 'CGPA Band Distribution';
      c2Title.textContent = 'Grade Distribution Across Subjects';

      const bands = ['9.0+ (Distinction)', '8.0 - 8.99 (First Class)', '7.0 - 7.99', '< 7.0'];
      const bandCounts = [
        students.filter((s) => s.cgpa >= 9).length,
        students.filter((s) => s.cgpa >= 8 && s.cgpa < 9).length,
        students.filter((s) => s.cgpa >= 7 && s.cgpa < 8).length,
        students.filter((s) => s.cgpa < 7).length
      ];

      const grades = ['O', 'A+', 'A', 'B+', 'B', 'RA'];
      const stuIds = new Set(students.map((s) => s.id));
      const relAca = db.academics.filter((a) => stuIds.has(a.studentId));
      const gCounts = grades.map((g) => relAca.filter((a) => a.grade === g).length);

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'doughnut',
        data: { labels: bands, datasets: [{ data: bandCounts, backgroundColor: ['#059669', '#10B981', '#F59E0B', '#EF4444'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'bar',
        data: { labels: grades, datasets: [{ label: 'Subjects', data: gCounts, backgroundColor: '#0284C7', borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false }
      });

      const sorted = [...students].sort((a, b) => b.cgpa - a.cgpa);
      setTable(
        ['Rank', 'Student ID', 'Full Name', 'Department', 'Year', 'CGPA', 'Classification'],
        sorted.map((s, idx) => [
          idx + 1, s.id, s.fullName, DEPT_CODES[s.department] || s.department, `Year ${s.year}`,
          Number(s.cgpa).toFixed(2),
          s.cgpa >= 9 ? 'First Class Distinction' : s.cgpa >= 8 ? 'First Class' : 'Second Class'
        ])
      );
    } else if (activeReport === 'attendance') {
      titleEl.textContent = 'Attendance Compliance Report';
      c1Title.textContent = 'Attendance Threshold Breakdown';
      c2Title.textContent = 'Department Attendance %';

      const attBands = ['>= 90% (Excellent)', '75% - 89% (Safe)', '< 75% (Shortage)'];
      const attCounts = [
        students.filter((s) => s.attendancePercent >= 90).length,
        students.filter((s) => s.attendancePercent >= 75 && s.attendancePercent < 90).length,
        students.filter((s) => s.attendancePercent < 75).length
      ];

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'pie',
        data: { labels: attBands, datasets: [{ data: attCounts, backgroundColor: ['#059669', '#0284C7', '#EF4444'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'bar',
        data: {
          labels: DEPARTMENTS.map((d) => DEPT_CODES[d]),
          datasets: [{
            label: 'Avg %',
            data: DEPARTMENTS.map((d) => {
              const l = students.filter((s) => s.department === d);
              return l.length ? Math.round(l.reduce((a, s) => a + s.attendancePercent, 0) / l.length) : 0;
            }),
            backgroundColor: '#059669',
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }
      });

      setTable(
        ['Student ID', 'Full Name', 'Department', 'Attendance %', 'Exam Eligibility'],
        students.map((s) => [s.id, s.fullName, DEPT_CODES[s.department], `${s.attendancePercent}%`, s.attendancePercent >= 75 ? 'Eligible' : 'Condonation / Shortage'])
      );
    } else if (activeReport === 'fees') {
      titleEl.textContent = 'Fee Collection & Receivables Report';
      c1Title.textContent = 'Collected vs Pending (INR)';
      c2Title.textContent = 'Payment Status Count';

      let collected = 0, pending = 0, paid = 0, partial = 0, unpaid = 0;
      const feeRows = students.map((s) => {
        const f = db.fees[s.id] || { totalFee: 0, paidAmount: 0, status: 'Pending' };
        const bal = Math.max(0, f.totalFee - f.paidAmount);
        collected += f.paidAmount;
        pending += bal;
        if (f.status === 'Paid') paid++;
        else if (f.status === 'Partial') partial++;
        else unpaid++;
        return [s.id, s.fullName, DEPT_CODES[s.department], Storage.formatINR(f.totalFee), Storage.formatINR(f.paidAmount), Storage.formatINR(bal), f.status];
      });

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'doughnut',
        data: { labels: ['Collected', 'Pending'], datasets: [{ data: [collected, pending], backgroundColor: ['#059669', '#F59E0B'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'bar',
        data: { labels: ['Paid', 'Partial', 'Pending'], datasets: [{ label: 'Students', data: [paid, partial, unpaid], backgroundColor: ['#059669', '#F59E0B', '#EF4444'], borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false }
      });

      setTable(['Student ID', 'Full Name', 'Department', 'Total Fee', 'Paid', 'Balance', 'Status'], feeRows);
    } else if (activeReport === 'demographics') {
      titleEl.textContent = 'Student Demographic Report (Tamil Nadu)';
      c1Title.textContent = 'Students by City / District';
      c2Title.textContent = 'Blood Group Distribution';

      const cityMap = {};
      const bloodMap = {};
      students.forEach((s) => {
        cityMap[s.city || 'Coimbatore'] = (cityMap[s.city || 'Coimbatore'] || 0) + 1;
        bloodMap[s.bloodGroup || 'O+'] = (bloodMap[s.bloodGroup || 'O+'] || 0) + 1;
      });

      chart1 = new Chart(document.getElementById('reportPrimaryChart'), {
        type: 'bar',
        data: { labels: Object.keys(cityMap), datasets: [{ label: 'Students', data: Object.values(cityMap), backgroundColor: '#059669', borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
      chart2 = new Chart(document.getElementById('reportSecondaryChart'), {
        type: 'pie',
        data: { labels: Object.keys(bloodMap), datasets: [{ data: Object.values(bloodMap), backgroundColor: ['#059669', '#0284C7', '#0D9488', '#F59E0B', '#6366F1', '#EF4444', '#10B981', '#047857'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });

      setTable(
        ['Student ID', 'Full Name', 'Gender', 'Blood Group', 'City', 'PIN Code', 'Guardian'],
        students.map((s) => [s.id, s.fullName, s.gender, s.bloodGroup, s.city, s.pinCode, s.parent?.fatherName || '—'])
      );
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('reports', 'Reports', 'StudentInfo ERP / Reports & Analytics')) return;

    const deptSel = document.getElementById('repDeptFilter');
    DEPARTMENTS.forEach((d) => {
      deptSel.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    document.getElementById('reportTypeTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.report-pill-card');
      if (!btn) return;
      document.querySelectorAll('.report-pill-card').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeReport = btn.getAttribute('data-report');
      renderReport();
    });

    document.getElementById('repFromDate').addEventListener('change', renderReport);
    document.getElementById('repToDate').addEventListener('change', renderReport);
    deptSel.addEventListener('change', renderReport);

    document.getElementById('resetReportFiltersBtn').addEventListener('click', () => {
      document.getElementById('repFromDate').value = '';
      document.getElementById('repToDate').value = '';
      deptSel.value = '';
      renderReport();
    });

    document.getElementById('exportReportCsvBtn').addEventListener('click', () => {
      Storage.exportCSV(`studentinfo_${activeReport}_report.csv`, lastExportHeaders, lastExportRows);
      App.showToast(`Exported ${activeReport} report to CSV.`);
    });

    renderReport();
  });
})(window);
