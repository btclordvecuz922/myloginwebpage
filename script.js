/* ============================================================
   script.js — Shared UI utilities
   Used by all pages: toast, shake, eye-toggle, etc.
============================================================ */

/* ---------- Toast notification ---------- */

let _toastTimer = null;

/**
 * Show a toast message at the top of the screen.
 * @param {string} msg
 * @param {'success'|'error'} type
 * @param {number} duration ms
 */
function showToast(msg, type = 'success', duration = 3000) {
  // Remove any existing toast
  const old = document.querySelector('.toast');
  if (old) old.remove();
  if (_toastTimer) clearTimeout(_toastTimer);

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);

  // Trigger transition on next frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  _toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 450);
  }, duration);
}

/* ---------- Field shake (validation error) ---------- */

/**
 * Briefly shake an input to signal an error.
 * @param {HTMLElement} input
 */
function shakeField(input) {
  input.style.transition = 'transform 0.07s ease';
  let count = 0;
  const iv = setInterval(() => {
    input.style.transform = count % 2 === 0 ? 'translateX(5px)' : 'translateX(-5px)';
    if (++count > 6) {
      clearInterval(iv);
      input.style.transform = 'translateX(0)';
    }
  }, 55);
}

/* ---------- Field error helpers ---------- */

function setFieldError(fieldEl, msg) {
  fieldEl.classList.add('has-error');
  let errEl = fieldEl.querySelector('.field-error');
  if (!errEl) {
    errEl = document.createElement('span');
    errEl.className = 'field-error';
    fieldEl.appendChild(errEl);
  }
  errEl.textContent = msg;
  shakeField(fieldEl.querySelector('input'));
}

function clearFieldError(fieldEl) {
  fieldEl.classList.remove('has-error');
  const errEl = fieldEl.querySelector('.field-error');
  if (errEl) errEl.textContent = '';
}

function clearAllErrors(form) {
  form.querySelectorAll('.field').forEach(clearFieldError);
}

/* ---------- Password visibility toggle ---------- */

/**
 * Wire up an eye-toggle button to show/hide a password input.
 * @param {HTMLButtonElement} btn
 * @param {HTMLInputElement}  input
 */
function wireEyeToggle(btn, input) {
  btn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = show ? eyeOffSVG() : eyeSVG();
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
}

function eyeSVG() {
  return `<svg viewBox="0 0 24 24" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;
}

function eyeOffSVG() {
  return `<svg viewBox="0 0 24 24" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>`;
}

/* ---------- Button loading state ---------- */

function setLoading(btn, loading, label = 'Submit') {
  if (loading) {
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Please wait…`;
  } else {
    btn.disabled = false;
    btn.textContent = label;
  }
}

/* ---------- Page-exit fade (smooth navigation) ---------- */

function navigateTo(url) {
  document.body.style.transition = 'opacity 0.3s ease';
  document.body.style.opacity = '0';
  setTimeout(() => { window.location.href = url; }, 300);
}