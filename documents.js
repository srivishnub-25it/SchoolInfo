/* ==========================================================================
   StudentInfo ERP - Student Documents Vault
   ========================================================================== */

(function (window) {
  'use strict';

  const Storage = window.SI.Storage;
  const App = window.SI.App;

  function formatBytes(bytes) {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  function render() {
    const db = Storage.getData();
    const stuMap = new Map(db.students.map((s) => [s.id, s]));
    const q = document.getElementById('docSearchInput').value.trim().toLowerCase();
    const typeFilter = document.getElementById('docTypeFilter').value;

    const filtered = db.documents.filter((d) => {
      const stu = stuMap.get(d.studentId);
      const stuName = stu ? stu.fullName.toLowerCase() : '';
      const mQ = !q || d.title.toLowerCase().includes(q) || d.studentId.toLowerCase().includes(q) || stuName.includes(q);
      const mT = !typeFilter || d.type === typeFilter;
      return mQ && mT;
    });

    document.getElementById('docCountBadge').textContent = `${filtered.length} Document${filtered.length === 1 ? '' : 's'}`;

    const grid = document.getElementById('documentsGrid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i data-lucide="folder-open"></i><p>No documents found matching your filter.</p></div>`;
    } else {
      grid.innerHTML = filtered.map((d) => {
        const stu = stuMap.get(d.studentId);
        return `
          <div class="doc-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-info">${App.escapeHtml(d.type)}</span>
              <span style="font-size:0.74rem;color:var(--text-muted);">${Storage.formatDate(d.uploadDate)}</span>
            </div>
            <div>
              <div style="font-weight:700;font-size:0.95rem;color:var(--text-primary);">${App.escapeHtml(d.title)}</div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:3px;">
                ${stu ? App.escapeHtml(stu.fullName) : ''} (${App.escapeHtml(d.studentId)})
              </div>
              <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px;">
                ${App.escapeHtml(d.fileName)} • ${formatBytes(d.sizeBytes)}
              </div>
            </div>
            <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;border-top:1px solid var(--border-light);">
              <button type="button" class="btn btn-soft btn-sm" style="flex:1;" data-view-doc="${App.escapeHtml(d.id)}">
                <i data-lucide="eye"></i> View
              </button>
              ${d.dataUrl ? `
                <a href="${d.dataUrl}" download="${App.escapeHtml(d.fileName)}" class="btn btn-secondary btn-sm" title="Download">
                  <i data-lucide="download"></i>
                </a>
              ` : ''}
              <button type="button" class="btn btn-ghost-danger btn-icon" data-del-doc="${App.escapeHtml(d.id)}" title="Delete">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
    App.refreshIcons();
  }

  function openPreview(docId) {
    const db = Storage.getData();
    const doc = db.documents.find((d) => d.id === docId);
    if (!doc) return;
    document.getElementById('previewDocTitle').textContent = doc.title;
    const body = document.getElementById('previewDocBody');

    if (!doc.dataUrl) {
      body.innerHTML = `<p style="color:var(--text-secondary);">File binary exceeded browser LocalStorage quota and was not cached locally. Metadata: <strong>${App.escapeHtml(doc.fileName)}</strong> (${formatBytes(doc.sizeBytes)}).</p>`;
    } else if (doc.mimeType && doc.mimeType.startsWith('image/')) {
      body.innerHTML = `<img src="${doc.dataUrl}" alt="${App.escapeHtml(doc.title)}" style="max-width:100%;border-radius:10px;display:block;margin:0 auto;">`;
    } else if (doc.mimeType === 'application/pdf') {
      body.innerHTML = `<iframe src="${doc.dataUrl}" style="width:100%;height:480px;border:1px solid var(--border-color);border-radius:10px;"></iframe>`;
    } else if (doc.dataUrl.startsWith('data:text/plain')) {
      const decoded = decodeURIComponent(doc.dataUrl.split(',')[1] || '');
      body.innerHTML = `<pre style="background:var(--bg-subtle);padding:16px;border-radius:10px;white-space:pre-wrap;font-size:0.86rem;">${App.escapeHtml(decoded)}</pre>`;
    } else {
      body.innerHTML = `<p style="margin-bottom:12px;">Preview is not directly rendered for this file format (<code>${App.escapeHtml(doc.fileName)}</code>).</p><a href="${doc.dataUrl}" download="${App.escapeHtml(doc.fileName)}" class="btn btn-primary">Download File</a>`;
    }
    App.openModal('previewDocModal');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!App.renderAppShell('documents', 'Documents', 'StudentInfo ERP / Student Documents')) return;

    const db = Storage.getData();
    const stuSel = document.getElementById('docStudentSelect');
    stuSel.innerHTML = db.students.map((s) =>
      `<option value="${App.escapeHtml(s.id)}">${App.escapeHtml(s.id)} — ${App.escapeHtml(s.fullName)}</option>`
    ).join('');

    const params = new URLSearchParams(window.location.search);
    if (params.get('student')) {
      document.getElementById('docSearchInput').value = params.get('student');
      stuSel.value = params.get('student');
    }

    document.getElementById('docSearchInput').addEventListener('input', render);
    document.getElementById('docTypeFilter').addEventListener('change', render);
    document.getElementById('openUploadDocBtn').addEventListener('click', () => {
      document.getElementById('uploadDocForm').reset();
      App.openModal('uploadDocModal');
    });

    document.getElementById('uploadDocForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fileInput = document.getElementById('docFileInput');
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        App.showToast('Please select a file to upload.', 'warning');
        return;
      }

      const saveMetaOnly = file.size > 1500000; // >1.5MB fallback to avoid LocalStorage overflow
      const finalize = (dataUrl) => {
        const res = Storage.addDocument({
          studentId: stuSel.value,
          type: document.getElementById('docTypeSelect').value,
          title: document.getElementById('docTitleInput').value.trim(),
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          dataUrl
        });
        App.closeModal('uploadDocModal');
        if (res.quotaFallback || saveMetaOnly) {
          App.showToast('Document metadata saved (file too large for LocalStorage binary cache).', 'warning');
        } else {
          App.showToast('Document uploaded and saved to vault.');
        }
        render();
      };

      if (saveMetaOnly) {
        finalize('');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => finalize(reader.result);
      reader.readAsDataURL(file);
    });

    document.getElementById('documentsGrid').addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-view-doc]');
      if (viewBtn) {
        openPreview(viewBtn.getAttribute('data-view-doc'));
        return;
      }
      const delBtn = e.target.closest('[data-del-doc]');
      if (delBtn) {
        if (window.confirm('Delete this document permanently?')) {
          Storage.deleteDocument(delBtn.getAttribute('data-del-doc'));
          App.showToast('Document deleted.', 'info');
          render();
        }
      }
    });

    render();
  });
})(window);
