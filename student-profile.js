/* ==========================================================================
   StudentInfo ERP - Student 360° Profile Page
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS } = window.SI.Constants;

  let activeStudentId = null;

  function getSelectedStudent(db) {
    const params = new URLSearchParams(window.location.search);
    const qId = params.get('id');
    if (qId && db.students.some((s) => s.id === qId)) return db.students.find((s) => s.id === qId);
    if (activeStudentId && db.students.some((s) => s.id === activeStudentId)) {
      return db.students.find((s) => s.id === activeStudentId);
    }
    return db.students[0] || null;
  }

  function renderProfile() {
    const db = Storage.getData();
    const stu = getSelectedStudent(db);
    if (!stu) {
      document.getElementById('profileBanner').innerHTML = '<p>No students available in the database.</p>';
      return;
    }
    activeStudentId = stu.id;

    // Update Switcher
    const switcher = document.getElementById('profileStudentSwitcher');
    switcher.innerHTML = db.students.map((s) =>
      `<option value="${App.escapeHtml(s.id)}" ${s.id === stu.id ? 'selected' : ''}>${App.escapeHtml(s.id)} — ${App.escapeHtml(s.fullName)}</option>`
    ).join('');

    const feeRec = db.fees[stu.id] || { totalFee: 0, paidAmount: 0, status: 'Pending' };
    const acaRecs = db.academics.filter((a) => a.studentId === stu.id);
    const docs = db.documents.filter((d) => d.studentId === stu.id);

    // Banner
    document.getElementById('profileBanner').innerHTML = `
      <div class="profile-identity">
        ${App.renderAvatar(stu, 'avatar-lg')}
        <div>
          <h2>${App.escapeHtml(stu.fullName)}</h2>
          <div style="font-size:0.9rem;color:#D1FAE5;margin-top:2px;">${App.escapeHtml(stu.department)}</div>
          <div class="profile-meta-chips">
            <span class="profile-chip">${App.escapeHtml(stu.id)}</span>
            <span class="profile-chip">Year ${stu.year} • Semester ${stu.semester}</span>
            <span class="profile-chip">Status: ${App.escapeHtml(stu.academicStatus)}</span>
            <span class="profile-chip">${App.escapeHtml(stu.city || 'Coimbatore')}, TN</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="academics.html?student=${encodeURIComponent(stu.id)}" class="btn btn-secondary btn-sm">
          <i data-lucide="file-text"></i> View Transcript
        </a>
        <a href="fees.html?student=${encodeURIComponent(stu.id)}" class="btn btn-secondary btn-sm">
          <i data-lucide="indian-rupee"></i> Manage Fees
        </a>
      </div>
    `;

    // Metrics Strip
    document.getElementById('profileMetricsGrid').innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Cumulative CGPA</span><span class="stat-icon"><i data-lucide="award"></i></span></div>
        <div class="stat-value">${Number(stu.cgpa || 0).toFixed(2)}</div>
        <div class="stat-meta">Scale of 10.0 • ${acaRecs.length} subjects</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Attendance</span><span class="stat-icon ${stu.attendancePercent < 75 ? 'red' : ''}"><i data-lucide="calendar-check"></i></span></div>
        <div class="stat-value">${stu.attendancePercent}%</div>
        <div class="stat-meta">${stu.attendancePercent >= 75 ? 'Eligible for Anna Univ Exams' : 'Shortage Warning (<75%)'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Fee Status</span><span class="stat-icon ${feeRec.status === 'Pending' ? 'amber' : ''}"><i data-lucide="indian-rupee"></i></span></div>
        <div class="stat-value">${App.escapeHtml(feeRec.status)}</div>
        <div class="stat-meta">Paid ${Storage.formatINR(feeRec.paidAmount)} / ${Storage.formatINR(feeRec.totalFee)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Uploaded Docs</span><span class="stat-icon blue"><i data-lucide="folder-check"></i></span></div>
        <div class="stat-value">${docs.length}</div>
        <div class="stat-meta">Enrolled ${Storage.formatDate(stu.enrollmentDate)}</div>
      </div>
    `;

    // Tab 1: Overview
    const stuActivities = db.activities.filter(
      (a) => a.desc.includes(stu.fullName) || a.desc.includes(stu.id)
    ).slice(0, 4);

    document.getElementById('tab-overview').innerHTML = `
      <div class="dashboard-grid-2" style="margin-bottom:0;">
        <div>
          <h4 style="margin-bottom:14px;">Personal &amp; Contact Information</h4>
          <div class="info-kv-grid">
            <div class="kv-item"><div class="kv-label">Date of Birth</div><div class="kv-val">${Storage.formatDate(stu.dob)}</div></div>
            <div class="kv-item"><div class="kv-label">Gender</div><div class="kv-val">${App.escapeHtml(stu.gender || '—')}</div></div>
            <div class="kv-item"><div class="kv-label">Blood Group</div><div class="kv-val">${App.escapeHtml(stu.bloodGroup || '—')}</div></div>
            <div class="kv-item"><div class="kv-label">Nationality</div><div class="kv-val">${App.escapeHtml(stu.nationality || 'Indian')}</div></div>
            <div class="kv-item"><div class="kv-label">Email</div><div class="kv-val">${App.escapeHtml(stu.email)}</div></div>
            <div class="kv-item"><div class="kv-label">Phone</div><div class="kv-val">${App.escapeHtml(stu.phone)}</div></div>
            <div class="kv-item" style="grid-column:1/-1;"><div class="kv-label">Permanent Address</div><div class="kv-val">${App.escapeHtml(stu.permanentAddress)}</div></div>
            <div class="kv-item" style="grid-column:1/-1;"><div class="kv-label">Current Address</div><div class="kv-val">${App.escapeHtml(stu.currentAddress)}</div></div>
          </div>
        </div>
        <div>
          <h4 style="margin-bottom:14px;">Parent / Guardian &amp; Recent Activity</h4>
          <div class="info-kv-grid" style="margin-bottom:22px;">
            <div class="kv-item"><div class="kv-label">Father's Name</div><div class="kv-val">${App.escapeHtml(stu.parent?.fatherName || '—')}</div></div>
            <div class="kv-item"><div class="kv-label">Mother's Name</div><div class="kv-val">${App.escapeHtml(stu.parent?.motherName || '—')}</div></div>
            <div class="kv-item"><div class="kv-label">Guardian Contact</div><div class="kv-val">${App.escapeHtml(stu.parent?.guardianContact || '—')}</div></div>
            <div class="kv-item"><div class="kv-label">Guardian Email</div><div class="kv-val">${App.escapeHtml(stu.parent?.guardianEmail || '—')}</div></div>
          </div>
          <h4 style="margin-bottom:10px;">Recent Student Activities</h4>
          ${stuActivities.length ? stuActivities.map((a) => `
            <div class="feed-item">
              <div class="feed-dot"><i data-lucide="activity"></i></div>
              <div class="feed-content">
                <div class="feed-title">${App.escapeHtml(a.title)}</div>
                <div class="feed-desc">${App.escapeHtml(a.desc)}</div>
              </div>
              <span class="feed-time">${App.escapeHtml(a.time)}</span>
            </div>
          `).join('') : '<p style="font-size:0.86rem;color:var(--text-secondary);">No recent portal actions logged for this student.</p>'}
        </div>
      </div>
    `;

    // Tab 2: Academic Records
    document.getElementById('tab-academics').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <div><strong>Semester Performance</strong> — Overall CGPA: <span class="badge badge-success">${Number(stu.cgpa).toFixed(2)}</span></div>
        <a href="academics.html?student=${encodeURIComponent(stu.id)}" class="btn btn-soft btn-sm">Open in Academic Records</a>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr><th>Code</th><th>Subject Name</th><th>Sem</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th></tr></thead>
          <tbody>
            ${acaRecs.length ? acaRecs.map((r) => `
              <tr>
                <td><strong>${App.escapeHtml(r.subjectCode)}</strong></td>
                <td>${App.escapeHtml(r.subjectName)}</td>
                <td>Sem ${r.semester}</td>
                <td>${r.internalMarks}/40</td>
                <td>${r.externalMarks}/60</td>
                <td><strong>${r.totalMarks}/100</strong></td>
                <td><span class="badge badge-success">${App.escapeHtml(r.grade)}</span></td>
              </tr>
            `).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);">No subject marks recorded yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    // Tab 3: Attendance
    const dates = Object.keys(db.attendance).sort().reverse();
    const attRows = dates.map((d) => ({ date: d, status: db.attendance[d][stu.id] })).filter((x) => x.status);
    document.getElementById('tab-attendance').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <div><strong>Overall Attendance:</strong> ${stu.attendancePercent}% (${attRows.length} recorded days)</div>
        <a href="attendance.html" class="btn btn-soft btn-sm">Mark Daily Attendance</a>
      </div>
      <div class="progress-track" style="margin-bottom:18px;">
        <div class="progress-fill ${stu.attendancePercent < 75 ? 'danger' : stu.attendancePercent < 85 ? 'warning' : ''}" style="width:${stu.attendancePercent}%;"></div>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Day Status</th></tr></thead>
          <tbody>
            ${attRows.map((row) => `
              <tr>
                <td>${Storage.formatDate(row.date)}</td>
                <td><span class="badge ${row.status === 'Present' ? 'badge-success' : row.status === 'Late' ? 'badge-warning' : 'badge-danger'}">${row.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    // Tab 4: Fees
    const payHist = db.paymentHistory.filter((p) => p.studentId === stu.id);
    const balance = Math.max(0, (feeRec.totalFee || 0) - (feeRec.paidAmount || 0));
    document.getElementById('tab-fees').innerHTML = `
      <div class="info-kv-grid" style="margin-bottom:18px;">
        <div class="kv-item"><div class="kv-label">Tuition Fee</div><div class="kv-val">${Storage.formatINR(feeRec.tuitionFee)}</div></div>
        <div class="kv-item"><div class="kv-label">Exam Fee</div><div class="kv-val">${Storage.formatINR(feeRec.examFee)}</div></div>
        <div class="kv-item"><div class="kv-label">Transport Fee</div><div class="kv-val">${Storage.formatINR(feeRec.transportFee)}</div></div>
        <div class="kv-item"><div class="kv-label">Hostel Fee</div><div class="kv-val">${Storage.formatINR(feeRec.hostelFee)}</div></div>
        <div class="kv-item"><div class="kv-label">Total Payable</div><div class="kv-val">${Storage.formatINR(feeRec.totalFee)}</div></div>
        <div class="kv-item"><div class="kv-label">Balance Due</div><div class="kv-val" style="color:${balance > 0 ? 'var(--danger)' : 'var(--primary)'};">${Storage.formatINR(balance)}</div></div>
      </div>
      <h4 style="margin-bottom:10px;">Payment Transactions</h4>
      <div class="table-responsive">
        <table class="data-table">
          <thead><tr><th>Receipt No</th><th>Date</th><th>Mode</th><th>Amount</th><th>Remarks</th></tr></thead>
          <tbody>
            ${payHist.length ? payHist.map((p) => `
              <tr>
                <td><strong>${App.escapeHtml(p.receiptNo)}</strong></td>
                <td>${Storage.formatDate(p.date)}</td>
                <td>${App.escapeHtml(p.mode)}</td>
                <td><strong>${Storage.formatINR(p.amount)}</strong></td>
                <td>${App.escapeHtml(p.remarks)}</td>
              </tr>
            `).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">No payments recorded yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    // Tab 5: Documents
    document.getElementById('tab-documents').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <strong>Student Verification Documents (${docs.length})</strong>
        <a href="documents.html?student=${encodeURIComponent(stu.id)}" class="btn btn-soft btn-sm">Upload / Manage Documents</a>
      </div>
      ${docs.length ? `
        <div class="doc-grid">
          ${docs.map((d) => `
            <div class="doc-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-info">${App.escapeHtml(d.type)}</span>
                <span style="font-size:0.74rem;color:var(--text-muted);">${Storage.formatDate(d.uploadDate)}</span>
              </div>
              <div style="font-weight:600;font-size:0.9rem;">${App.escapeHtml(d.title)}</div>
              <div style="font-size:0.78rem;color:var(--text-secondary);">${App.escapeHtml(d.fileName)}</div>
              ${d.dataUrl ? `<a href="${d.dataUrl}" download="${App.escapeHtml(d.fileName)}" class="btn btn-secondary btn-sm"><i data-lucide="download"></i> Download</a>` : '<span style="font-size:0.76rem;color:var(--text-muted);">Metadata stored</span>'}
            </div>
          `).join('')}
        </div>
      ` : '<p style="color:var(--text-secondary);font-size:0.9rem;">No documents uploaded for this student yet.</p>'}
    `;

    App.refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('student-profile', 'Student Profile', 'StudentInfo ERP / Students / Profile')) return;

    const deptSel = document.getElementById('profEditDept');
    DEPARTMENTS.forEach((d) => {
      deptSel.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    document.getElementById('profileStudentSwitcher').addEventListener('change', (e) => {
      activeStudentId = e.target.value;
      const url = new URL(window.location.href);
      url.searchParams.set('id', activeStudentId);
      window.history.replaceState({}, '', url.toString());
      renderProfile();
    });

    document.getElementById('profileTabsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${tab}`).classList.add('active');
    });

    document.getElementById('openEditProfileBtn').addEventListener('click', () => {
      const stu = Storage.getData().students.find((s) => s.id === activeStudentId);
      if (!stu) return;
      document.getElementById('profEditName').value = stu.fullName;
      document.getElementById('profEditDept').value = stu.department;
      document.getElementById('profEditYear').value = String(stu.year);
      document.getElementById('profEditSem').value = String(stu.semester);
      document.getElementById('profEditPhone').value = stu.phone;
      document.getElementById('profEditEmail').value = stu.email;
      document.getElementById('profEditBlood').value = stu.bloodGroup || '';
      document.getElementById('profEditStatus').value = stu.academicStatus;
      document.getElementById('profEditPermAddr').value = stu.permanentAddress || '';
      document.getElementById('profEditFather').value = stu.parent?.fatherName || '';
      document.getElementById('profEditGuardPhone').value = stu.parent?.guardianContact || '';
      document.getElementById('profEditPhoto').value = '';
      App.openModal('editProfileModal');
    });

    document.getElementById('editProfileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const stu = Storage.getData().students.find((s) => s.id === activeStudentId);
      if (!stu) return;
      const updates = {
        fullName: document.getElementById('profEditName').value.trim(),
        department: document.getElementById('profEditDept').value,
        year: Number(document.getElementById('profEditYear').value),
        semester: Number(document.getElementById('profEditSem').value),
        phone: document.getElementById('profEditPhone').value.trim(),
        email: document.getElementById('profEditEmail').value.trim(),
        bloodGroup: document.getElementById('profEditBlood').value.trim(),
        academicStatus: document.getElementById('profEditStatus').value,
        permanentAddress: document.getElementById('profEditPermAddr').value.trim(),
        parent: {
          ...(stu.parent || {}),
          fatherName: document.getElementById('profEditFather').value.trim(),
          guardianContact: document.getElementById('profEditGuardPhone').value.trim()
        }
      };

      const fileInput = document.getElementById('profEditPhoto');
      if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        if (file.size > 512000) {
          App.showToast('Profile photo must be under 500 KB.', 'warning');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          updates.photo = reader.result;
          Storage.updateStudent(stu.id, updates);
          App.closeModal('editProfileModal');
          App.showToast('Student profile updated with photo.');
          renderProfile();
        };
        reader.readAsDataURL(file);
        return;
      }

      Storage.updateStudent(stu.id, updates);
      App.closeModal('editProfileModal');
      App.showToast('Student profile updated successfully.');
      renderProfile();
    });

    renderProfile();
  });
})(window);
