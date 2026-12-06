/* ==========================================================================
   StudentInfo ERP - Multi-Step Student Registration Wizard
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS } = window.SI.Constants;

  let currentStep = 1;
  const totalSteps = 4;
  let draftStudent = null;

  function showStep(step) {
    currentStep = step;
    document.querySelectorAll('.wizard-pane').forEach((pane) => {
      pane.style.display = Number(pane.getAttribute('data-pane')) === step ? 'block' : 'none';
    });
    document.querySelectorAll('.wizard-step').forEach((el) => {
      const s = Number(el.getAttribute('data-step'));
      el.classList.remove('active', 'completed');
      if (s === step) el.classList.add('active');
      else if (s < step) el.classList.add('completed');
    });

    document.getElementById('prevStepBtn').style.visibility = step > 1 ? 'visible' : 'hidden';
    document.getElementById('nextStepBtn').style.display = step < totalSteps ? 'inline-flex' : 'none';
    document.getElementById('submitRegBtn').style.display = step === totalSteps ? 'inline-flex' : 'none';
  }

  function validateStep(step) {
    const pane = document.querySelector(`.wizard-pane[data-pane="${step}"]`);
    let valid = true;

    pane.querySelectorAll('input[required], select[required], textarea[required]').forEach((input) => {
      const errEl = input.parentElement.querySelector('.form-error');
      const val = String(input.value || '').trim();
      input.classList.remove('error');
      if (errEl) errEl.textContent = '';

      if (!val) {
        input.classList.add('error');
        if (errEl) errEl.textContent = 'This field is required.';
        valid = false;
        return;
      }

      if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        input.classList.add('error');
        if (errEl) errEl.textContent = 'Enter a valid email address.';
        valid = false;
      }

      if (input.id === 'regPin' && !/^\d{6}$/.test(val)) {
        input.classList.add('error');
        if (errEl) errEl.textContent = 'PIN Code must be 6 digits.';
        valid = false;
      }

      if ((input.id === 'regPhone' || input.id === 'regGuardContact') && val.replace(/\D/g, '').length < 10) {
        input.classList.add('error');
        if (errEl) errEl.textContent = 'Enter a valid 10-digit Indian phone number.';
        valid = false;
      }

      if (input.id === 'regCgpa' && (Number(val) < 0 || Number(val) > 10)) {
        input.classList.add('error');
        if (errEl) errEl.textContent = 'CGPA must be between 0 and 10.';
        valid = false;
      }
    });

    if (!valid) {
      App.showToast('Please fix highlighted fields before continuing.', 'warning');
    }
    return valid;
  }

  function collectStudentPayload() {
    return {
      id: document.getElementById('regStudentId').value,
      fullName: document.getElementById('regFullName').value.trim(),
      dob: document.getElementById('regDob').value,
      gender: document.getElementById('regGender').value,
      nationality: document.getElementById('regNationality').value.trim(),
      bloodGroup: document.getElementById('regBloodGroup').value,
      phone: document.getElementById('regPhone').value.trim(),
      email: document.getElementById('regEmail').value.trim(),
      permanentAddress: document.getElementById('regPermAddr').value.trim(),
      currentAddress: document.getElementById('regCurrAddr').value.trim(),
      city: document.getElementById('regCity').value.trim(),
      state: document.getElementById('regState').value.trim(),
      pinCode: document.getElementById('regPin').value.trim(),
      country: document.getElementById('regCountry').value.trim(),
      department: document.getElementById('regDept').value,
      year: Number(document.getElementById('regYear').value),
      semester: Number(document.getElementById('regSemester').value),
      enrollmentDate: document.getElementById('regEnrollDate').value,
      academicStatus: document.getElementById('regStatus').value,
      cgpa: Number(document.getElementById('regCgpa').value || 8.5),
      attendancePercent: 100,
      photo: '',
      parent: {
        fatherName: document.getElementById('regFather').value.trim(),
        motherName: document.getElementById('regMother').value.trim(),
        guardianContact: document.getElementById('regGuardContact').value.trim(),
        guardianEmail: document.getElementById('regGuardEmail').value.trim(),
        relationship: document.getElementById('regRelation').value
      }
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('student-registration', 'Add Student', 'StudentInfo ERP / Students / New Registration')) return;

    const deptSelect = document.getElementById('regDept');
    DEPARTMENTS.forEach((d) => {
      deptSelect.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    document.getElementById('regStudentId').value = Storage.generateNextStudentId();
    document.getElementById('regEnrollDate').value = new Date().toISOString().slice(0, 10);

    document.getElementById('sameAsPermCheck').addEventListener('change', (e) => {
      const curr = document.getElementById('regCurrAddr');
      if (e.target.checked) {
        curr.value = document.getElementById('regPermAddr').value;
      }
    });

    document.getElementById('nextStepBtn').addEventListener('click', () => {
      if (validateStep(currentStep)) {
        showStep(currentStep + 1);
      }
    });

    document.getElementById('prevStepBtn').addEventListener('click', () => {
      if (currentStep > 1) showStep(currentStep - 1);
    });

    document.getElementById('studentWizardForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStep(4)) return;
      draftStudent = collectStudentPayload();
      document.getElementById('confirmRegSummary').innerHTML = `
        <div class="info-kv-grid">
          <div class="kv-item"><div class="kv-label">Student ID</div><div class="kv-val">${App.escapeHtml(draftStudent.id)}</div></div>
          <div class="kv-item"><div class="kv-label">Full Name</div><div class="kv-val">${App.escapeHtml(draftStudent.fullName)}</div></div>
          <div class="kv-item"><div class="kv-label">Department</div><div class="kv-val">${App.escapeHtml(draftStudent.department)}</div></div>
          <div class="kv-item"><div class="kv-label">Year / Semester</div><div class="kv-val">Year ${draftStudent.year} • Sem ${draftStudent.semester}</div></div>
          <div class="kv-item"><div class="kv-label">Email</div><div class="kv-val">${App.escapeHtml(draftStudent.email)}</div></div>
          <div class="kv-item"><div class="kv-label">Phone</div><div class="kv-val">${App.escapeHtml(draftStudent.phone)}</div></div>
          <div class="kv-item"><div class="kv-label">City &amp; State</div><div class="kv-val">${App.escapeHtml(draftStudent.city)}, ${App.escapeHtml(draftStudent.state)}</div></div>
          <div class="kv-item"><div class="kv-label">Parent / Guardian</div><div class="kv-val">${App.escapeHtml(draftStudent.parent.fatherName)} (${App.escapeHtml(draftStudent.parent.relationship)})</div></div>
        </div>
      `;
      App.openModal('confirmRegModal');
    });

    document.getElementById('finalConfirmRegBtn').addEventListener('click', () => {
      if (!draftStudent) return;
      const saved = Storage.addStudent(draftStudent);
      App.closeModal('confirmRegModal');
      App.showToast(`${saved.fullName} (${saved.id}) registered successfully!`);
      setTimeout(() => {
        window.location.href = `student-profile.html?id=${encodeURIComponent(saved.id)}`;
      }, 650);
    });

    showStep(1);
    App.refreshIcons();
  });
})(window);
