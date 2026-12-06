/* ==========================================================================
   StudentInfo ERP - Student Directory & CRUD Listing
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES } = window.SI.Constants;

  const state = {
    search: '',
    dept: '',
    year: '',
    status: '',
    sortBy: 'id',
    sortDir: 'asc',
    page: 1,
    pageSize: 10,
    pendingDeleteId: null
  };

  function statusBadgeClass(status) {
    if (status === 'Active') return 'badge-success';
    if (status === 'On Leave') return 'badge-warning';
    if (status === 'Probation') return 'badge-danger';
    return 'badge-info';
  }

  function getFilteredStudents() {
    const db = Storage.getData();
    let list = db.students.filter((s) => {
      const q = state.search.toLowerCase();
      const matchSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        (s.city || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q);
      const matchDept = !state.dept || s.department === state.dept;
      const matchYear = !state.year || String(s.year) === String(state.year);
      const matchStatus = !state.status || s.academicStatus === state.status;
      return matchSearch && matchDept && matchYear && matchStatus;
    });

    list.sort((a, b) => {
      const va = a[state.sortBy];
      const vb = b[state.sortBy];
      const cmp = typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : String(va || '').localeCompare(String(vb || ''));
      return state.sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }

  function render() {
    const filtered = getFilteredStudents();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(startIdx, startIdx + state.pageSize);

    const summaryEl = document.getElementById('studentCountSummary');
    if (summaryEl) {
      summaryEl.textContent = `Showing ${total} student${total === 1 ? '' : 's'} across Tamil Nadu campus registry.`;
    }

    const tbody = document.getElementById('studentsTableBody');
    const mobileList = document.getElementById('studentsMobileList');

    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i data-lucide="users"></i><p>No students match your current search or filters.</p></div></td></tr>`;
      mobileList.innerHTML = `<div class="empty-state"><i data-lucide="users"></i><p>No matching students found.</p></div>`;
    } else {
      tbody.innerHTML = pageRows.map((s) => `
        <tr>
          <td><strong style="font-family:monospace;font-size:0.84rem;">${App.escapeHtml(s.id)}</strong></td>
          <td>
            <div class="student-cell">
              ${App.renderAvatar(s)}
              <div>
                <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="student-cell-name auth-link">${App.escapeHtml(s.fullName)}</a>
                <div class="student-cell-sub">${App.escapeHtml(s.city || '')}, TN • CGPA ${Number(s.cgpa || 0).toFixed(2)}</div>
              </div>
            </div>
          </td>
          <td><span title="${App.escapeHtml(s.department)}">${App.escapeHtml(DEPT_CODES[s.department] || s.department)}</span></td>
          <td>Year ${App.escapeHtml(String(s.year))} <span class="student-cell-sub">(S${App.escapeHtml(String(s.semester))})</span></td>
          <td>${App.escapeHtml(s.email)}</td>
          <td style="white-space:nowrap;">${App.escapeHtml(s.phone)}</td>
          <td><span class="badge ${statusBadgeClass(s.academicStatus)}">${App.escapeHtml(s.academicStatus)}</span></td>
          <td style="text-align:right;white-space:nowrap;">
            <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="btn btn-secondary btn-icon" title="View Profile">
              <i data-lucide="eye"></i>
            </a>
            <button type="button" class="btn btn-secondary btn-icon" data-edit="${App.escapeHtml(s.id)}" title="Edit Student">
              <i data-lucide="pencil"></i>
            </button>
            <button type="button" class="btn btn-ghost-danger btn-icon" data-delete="${App.escapeHtml(s.id)}" title="Delete Student">
              <i data-lucide="trash-2"></i>
            </button>
          </td>
        </tr>
      `).join('');

      mobileList.innerHTML = pageRows.map((s) => `
        <div class="mobile-student-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div class="student-cell">
              ${App.renderAvatar(s)}
              <div>
                <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="student-cell-name">${App.escapeHtml(s.fullName)}</a>
                <div class="student-cell-sub">${App.escapeHtml(s.id)} • ${App.escapeHtml(DEPT_CODES[s.department] || s.department)} (Yr ${s.year})</div>
              </div>
            </div>
            <span class="badge ${statusBadgeClass(s.academicStatus)}">${App.escapeHtml(s.academicStatus)}</span>
          </div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">
            <div>${App.escapeHtml(s.email)}</div>
            <div>${App.escapeHtml(s.phone)} • ${App.escapeHtml(s.city || '')}</div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <a href="student-profile.html?id=${encodeURIComponent(s.id)}" class="btn btn-soft btn-sm">Profile</a>
            <button type="button" class="btn btn-secondary btn-sm" data-edit="${App.escapeHtml(s.id)}">Edit</button>
            <button type="button" class="btn btn-ghost-danger btn-sm" data-delete="${App.escapeHtml(s.id)}">Delete</button>
          </div>
        </div>
      `).join('');
    }

    renderPagination(total, totalPages, startIdx, pageRows.length);
    App.refreshIcons();
  }

  function renderPagination(total, totalPages, startIdx, count) {
    const bar = document.getElementById('studentsPaginationBar');
    if (total === 0) {
      bar.innerHTML = '<span>0 results</span><div></div>';
      return;
    }
    const from = startIdx + 1;
    const to = startIdx + count;
    let pageButtons = `<button type="button" class="page-btn" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>Prev</button>`;
    for (let p = 1; p <= totalPages; p++) {
      pageButtons += `<button type="button" class="page-btn ${p === state.page ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }
    pageButtons += `<button type="button" class="page-btn" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>`;

    bar.innerHTML = `
      <span>Showing <strong>${from}–${to}</strong> of <strong>${total}</strong> students</span>
      <div class="pagination-controls">${pageButtons}</div>
    `;
  }

  function openEditModal(id) {
    const stu = Storage.getData().students.find((s) => s.id === id);
    if (!stu) return;
    document.getElementById('editStuId').value = stu.id;
    document.getElementById('editFullName').value = stu.fullName;
    document.getElementById('editEmail').value = stu.email;
    document.getElementById('editPhone').value = stu.phone;
    document.getElementById('editDepartment').value = stu.department;
    document.getElementById('editYear').value = String(stu.year);
    document.getElementById('editSemester').value = String(stu.semester);
    document.getElementById('editStatus').value = stu.academicStatus;
    document.getElementById('editCgpa').value = stu.cgpa;
    document.getElementById('editCity').value = stu.city || '';
    document.getElementById('editFatherName').value = (stu.parent && stu.parent.fatherName) || '';
    App.openModal('editStudentModal');
  }

  function openDeleteModal(id) {
    const stu = Storage.getData().students.find((s) => s.id === id);
    if (!stu) return;
    state.pendingDeleteId = id;
    document.getElementById('deleteStudentName').textContent = `${stu.fullName} (${stu.id})`;
    App.openModal('deleteStudentModal');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('students', 'Student List', 'StudentInfo ERP / Students / Directory')) return;

    const deptFilter = document.getElementById('stuDeptFilter');
    const editDeptSelect = document.getElementById('editDepartment');
    DEPARTMENTS.forEach((d) => {
      deptFilter.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
      editDeptSelect.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    document.getElementById('stuSearchInput').addEventListener('input', (e) => {
      state.search = e.target.value;
      state.page = 1;
      render();
    });
    deptFilter.addEventListener('change', (e) => {
      state.dept = e.target.value;
      state.page = 1;
      render();
    });
    document.getElementById('stuYearFilter').addEventListener('change', (e) => {
      state.year = e.target.value;
      state.page = 1;
      render();
    });
    document.getElementById('stuStatusFilter').addEventListener('change', (e) => {
      state.status = e.target.value;
      state.page = 1;
      render();
    });
    document.getElementById('resetStuFiltersBtn').addEventListener('click', () => {
      state.search = '';
      state.dept = '';
      state.year = '';
      state.status = '';
      state.page = 1;
      document.getElementById('stuSearchInput').value = '';
      deptFilter.value = '';
      document.getElementById('stuYearFilter').value = '';
      document.getElementById('stuStatusFilter').value = '';
      render();
    });

    document.querySelectorAll('th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        if (state.sortBy === key) {
          state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortBy = key;
          state.sortDir = 'asc';
        }
        render();
      });
    });

    document.getElementById('studentsPaginationBar').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.getAttribute('data-page'));
      render();
    });

    document.getElementById('pageMainContent').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit]');
      if (editBtn) {
        openEditModal(editBtn.getAttribute('data-edit'));
        return;
      }
      const delBtn = e.target.closest('[data-delete]');
      if (delBtn) {
        openDeleteModal(delBtn.getAttribute('data-delete'));
      }
    });

    document.getElementById('editStudentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editStuId').value;
      const existing = Storage.getData().students.find((s) => s.id === id);
      Storage.updateStudent(id, {
        fullName: document.getElementById('editFullName').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        phone: document.getElementById('editPhone').value.trim(),
        department: document.getElementById('editDepartment').value,
        year: Number(document.getElementById('editYear').value),
        semester: Number(document.getElementById('editSemester').value),
        academicStatus: document.getElementById('editStatus').value,
        cgpa: Number(document.getElementById('editCgpa').value || 0),
        city: document.getElementById('editCity').value.trim(),
        parent: {
          ...(existing ? existing.parent : {}),
          fatherName: document.getElementById('editFatherName').value.trim()
        }
      });
      App.closeModal('editStudentModal');
      App.showToast('Student record updated successfully.');
      render();
    });

    document.getElementById('confirmDeleteStuBtn').addEventListener('click', () => {
      if (!state.pendingDeleteId) return;
      Storage.deleteStudent(state.pendingDeleteId);
      state.pendingDeleteId = null;
      App.closeModal('deleteStudentModal');
      App.showToast('Student deleted from registry.', 'info');
      render();
    });

    document.getElementById('exportStudentsCsvBtn').addEventListener('click', () => {
      const list = getFilteredStudents();
      Storage.exportCSV(
        'studentinfo_students.csv',
        ['Student ID', 'Full Name', 'Department', 'Year', 'Semester', 'Email', 'Phone', 'City', 'CGPA', 'Attendance %', 'Status'],
        list.map((s) => [s.id, s.fullName, s.department, s.year, s.semester, s.email, s.phone, s.city, s.cgpa, s.attendancePercent, s.academicStatus])
      );
      App.showToast(`Exported ${list.length} student records to CSV.`);
    });

    render();
  });
})(window);
