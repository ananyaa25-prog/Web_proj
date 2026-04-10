const form         = document.getElementById('sickLeaveForm');
const submitBtn    = document.getElementById('submitBtn');
const resetBtn     = document.getElementById('resetBtn');
const statusBanner = document.getElementById('statusBanner');
const successCard  = document.getElementById('successCard');

// Fields
const fullName       = document.getElementById('fullName');
const rollNo         = document.getElementById('rollNo');
const roomNo         = document.getElementById('roomNo');
const phone          = document.getElementById('phone');
const email          = document.getElementById('email');
const illness        = document.getElementById('illness');
const otherIllness   = document.getElementById('otherIllness');
const otherGroup     = document.getElementById('otherIllnessGroup');
const reason         = document.getElementById('reason');
const reasonCount    = document.getElementById('reasonCount');
const startDate      = document.getElementById('startDate');
const endDate        = document.getElementById('endDate');
const prescriptionIn = document.getElementById('prescription');
const declare        = document.getElementById('declare');

// Upload UI
const uploadZone  = document.getElementById('uploadZone');
const uploadInner = document.getElementById('uploadInner');
const uploadBtn   = document.getElementById('uploadBtn');
const filePreview = document.getElementById('filePreview');

/* ──────────────────────────────────────────────
   Utility: show / clear field errors
────────────────────────────────────────────── */
function showError(fieldId, message) {
  const el = document.getElementById('err-' + fieldId);
  const field = document.getElementById(fieldId);
  if (el)    { el.textContent = message; }
  if (field) { field.classList.add('error'); field.classList.remove('success'); }
}

function clearError(fieldId) {
  const el = document.getElementById('err-' + fieldId);
  const field = document.getElementById(fieldId);
  if (el)    { el.textContent = ''; }
  if (field) { field.classList.remove('error'); }
}

function markSuccess(fieldId) {
  const field = document.getElementById(fieldId);
  if (field) { field.classList.remove('error'); field.classList.add('success'); }
}

/* ──────────────────────────────────────────────
   Utility: Show Status Banner
────────────────────────────────────────────── */
function showBanner(message, type) {
  // type: 'info' | 'error'
  statusBanner.textContent = message;
  statusBanner.className = 'status-banner visible';
  const colors = {
    info:  { bg: '#e6f4f3', border: '#1a5c5a', color: '#1a5c5a' },
    error: { bg: '#fdf0ef', border: '#c0392b', color: '#c0392b' }
  };
  const c = colors[type] || colors.info;
  statusBanner.style.background   = c.bg;
  statusBanner.style.border       = `1.5px solid ${c.border}`;
  statusBanner.style.color        = c.color;
  statusBanner.style.fontWeight   = '600';
  statusBanner.style.fontSize     = '14px';
  statusBanner.style.borderRadius = '10px';

  // Auto-dismiss error banners
  if (type === 'error') {
    setTimeout(() => {
      statusBanner.classList.remove('visible');
    }, 5000);
  }
}

/* ──────────────────────────────────────────────
   1. Date Logic: auto-fill end date (start + 3 days)
────────────────────────────────────────────── */
startDate.min = new Date().toISOString().split('T')[0]; // Prevent past dates

startDate.addEventListener('change', () => {
  clearError('startDate');
  if (startDate.value) {
    const start = new Date(startDate.value);
    start.setDate(start.getDate() + 3);
    const dd   = String(start.getDate()).padStart(2, '0');
    const mm   = String(start.getMonth() + 1).padStart(2, '0');
    const yyyy = start.getFullYear();
    endDate.value = `${dd}/${mm}/${yyyy}`;
    markSuccess('startDate');
  } else {
    endDate.value = '';
  }
});

/* ──────────────────────────────────────────────
   2. Show "other illness" input conditionally
────────────────────────────────────────────── */
illness.addEventListener('change', () => {
  clearError('illness');
  if (illness.value === 'other') {
    otherGroup.style.display = 'flex';
    otherIllness.focus();
  } else {
    otherGroup.style.display = 'none';
    clearError('otherIllness');
    otherIllness.value = '';
  }
  if (illness.value) markSuccess('illness');
});

/* ──────────────────────────────────────────────
   3. Textarea character counter
────────────────────────────────────────────── */
const MAX_REASON = 300;

reason.addEventListener('input', () => {
  clearError('reason');
  const len = reason.value.length;
  reasonCount.textContent = len;
  if (len > MAX_REASON) {
    reason.value = reason.value.slice(0, MAX_REASON);
    reasonCount.textContent = MAX_REASON;
  }
  if (len >= 20) markSuccess('reason');
});

/* ──────────────────────────────────────────────
   4. Inline validation on blur
────────────────────────────────────────────── */
function validateName(val) {
  if (!val.trim())          return 'Full name is required.';
  if (val.trim().length < 3) return 'Name must be at least 3 characters.';
  if (!/^[a-zA-Z\s.]+$/.test(val.trim())) return 'Name should contain only letters.';
  return '';
}

function validateRoll(val) {
  if (!val.trim())                  return 'Roll number is required.';
  if (!/^[A-Z0-9]{4,12}$/i.test(val.trim())) return 'Enter a valid roll number (4–12 alphanumeric chars).';
  return '';
}

function validateRoom(val) {
  if (!val.trim()) return 'Room number is required.';
  return '';
}

function validatePhone(val) {
  if (!val.trim())              return 'Contact number is required.';
  if (!/^\d{10}$/.test(val.trim())) return 'Enter a valid 10-digit mobile number.';
  return '';
}

function validateEmail(val) {
  if (!val.trim())                              return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Enter a valid email address.';
  return '';
}

function validateIllness(val) {
  if (!val) return 'Please select the nature of illness.';
  return '';
}

function validateOther(val) {
  if (!val.trim()) return 'Please specify your illness.';
  return '';
}

function validateReason(val) {
  if (!val.trim())        return 'Please describe your reason.';
  if (val.trim().length < 20) return 'Please provide at least 20 characters.';
  return '';
}

function validateDate(val) {
  if (!val)                     return 'Please select a start date.';
  if (val < new Date().toISOString().split('T')[0]) return 'Start date cannot be in the past.';
  return '';
}

// Attach blur listeners
const blurMap = [
  [fullName,     validateName,    'fullName'],
  [rollNo,       validateRoll,    'rollNo'],
  [roomNo,       validateRoom,    'roomNo'],
  [phone,        validatePhone,   'phone'],
  [email,        validateEmail,   'email'],
  [reason,       validateReason,  'reason'],
  [startDate,    validateDate,    'startDate'],
];

blurMap.forEach(([field, validator, id]) => {
  field.addEventListener('blur', () => {
    const msg = validator(field.value);
    if (msg) { showError(id, msg); }
    else      { clearError(id); markSuccess(id); }
  });

  field.addEventListener('input', () => {
    if (field.classList.contains('error')) {
      const msg = validator(field.value);
      if (!msg) { clearError(id); markSuccess(id); }
    }
  });
});

illness.addEventListener('blur', () => {
  const msg = validateIllness(illness.value);
  if (msg) showError('illness', msg);
  else     { clearError('illness'); markSuccess('illness'); }
});

otherIllness.addEventListener('blur', () => {
  if (illness.value === 'other') {
    const msg = validateOther(otherIllness.value);
    if (msg) showError('otherIllness', msg);
    else     { clearError('otherIllness'); markSuccess('otherIllness'); }
  }
});

declare.addEventListener('change', () => {
  if (declare.checked) clearError('declare');
});

/* ──────────────────────────────────────────────
   5. File Upload — Drag & Drop + Click
────────────────────────────────────────────── */
let uploadedFile = null;

uploadBtn.addEventListener('click', () => prescriptionIn.click());

uploadZone.addEventListener('click', (e) => {
  if (e.target !== uploadBtn && !filePreview.contains(e.target)) {
    prescriptionIn.click();
  }
});

// Drag events
uploadZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadZone.classList.add('dragover');
});

uploadZone.addEventListener('dragleave', () => {
  uploadZone.classList.remove('dragover');
});

uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length) handleFile(files[0]);
});

prescriptionIn.addEventListener('change', () => {
  if (prescriptionIn.files.length) handleFile(prescriptionIn.files[0]);
});

function handleFile(file) {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  const maxSize = 5 * 1024 * 1024; // 5 MB

  if (!allowed.includes(file.type)) {
    showError('prescription', 'Only PDF, JPG, or PNG files are accepted.');
    return;
  }
  if (file.size > maxSize) {
    showError('prescription', 'File size must be under 5 MB.');
    return;
  }

  clearError('prescription');
  uploadedFile = file;

  // Show preview
  uploadInner.style.display = 'none';
  filePreview.style.display = 'flex';
  uploadZone.classList.add('has-file');

  const icon = file.type === 'application/pdf' ? '📄' : '🖼️';
  const size = (file.size / 1024).toFixed(1) + ' KB';

  filePreview.innerHTML = `
    <div class="file-preview-icon">${icon}</div>
    <div class="file-preview-info">
      <div class="file-preview-name">${escapeHtml(file.name)}</div>
      <div class="file-preview-size">${size}</div>
    </div>
    <button type="button" class="file-remove" id="removeFileBtn">Remove</button>
  `;

  document.getElementById('removeFileBtn').addEventListener('click', removeFile);
}

function removeFile() {
  uploadedFile = null;
  prescriptionIn.value = '';
  uploadInner.style.display = 'flex';
  filePreview.style.display = 'none';
  filePreview.innerHTML = '';
  uploadZone.classList.remove('has-file');
}

/* ──────────────────────────────────────────────
   6. Full Validation Before Submit
────────────────────────────────────────────── */
function validateAll() {
  let valid = true;

  const checks = [
    [validateName(fullName.value),       'fullName'],
    [validateRoll(rollNo.value),         'rollNo'],
    [validateRoom(roomNo.value),         'roomNo'],
    [validatePhone(phone.value),         'phone'],
    [validateEmail(email.value),         'email'],
    [validateIllness(illness.value),     'illness'],
    [validateReason(reason.value),       'reason'],
    [validateDate(startDate.value),      'startDate'],
  ];

  // Other illness
  if (illness.value === 'other') {
    checks.push([validateOther(otherIllness.value), 'otherIllness']);
  }

  checks.forEach(([msg, id]) => {
    if (msg) { showError(id, msg); valid = false; }
    else     { clearError(id); }
  });

  // Declaration checkbox
  if (!declare.checked) {
    showError('declare', 'You must accept the declaration to submit.');
    valid = false;
  }

  return valid;
}

/* ──────────────────────────────────────────────
   7. Determine Request Status
────────────────────────────────────────────── */
function getRequestStatus() {
  return uploadedFile ? 'approved' : 'pending';
}

/* ──────────────────────────────────────────────
   8. Show Success / Result Card
────────────────────────────────────────────── */
function showResult(status) {
  const name  = fullName.value.trim();
  const room  = roomNo.value.trim();
  const start = startDate.value;

  // Compute date range display
  const sDate = new Date(start);
  const eDate = new Date(start);
  eDate.setDate(eDate.getDate() + 3);
  const fmt = (d) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  if (status === 'approved') {
    document.getElementById('successIcon').textContent  = '✅';
    document.getElementById('successTitle').textContent = 'Request Approved!';
    document.getElementById('successTitle').style.color = '#1e7a47';
    document.getElementById('successMessage').innerHTML =
      `Your meal request has been <strong>auto-approved</strong> as you've submitted a prescription. ` +
      `Meals will be delivered to your room <strong>(${room})</strong> for 3 days.`;
  } else {
    document.getElementById('successIcon').textContent  = '⏳';
    document.getElementById('successTitle').textContent = 'Request Pending';
    document.getElementById('successTitle').style.color = '#7a5c1e';
    document.getElementById('successMessage').innerHTML =
      `Your request has been sent to the <strong>Warden for approval</strong> as no prescription was uploaded. ` +
      `Please visit the Warden's office for a quick check-up. Meals will start once approved.`;
  }

  document.getElementById('successMeta').innerHTML = `
    <span class="meta-chip">👤 ${escapeHtml(name)}</span>
    <span class="meta-chip">🏠 Room ${escapeHtml(room)}</span>
    <span class="meta-chip">📅 ${fmt(sDate)} → ${fmt(eDate)}</span>
    <span class="meta-chip">${status === 'approved' ? '✅ Approved' : '⏳ Pending Warden'}</span>
  `;

  form.style.display = 'none';
  successCard.style.display = 'block';
  successCard.scrollIntoView({ behavior: 'smooth' });
}

/* ──────────────────────────────────────────────
   9. Form Submission
────────────────────────────────────────────── */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Clear previous banners
  statusBanner.classList.remove('visible');

  if (!validateAll()) {
    showBanner('⚠️  Please fix the errors highlighted below before submitting.', 'error');
    // Scroll to first error
    const firstErr = form.querySelector('.error');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Disable submit
  const btnText   = submitBtn.querySelector('.btn-text');
  const btnLoader = submitBtn.querySelector('.btn-loader');
  submitBtn.disabled = true;
  btnText.style.display   = 'none';
  btnLoader.style.display = 'inline';

  // Simulate async submission (replace with real API call)
  await simulateSubmit();

  const status = getRequestStatus();
  showResult(status);
});

function simulateSubmit() {
  return new Promise(resolve => setTimeout(resolve, 1800));
}

/* ──────────────────────────────────────────────
   10. Reset Form
────────────────────────────────────────────── */
resetBtn.addEventListener('click', () => {
  if (!confirm('Are you sure you want to clear all fields?')) return;

  form.reset();
  endDate.value = '';
  otherGroup.style.display = 'none';
  reasonCount.textContent = '0';
  removeFile();
  statusBanner.classList.remove('visible');

  // Clear all error/success states
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.classList.remove('error', 'success');
  });
  form.querySelectorAll('.error-msg').forEach(el => el.textContent = '');

  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ──────────────────────────────────────────────
   11. Phone: digits only
────────────────────────────────────────────── */
phone.addEventListener('keypress', (e) => {
  if (!/[0-9]/.test(e.key)) e.preventDefault();
});

/* ──────────────────────────────────────────────
   12. Security: HTML escape utility
────────────────────────────────────────────── */
function escapeHtml(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

/* ──────────────────────────────────────────────
   13. Accessibility: Enter key on upload zone
────────────────────────────────────────────── */
uploadZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    prescriptionIn.click();
  }
});

/* ──────────────────────────────────────────────
   Init: set today as default start date
────────────────────────────────────────────── */
(function init() {
  startDate.value = new Date().toISOString().split('T')[0];
  startDate.dispatchEvent(new Event('change'));
})();