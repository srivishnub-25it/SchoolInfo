/* ==========================================================================
   StudentInfo ERP - Fee Management & Receipt Generator
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;
  const { DEPARTMENTS, DEPT_CODES } = window.SI.Constants;

  function renderStats(db) {
    let totalCollected = 0;
    let totalPending = 0;
    let paidCount = 0;
    let unpaidCount = 0;

    Object.values(db.fees).forEach((f) => {
      totalCollected += Number(f.paidAmount || 0);
      totalPending += Math.max(0, Number(f.totalFee || 0) - Number(f.paidAmount || 0));
      if (f.status === 'Paid') paidCount++;
      else unpaidCount++;
    });

    document.getElementById('feeStatsGrid').innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Total Fee Collection</span><span class="stat-icon"><i data-lucide="indian-rupee"></i></span></div>
        <div class="stat-value">${Storage.formatINR(totalCollected)}</div>
        <div class="stat-meta">${db.paymentHistory.length} verified transactions</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Pending Fee Amount</span><span class="stat-icon amber"><i data-lucide="clock"></i></span></div>
        <div class="stat-value">${Storage.formatINR(totalPending)}</div>
        <div class="stat-meta">Outstanding receivables</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Paid Students</span><span class="stat-icon"><i data-lucide="check-circle-2"></i></span></div>
        <div class="stat-value">${paidCount}</div>
        <div class="stat-meta">100% semester dues cleared</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Unpaid / Partial</span><span class="stat-icon red"><i data-lucide="alert-circle"></i></span></div>
        <div class="stat-value">${unpaidCount}</div>
        <div class="stat-meta">Follow-up required</div>
      </div>
    `;
  }

  function statusBadge(st) {
    if (st === 'Paid') return 'badge-success';
    if (st === 'Partial') return 'badge-warning';
    return 'badge-danger';
  }

  function getFilteredLedgers(db) {
    const q = document.getElementById('feeSearchInput').value.trim().toLowerCase();
    const dept = document.getElementById('feeDeptFilter').value;
    const status = document.getElementById('feeStatusFilter').value;

    return db.students
      .map((stu) => ({ stu, fee: db.fees[stu.id] || { tuitionFee: 0, examFee: 0, transportFee: 0, hostelFee: 0, totalFee: 0, paidAmount: 0, status: 'Pending' } }))
      .filter(({ stu, fee }) => {
        const mQ = !q || stu.fullName.toLowerCase().includes(q) || stu.id.toLowerCase().includes(q);
        const mD = !dept || stu.department === dept;
        const mS = !status || fee.status === status;
        return mQ && mD && mS;
      });
  }

  function render() {
    const db = Storage.getData();
    renderStats(db);

    const rows = getFilteredLedgers(db);
    const tbody = document.getElementById('feesTableBody');
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10"><div class="empty-state"><i data-lucide="wallet"></i><p>No student fee records match your filters.</p></div></td></tr>';
    } else {
      tbody.innerHTML = rows.map(({ stu, fee }) => {
        const bal = Math.max(0, fee.totalFee - fee.paidAmount);
        return `
          <tr>
            <td>
              <div class="student-cell">
                ${App.renderAvatar(stu, 'avatar-sm')}
                <div>
                  <a href="student-profile.html?id=${encodeURIComponent(stu.id)}" class="student-cell-name auth-link">${App.escapeHtml(stu.fullName)}</a>
                  <div class="student-cell-sub">${App.escapeHtml(stu.id)} • ${App.escapeHtml(DEPT_CODES[stu.department] || '')}</div>
                </div>
              </div>
            </td>
            <td>${Storage.formatINR(fee.tuitionFee)}</td>
            <td>${Storage.formatINR(fee.examFee)}</td>
            <td>${Storage.formatINR(fee.transportFee)}</td>
            <td>${Storage.formatINR(fee.hostelFee)}</td>
            <td><strong>${Storage.formatINR(fee.totalFee)}</strong></td>
            <td style="color:var(--primary);font-weight:600;">${Storage.formatINR(fee.paidAmount)}</td>
            <td style="color:${bal > 0 ? 'var(--danger)' : 'var(--text-secondary)'};font-weight:600;">${Storage.formatINR(bal)}</td>
            <td><span class="badge ${statusBadge(fee.status)}">${App.escapeHtml(fee.status)}</span></td>
            <td style="text-align:right;white-space:nowrap;">
              ${bal > 0 ? `<button type="button" class="btn btn-soft btn-sm" data-pay-stu="${App.escapeHtml(stu.id)}">Pay</button>` : ''}
              <button type="button" class="btn btn-secondary btn-icon" data-receipt-stu="${App.escapeHtml(stu.id)}" title="Fee Receipt">
                <i data-lucide="printer"></i>
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    // Payment History Table
    const q = document.getElementById('feeSearchInput').value.trim().toLowerCase();
    const stuMap = new Map(db.students.map((s) => [s.id, s]));
    const histRows = db.paymentHistory.filter((p) => {
      const stu = stuMap.get(p.studentId);
      if (!stu) return false;
      return !q || stu.fullName.toLowerCase().includes(q) || stu.id.toLowerCase().includes(q) || p.receiptNo.toLowerCase().includes(q);
    });

    document.getElementById('paymentHistoryBody').innerHTML = histRows.length
      ? histRows.map((p) => {
        const stu = stuMap.get(p.studentId);
        return `
          <tr>
            <td><strong>${App.escapeHtml(p.receiptNo)}</strong></td>
            <td>${Storage.formatDate(p.date)}</td>
            <td>${App.escapeHtml(stu.fullName)} <span class="student-cell-sub">(${App.escapeHtml(stu.id)})</span></td>
            <td>${App.escapeHtml(p.mode)}</td>
            <td><code>${App.escapeHtml(p.reference)}</code></td>
            <td><strong style="color:var(--primary);">${Storage.formatINR(p.amount)}</strong></td>
            <td>${App.escapeHtml(p.remarks)}</td>
            <td style="text-align:right;">
              <button type="button" class="btn btn-secondary btn-sm" data-receipt-no="${App.escapeHtml(p.receiptNo)}">Receipt</button>
            </td>
          </tr>
        `;
      }).join('')
      : '<tr><td colspan="8"><div class="empty-state"><p>No payment transactions found.</p></div></td></tr>';

    App.refreshIcons();
  }

  function updatePayBalanceHint() {
    const stuId = document.getElementById('payStudentSelect').value;
    const db = Storage.getData();
    const fee = db.fees[stuId];
    const hint = document.getElementById('payBalanceHint');
    const amtInput = document.getElementById('payAmount');
    if (!fee) {
      hint.textContent = '';
      return;
    }
    const bal = Math.max(0, fee.totalFee - fee.paidAmount);
    hint.textContent = `Total Fee: ${Storage.formatINR(fee.totalFee)} | Paid: ${Storage.formatINR(fee.paidAmount)} | Remaining Balance: ${Storage.formatINR(bal)}`;
    amtInput.max = bal > 0 ? bal : fee.totalFee;
    amtInput.value = bal > 0 ? bal : 0;
  }

  function openReceiptModal({ studentId, receiptNo }) {
    const db = Storage.getData();
    let payment = null;
    if (receiptNo) {
      payment = db.paymentHistory.find((p) => p.receiptNo === receiptNo);
      if (payment) studentId = payment.studentId;
    } else if (studentId) {
      payment = db.paymentHistory.find((p) => p.studentId === studentId);
    }
    const stu = db.students.find((s) => s.id === studentId);
    if (!stu) return;
    const fee = db.fees[stu.id] || { tuitionFee: 0, examFee: 0, transportFee: 0, hostelFee: 0, totalFee: 0, paidAmount: 0, status: 'Pending' };
    const bal = Math.max(0, fee.totalFee - fee.paidAmount);

    document.getElementById('receiptBody').innerHTML = `
      <div class="print-sheet">
        <div class="sheet-header">
          <div>
            <h3 style="color:var(--primary-dark);">${App.escapeHtml(db.settings.institutionName)}</h3>
            <p style="font-size:0.82rem;color:var(--text-secondary);">Coimbatore, Tamil Nadu • Accounts &amp; Fee Receipt</p>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700;">${payment ? App.escapeHtml(payment.receiptNo) : 'FEE-STATEMENT'}</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">Date: ${Storage.formatDate(payment ? payment.date : new Date().toISOString().slice(0, 10))}</div>
          </div>
        </div>
        <div class="info-kv-grid" style="margin-bottom:16px;">
          <div class="kv-item"><div class="kv-label">Student Name</div><div class="kv-val">${App.escapeHtml(stu.fullName)}</div></div>
          <div class="kv-item"><div class="kv-label">Student ID</div><div class="kv-val">${App.escapeHtml(stu.id)}</div></div>
          <div class="kv-item"><div class="kv-label">Department</div><div class="kv-val">${App.escapeHtml(stu.department)}</div></div>
          <div class="kv-item"><div class="kv-label">Payment Status</div><div class="kv-val">${App.escapeHtml(fee.status)}</div></div>
        </div>
        <table class="data-table">
          <thead><tr><th>Fee Particular</th><th style="text-align:right;">Amount (INR)</th></tr></thead>
          <tbody>
            <tr><td>Tuition Fee</td><td style="text-align:right;">${Storage.formatINR(fee.tuitionFee)}</td></tr>
            <tr><td>Anna University Examination Fee</td><td style="text-align:right;">${Storage.formatINR(fee.examFee)}</td></tr>
            <tr><td>College Transport Fee</td><td style="text-align:right;">${Storage.formatINR(fee.transportFee)}</td></tr>
            <tr><td>Hostel &amp; Mess Fee</td><td style="text-align:right;">${Storage.formatINR(fee.hostelFee)}</td></tr>
            <tr><td><strong>Total Assessed Fee</strong></td><td style="text-align:right;"><strong>${Storage.formatINR(fee.totalFee)}</strong></td></tr>
            <tr><td><strong>Total Paid to Date</strong></td><td style="text-align:right;color:var(--primary);"><strong>${Storage.formatINR(fee.paidAmount)}</strong></td></tr>
            ${payment ? `<tr><td>Current Receipt Payment (${App.escapeHtml(payment.mode)})</td><td style="text-align:right;"><strong>${Storage.formatINR(payment.amount)}</strong></td></tr>` : ''}
            <tr><td><strong>Balance Payable</strong></td><td style="text-align:right;color:${bal > 0 ? 'var(--danger)' : 'var(--primary)'};"><strong>${Storage.formatINR(bal)}</strong></td></tr>
          </tbody>
        </table>
        <div style="margin-top:22px;display:flex;justify-content:space-between;font-size:0.8rem;color:var(--text-secondary);">
          <span>Note: Computer-generated ERP receipt.</span>
          <span>Authorized Accounts Signatory</span>
        </div>
      </div>
    `;
    App.openModal('receiptModal');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('fees', 'Fee Management', 'StudentInfo ERP / Fee Management')) return;

    const db = Storage.getData();
    const deptFilter = document.getElementById('feeDeptFilter');
    DEPARTMENTS.forEach((d) => {
      deptFilter.insertAdjacentHTML('beforeend', `<option value="${App.escapeHtml(d)}">${App.escapeHtml(d)}</option>`);
    });

    const stuSel = document.getElementById('payStudentSelect');
    stuSel.innerHTML = db.students.map((s) =>
      `<option value="${App.escapeHtml(s.id)}">${App.escapeHtml(s.id)} — ${App.escapeHtml(s.fullName)}</option>`
    ).join('');

    const params = new URLSearchParams(window.location.search);
    if (params.get('student')) {
      document.getElementById('feeSearchInput').value = params.get('student');
    }

    document.getElementById('payDate').value = new Date().toISOString().slice(0, 10);

    document.getElementById('feeSearchInput').addEventListener('input', render);
    deptFilter.addEventListener('change', render);
    document.getElementById('feeStatusFilter').addEventListener('change', render);
    document.getElementById('resetFeeFiltersBtn').addEventListener('click', () => {
      document.getElementById('feeSearchInput').value = '';
      deptFilter.value = '';
      document.getElementById('feeStatusFilter').value = '';
      render();
    });

    document.getElementById('feeTabsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('#feeTabsNav .tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`fee-tab-${tab}`).classList.add('active');
    });

    document.getElementById('openAddPaymentBtn').addEventListener('click', () => {
      updatePayBalanceHint();
      App.openModal('addPaymentModal');
    });

    stuSel.addEventListener('change', updatePayBalanceHint);

    document.getElementById('pageMainContent').addEventListener('click', (e) => {
      const payBtn = e.target.closest('[data-pay-stu]');
      if (payBtn) {
        stuSel.value = payBtn.getAttribute('data-pay-stu');
        updatePayBalanceHint();
        App.openModal('addPaymentModal');
        return;
      }
      const rcptStu = e.target.closest('[data-receipt-stu]');
      if (rcptStu) {
        openReceiptModal({ studentId: rcptStu.getAttribute('data-receipt-stu') });
        return;
      }
      const rcptNo = e.target.closest('[data-receipt-no]');
      if (rcptNo) {
        openReceiptModal({ receiptNo: rcptNo.getAttribute('data-receipt-no') });
      }
    });

    document.getElementById('addPaymentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const stuId = stuSel.value;
      const amount = Number(document.getElementById('payAmount').value);
      if (amount <= 0) {
        App.showToast('Enter a valid payment amount.', 'warning');
        return;
      }
      const res = Storage.addFeePayment(stuId, {
        amount,
        date: document.getElementById('payDate').value,
        mode: document.getElementById('payMode').value,
        reference: document.getElementById('payRef').value.trim(),
        remarks: document.getElementById('payRemarks').value.trim()
      });
      App.closeModal('addPaymentModal');
      if (res) {
        App.showToast(`Recorded ${Storage.formatINR(amount)} (${res.entry.receiptNo})`);
        render();
        openReceiptModal({ receiptNo: res.entry.receiptNo });
      }
    });

    document.getElementById('exportFeesCsvBtn').addEventListener('click', () => {
      const list = getFilteredLedgers(Storage.getData());
      Storage.exportCSV(
        'studentinfo_fees.csv',
        ['Student ID', 'Full Name', 'Department', 'Tuition', 'Exam', 'Transport', 'Hostel', 'Total Fee', 'Paid Amount', 'Balance', 'Status'],
        list.map(({ stu, fee }) => [stu.id, stu.fullName, stu.department, fee.tuitionFee, fee.examFee, fee.transportFee, fee.hostelFee, fee.totalFee, fee.paidAmount, Math.max(0, fee.totalFee - fee.paidAmount), fee.status])
      );
      App.showToast('Fee ledger exported to CSV.');
    });

    render();
  });
})(window);
