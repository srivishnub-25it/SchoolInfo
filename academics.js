/* ==========================================================================
   StudentInfo ERP - Academic Records & Transcript Generator
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES, SUBJECT_CATALOG } = window.SI.Constants;

  const state = {
    search: '',
    dept: '',
    sem: '',
    page: 1,
    pageSize: 12
  };

  function getJoinedRecords() {
    const db = Storage.getData();
    const stuMap = new Map(db.students.map((s) => [s.id, s]));
    return db.academics
      .map((rec) => ({ ...rec, student: stuMap.get(rec.studentId) }))
      .filter((r) => r.student)
      .filter((r) => {
        const q = state.search.toLowerCase();
        const matchSearch =
          !q ||
          r.student.fullName.toLowerCase().includes(q) ||
          r.studentId.toLowerCase().includes(q) ||
          r.subjectName.toLowerCase().includes(q) ||
          r.subjectCode.toLowerCase().includes(q);
        const matchDept = !state.dept || r.student.department === state.dept;
        const matchSem = !state.sem || String(r.semester) === String(state.sem);
        return matchSearch && matchDept && matchSem;
      });
  }

  function renderStats(db) {
    const students = db.students;
    const avgCgpa = students.length
      ? (students.reduce((acc, s) => acc + Number(s.cgpa || 0), 0) / students.length).toFixed(2)
      : '0.00';
    const maxCgpa = students.length
      ? Math.max(...students.map((s) => Number(s.cgpa || 0))).toFixed(2)
      : '0.00';
    const passCount = db.academics.filter((a) => a.grade !== 'RA').length;
    const passRate = db.academics.length ? Math.round((passCount / db.academics.length) * 100) : 100;

    document.getElementById('academicStatsGrid').innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Campus Avg. CGPA</span><span class="stat-icon"><i data-lucide="award"></i></span></div>
        <div class="stat-value">${avgCgpa}</div>
        <div class="stat-meta">Out of 10.00 scale</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Highest CGPA</span><span class="stat-icon blue"><i data-lucide="trophy"></i></span></div>
        <div class="stat-value">${maxCgpa}</div>
        <div class="stat-meta">Top academic achiever</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Subject Entries</span><span class="stat-icon"><i data-lucide="book-open"></i></span></div>
        <div class="stat-value">${db.academics.length}</div>
        <div class="stat-meta">Verified grade records</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Subject Pass Rate</span><span class="stat-icon"><i data-lucide="check-circle-2"></i></span></div>
        <div class="stat-value">${passRate}%</div>
        <div class="stat-meta">Anna Univ Grade System</div>
      </div>
    `;
  }

  function render() {
    const db = Storage.getData();
    renderStats(db);

    const rows = getJoinedRecords();
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = rows.slice(startIdx, startIdx + state.pageSize);

    const tbody = document.getElementById('academicsTableBody');
    if (pageRows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9"><div class="empty-state"><i data-lucide="book-open"></i><p>No academic records match your filters.</p></div></td></tr>';
    } else {
      tbody.innerHTML = pageRows.map((r) => `
        <tr>
          <td>
            <div class="student-cell">
              ${App.renderAvatar(r.student, 'avatar-sm')}
              <div>
                <a href="student-profile.html?id=${encodeURIComponent(r.studentId)}" class="student-cell-name auth-link">${App.escapeHtml(r.student.fullName)}</a>
                <div class="student-cell-sub">${App.escapeHtml(r.studentId)} • ${App.escapeHtml(DEPT_CODES[r.student.department] || '')}</div>
              </div>
            </div>
          </td>
          <td>
            <div style="font-weight:600;">${App.escapeHtml(r.subjectName)}</div>
            <div class="student-cell-sub">${App.escapeHtml(r.subjectCode)} • ${r.credits} Cr</div>
          </td>
          <td>Sem ${r.semester}</td>
          <td>${r.internalMarks}</td>
          <td>${r.externalMarks}</td>
          <td><strong>${r.totalMarks}</strong></td>
          <td><span class="badge ${r.grade === 'RA' ? 'badge-danger' : 'badge-success'}">${App.escapeHtml(r.grade)}</span></td>
          <td><strong>${Number(r.student.cgpa || 0).toFixed(2)}</strong></td>
          <td style="text-align:right;white-space:nowrap;">
            <button type="button" class="btn btn-secondary btn-icon" data-transcript="${App.escapeHtml(r.studentId)}" title="Generate Transcript">
              <i data-lucide="file-text"></i>
            </button>
            <button type="button" class="btn btn-secondary btn-icon" data-edit-rec="${App.escapeHtml(r.id)}" title="Edit Marks">
              <i data-lucide="pencil"></i>
            </button>
            <button type="button" class="btn btn-ghost-danger btn-icon" data-del-rec="${App.escapeHtml(r.id)}" title="Delete Record">
              <i data-lucide="trash-2"></i>
            </button>
          </td>
        </tr>
      `).join('');
    }

    const bar = document.getElementById('academicsPaginationBar');
    if (total === 0) {
      bar.innerHTML = '<span>0 records</span><div></div>';
    } else {
      let btns = `<button type="button" class="page-btn" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>Prev</button>`;
      const maxShown = Math.min(totalPages, 7);
      for (let p = 1; p <= maxShown; p++) {
        btns += `<button type="button" class="page-btn ${p === state.page ? 'active' : ''}" data-page="${p}">${p}</button>`;
      }
      btns += `<button type="button" class="page-btn" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>`;
      bar.innerHTML = `<span>Showing <strong>${startIdx + 1}–${startIdx + pageRows.length}</strong> of <strong>${total}</strong> records</span><div class="pagination-controls">${btns}</div>`;
    }

    App.refreshIcons();
  }

  function updateGradePreview() {
    const internal = Number(document.getElementById('acaInternal').value || 0);
    const external = Number(document.getElementById('acaExternal').value || 0);
    const total = internal + external;
    const { grade } = Storage.computeGrade(total);
    document.getElementById('acaGradePreview').textContent = `${total} / 100 (Grade: ${grade})`;
  }

  function renderTranscript(studentId) {
    const db = Storage.getData();
    const stu = db.students.find((s) => s.id === studentId) || db.students[0];
    if (!stu) return;

    const picker = document.getElementById('transcriptStudentPicker');
    picker.innerHTML = db.students.map((s) =>
      `<option value="${App.escapeHtml(s.id)}" ${s.id === stu.id ? 'selected' : ''}>${App.escapeHtml(s.id)} — ${App.escapeHtml(s.fullName)}</option>`
    ).join('');

    const recs = db.academics.filter((a) => a.studentId === stu.id);
    const sems = [...new Set(recs.map((r) => r.semester))].sort((a, b) => a - b);

    const semBlocks = sems.map((sem) => {
      const list = recs.filter((r) => r.semester === sem);
      let w = 0, c = 0;
      list.forEach((r) => { w += r.gradePoints * r.credits; c += r.credits; });
      const gpa = c ? (w / c).toFixed(2) : '0.00';
      return `
        <div style="margin-top:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>Semester ${sem} Performance</strong>
            <span class="badge badge-success">Semester GPA: ${gpa}</span>
          </div>
          <table class="data-table">
            <thead><tr><th>Code</th><th>Subject Name</th><th>Credits</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th></tr></thead>
            <tbody>
              ${list.map((r) => `
                <tr>
                  <td>${App.escapeHtml(r.subjectCode)}</td>
                  <td>${App.escapeHtml(r.subjectName)}</td>
                  <td>${r.credits}</td>
                  <td>${r.internalMarks}</td>
                  <td>${r.externalMarks}</td>
                  <td><strong>${r.totalMarks}</strong></td>
                  <td><strong>${App.escapeHtml(r.grade)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }).join('');

    document.getElementById('transcriptBody').innerHTML = `
      <div class="print-sheet">
        <div class="sheet-header">
          <div>
            <h3 style="color:var(--primary-dark);">${App.escapeHtml(db.settings.institutionName)}</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">Coimbatore, Tamil Nadu • Official Provisional Grade Transcript</p>
          </div>
          <div style="text-align:right;">
            <span class="badge badge-success">CGPA: ${Number(stu.cgpa || 0).toFixed(2)} / 10.0</span>
          </div>
        </div>
        <div class="info-kv-grid" style="margin-bottom:14px;">
          <div class="kv-item"><div class="kv-label">Student Name</div><div class="kv-val">${App.escapeHtml(stu.fullName)}</div></div>
          <div class="kv-item"><div class="kv-label">Register / Student ID</div><div class="kv-val">${App.escapeHtml(stu.id)}</div></div>
          <div class="kv-item"><div class="kv-label">Department</div><div class="kv-val">${App.escapeHtml(stu.department)}</div></div>
          <div class="kv-item"><div class="kv-label">Current Year / Status</div><div class="kv-val">Year ${stu.year} • ${App.escapeHtml(stu.academicStatus)}</div></div>
        </div>
        ${semBlocks || '<p style="color:var(--text-secondary);">No academic records found for this student.</p>'}
        <div style="margin-top:24px;display:flex;justify-content:space-between;font-size:0.8rem;color:var(--text-secondary);border-top:1px solid var(--border-color);padding-top:12px;">
          <span>Generated on ${Storage.formatDate(new Date().toISOString().slice(0, 10))}</span>
          <span>Controller of Examinations • Dr. P. Aravind</span>
        </div>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('academics', 'Academic Records', 'StudentInfo ERP / Academic Records')) return;

    const db = Storage.getData();
    const deptFilter = document.getElementById('acaDeptFilter');
    DEPARTMENTS.forEach((d) => {
      deptFilter.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    const presetSel = document.getElementById('acaSubjectPreset');
    presetSel.innerHTML = '<option value="">Custom Subject...</option>' + SUBJECT_CATALOG.map((s) =>
      `<option value="${App.escapeHtml(s.code)}">${App.escapeHtml(s.code)} — ${App.escapeHtml(s.name)}</option>`
    ).join('');

    const stuSel = document.getElementById('acaStudentSelect');
    stuSel.innerHTML = db.students.map((s) =>
      `<option value="${App.escapeHtml(s.id)}">${App.escapeHtml(s.id)} — ${App.escapeHtml(s.fullName)}</option>`
    ).join('');

    // Check ?student= query param
    const params = new URLSearchParams(window.location.search);
    const paramStu = params.get('student');
    if (paramStu) {
      state.search = paramStu;
      document.getElementById('acaSearchInput').value = paramStu;
    }

    presetSel.addEventListener('change', () => {
      const subj = SUBJECT_CATALOG.find((s) => s.code === presetSel.value);
      if (subj) {
        document.getElementById('acaSubCode').value = subj.code;
        document.getElementById('acaSubName').value = subj.name;
        document.getElementById('acaCredits').value = subj.credits;
        document.getElementById('acaSemesterInput').value = subj.sem;
      }
    });

    document.getElementById('acaInternal').addEventListener('input', updateGradePreview);
    document.getElementById('acaExternal').addEventListener('input', updateGradePreview);

    document.getElementById('acaSearchInput').addEventListener('input', (e) => {
      state.search = e.target.value;
      state.page = 1;
      render();
    });
    deptFilter.addEventListener('change', (e) => {
      state.dept = e.target.value;
      state.page = 1;
      render();
    });
    document.getElementById('acaSemFilter').addEventListener('change', (e) => {
      state.sem = e.target.value;
      state.page = 1;
      render();
    });
    document.getElementById('resetAcaFiltersBtn').addEventListener('click', () => {
      state.search = '';
      state.dept = '';
      state.sem = '';
      state.page = 1;
      document.getElementById('acaSearchInput').value = '';
      deptFilter.value = '';
      document.getElementById('acaSemFilter').value = '';
      render();
    });

    document.getElementById('academicsPaginationBar').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.getAttribute('data-page'));
      render();
    });

    document.getElementById('addAcademicBtn').addEventListener('click', () => {
      document.getElementById('academicModalTitle').textContent = 'Add Academic Record';
      document.getElementById('acaRecId').value = '';
      document.getElementById('academicRecordForm').reset();
      document.getElementById('acaInternal').value = 34;
      document.getElementById('acaExternal').value = 51;
      document.getElementById('acaCredits').value = 4;
      updateGradePreview();
      App.openModal('academicFormModal');
    });

    document.getElementById('pageMainContent').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-rec]');
      if (editBtn) {
        const rec = Storage.getData().academics.find((a) => a.id === editBtn.getAttribute('data-edit-rec'));
        if (!rec) return;
        document.getElementById('academicModalTitle').textContent = 'Edit Academic Record';
        document.getElementById('acaRecId').value = rec.id;
        document.getElementById('acaStudentSelect').value = rec.studentId;
        document.getElementById('acaSemesterInput').value = String(rec.semester);
        document.getElementById('acaSubCode').value = rec.subjectCode;
        document.getElementById('acaSubName').value = rec.subjectName;
        document.getElementById('acaCredits').value = rec.credits;
        document.getElementById('acaInternal').value = rec.internalMarks;
        document.getElementById('acaExternal').value = rec.externalMarks;
        updateGradePreview();
        App.openModal('academicFormModal');
        return;
      }

      const delBtn = e.target.closest('[data-del-rec]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-del-rec');
        if (window.confirm('Delete this academic grade record?')) {
          Storage.deleteAcademicRecord(id);
          App.showToast('Academic record deleted.', 'info');
          render();
        }
        return;
      }

      const trBtn = e.target.closest('[data-transcript]');
      if (trBtn) {
        renderTranscript(trBtn.getAttribute('data-transcript'));
        App.openModal('transcriptModal');
      }
    });

    document.getElementById('openTranscriptSelectBtn').addEventListener('click', () => {
      const firstId = paramStu || (Storage.getData().students[0] && Storage.getData().students[0].id);
      renderTranscript(firstId);
      App.openModal('transcriptModal');
    });

    document.getElementById('transcriptStudentPicker').addEventListener('change', (e) => {
      renderTranscript(e.target.value);
    });

    document.getElementById('academicRecordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const recId = document.getElementById('acaRecId').value;
      const payload = {
        studentId: document.getElementById('acaStudentSelect').value,
        semester: Number(document.getElementById('acaSemesterInput').value),
        subjectCode: document.getElementById('acaSubCode').value.trim().toUpperCase(),
        subjectName: document.getElementById('acaSubName').value.trim(),
        credits: Number(document.getElementById('acaCredits').value || 3),
        internalMarks: Number(document.getElementById('acaInternal').value),
        externalMarks: Number(document.getElementById('acaExternal').value)
      };
      if (recId) {
        Storage.updateAcademicRecord(recId, payload);
        App.showToast('Academic record updated & CGPA recalculated.');
      } else {
        Storage.addAcademicRecord(payload);
        App.showToast('Academic record added & CGPA updated.');
      }
      App.closeModal('academicFormModal');
      render();
    });

    document.getElementById('exportAcademicsCsvBtn').addEventListener('click', () => {
      const list = getJoinedRecords();
      Storage.exportCSV(
        'studentinfo_academics.csv',
        ['Student ID', 'Student Name', 'Department', 'Semester', 'Subject Code', 'Subject Name', 'Internal', 'External', 'Total', 'Grade', 'Overall CGPA'],
        list.map((r) => [r.studentId, r.student.fullName, r.student.department, r.semester, r.subjectCode, r.subjectName, r.internalMarks, r.externalMarks, r.totalMarks, r.grade, r.student.cgpa])
      );
      App.showToast(`Exported ${list.length} academic records.`);
    });

    render();
  });
})(window);
