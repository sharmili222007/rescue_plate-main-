// RESCUE PLATE — ORIGINAL INTRO ANIMATION, AUTHENTICATION & MULTI-PAGE HELPERS

// =========================================================
// CONFIGURATION (SINGLE API BASE URL)
// =========================================================
const RESCUE_PLATE_CONFIG = {
  API_BASE_URL: 'https://rescue-plate-main.onrender.com',
  TOKEN_STORAGE_KEY: 'rp_access_token',
  SESSION_STORAGE_KEY: 'rp_session_user'
};

// =========================================================
// ORIGINAL INTRO ANIMATION (PRESERVED FOR index.html)
// =========================================================
const intro = document.getElementById('intro');
const skipIntro = document.getElementById('skipIntro');

let introClosed = false;

function closeIntro() {
  if (introClosed || !intro) return;

  introClosed = true;

  // Preserve the original animation fade-out.
  intro.classList.add('is-done');

  // Remove the intro after the original 900 ms transition.
  window.setTimeout(() => {
    intro.remove();
  }, 900);
}

// Skip intro button
if (skipIntro) {
  skipIntro.addEventListener('click', closeIntro);
}

// Original 4300 ms animation timer
if (intro) {
  window.setTimeout(closeIntro, 4300);
}

// =========================================================
// RESPONSIVE NAVIGATION (ALL PAGES)
// =========================================================
const navToggle = document.getElementById('navToggle');
const navPanel = document.getElementById('navPanel');
const navLinks = document.querySelectorAll('.nav-link');

function setMobileNavOpen(isOpen) {
  if (!navPanel || !navToggle) return;
  navPanel.classList.toggle('is-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
}

if (navToggle && navPanel) {
  navToggle.addEventListener('click', () => {
    const nextState = !navPanel.classList.contains('is-open');
    setMobileNavOpen(nextState);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navPanel.classList.contains('is-open')) {
      setMobileNavOpen(false);
      navToggle.focus();
    }
  });
}

function getCurrentPageFilename() {
  const pathPart = window.location.pathname.split('/').pop();
  return pathPart && pathPart.length > 0 ? pathPart : 'index.html';
}

function highlightCurrentNav() {
  const currentFile = getCurrentPageFilename();

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    const isMatch = href === currentFile;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }

    link.addEventListener('click', () => {
      setMobileNavOpen(false);
    });
  });
}

highlightCurrentNav();

// =========================================================
// SHARED TOAST NOTIFICATION
// =========================================================
const phaseToast = document.getElementById('phaseToast');
const phaseToastMessage = document.getElementById('phaseToastMessage');
const phaseToastClose = document.getElementById('phaseToastClose');
let toastTimer = null;

function showPhaseNotice(message) {
  if (!phaseToast || !phaseToastMessage) return;

  phaseToastMessage.textContent = message;
  phaseToast.hidden = false;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    phaseToast.hidden = true;
  }, 5500);
}

if (phaseToastClose && phaseToast) {
  phaseToastClose.addEventListener('click', () => {
    phaseToast.hidden = true;
  });
}

// =========================================================
// ORGANISATION ROLE & LABEL HELPERS
// =========================================================
const DONOR_ORG_TYPES = new Set([
  'restaurant',
  'hotel',
  'bakery',
  'supermarket',
  'individual_donor',
  'donor'
]);

const ORG_TYPE_LABELS = {
  restaurant: 'Restaurant',
  hotel: 'Hotel',
  bakery: 'Bakery',
  supermarket: 'Supermarket',
  individual_donor: 'Individual Donor',
  donor: 'Food Donor',
  ngo: 'NGO / Charity',
  charity: 'Charity Home',
  dog_shelter: 'Dog Shelter',
  cat_shelter: 'Cat Shelter',
  cow_shelter: 'Cow Shelter / Gaushala',
  animal_shelter: 'Animal Shelter',
  biogas_plant: 'Biogas Plant'
};

function getOrganisationTypeLabel(rawType) {
  if (!rawType) return 'Organisation';
  const normalized = String(rawType).trim().toLowerCase();
  if (ORG_TYPE_LABELS[normalized]) {
    return ORG_TYPE_LABELS[normalized];
  }
  return normalized
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getOrganisationRoleGroup(rawType) {
  const normalized = String(rawType || '').trim().toLowerCase();
  return DONOR_ORG_TYPES.has(normalized) ? 'donor' : 'recipient';
}

function getDashboardRoleKind(rawType) {
  const normalized = String(rawType || '').trim().toLowerCase();
  if (DONOR_ORG_TYPES.has(normalized)) return 'donor';
  if (normalized === 'biogas_plant' || normalized === 'biogas') return 'biogas';
  if (
    normalized === 'dog_shelter' ||
    normalized === 'cat_shelter' ||
    normalized === 'cow_shelter' ||
    normalized === 'animal_shelter'
  ) {
    return 'shelter';
  }
  return 'ngo';
}

function getAllowedFoodCategoriesForOrg(rawType) {
  const t = String(rawType || '').trim().toLowerCase();
  if (DONOR_ORG_TYPES.has(t)) return ['human', 'dog', 'cat', 'other_animal', 'biogas'];
  if (t === 'biogas_plant' || t === 'biogas') return ['biogas'];
  if (t === 'dog_shelter') return ['dog'];
  if (t === 'cat_shelter') return ['cat'];
  if (t === 'cow_shelter') return ['other_animal'];
  if (t === 'animal_shelter') return ['dog', 'cat', 'other_animal'];
  return ['human'];
}

function getAllowedRequirementCategoriesForOrg(rawType) {
  const t = String(rawType || '').trim().toLowerCase();
  if (DONOR_ORG_TYPES.has(t)) return ['human', 'dog', 'cat', 'other_animal', 'biogas', 'general'];
  if (t === 'biogas_plant' || t === 'biogas') return ['biogas'];
  if (t === 'dog_shelter') return ['dog'];
  if (t === 'cat_shelter') return ['cat'];
  if (t === 'cow_shelter') return ['other_animal'];
  if (t === 'animal_shelter') return ['dog', 'cat', 'other_animal'];
  return ['human', 'general'];
}

// =========================================================
// AUTHENTICATION & JWT SESSION HELPERS
// =========================================================
function getStoredToken() {
  return window.localStorage.getItem(RESCUE_PLATE_CONFIG.TOKEN_STORAGE_KEY);
}

function getStoredSession() {
  try {
    const raw = window.localStorage.getItem(RESCUE_PLATE_CONFIG.SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(token, sessionData) {
  if (token) {
    window.localStorage.setItem(RESCUE_PLATE_CONFIG.TOKEN_STORAGE_KEY, token);
  }
  if (sessionData) {
    window.localStorage.setItem(
      RESCUE_PLATE_CONFIG.SESSION_STORAGE_KEY,
      JSON.stringify(sessionData)
    );
  }
}

function clearAuthSession() {
  window.localStorage.removeItem(RESCUE_PLATE_CONFIG.TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(RESCUE_PLATE_CONFIG.SESSION_STORAGE_KEY);
}

function isTokenExpiredLocally(token) {
  if (!token || typeof token !== 'string') return true;
  const parts = token.split('.');
  if (parts.length !== 3) return true;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(window.atob(padded));
    if (typeof payload.exp === 'number') {
      return payload.exp <= Math.floor(Date.now() / 1000);
    }
    return false;
  } catch {
    return true;
  }
}

function getSafeNextPage(candidate) {
  const allowedPages = [
    'index.html',
    'about.html',
    'how-it-works.html',
    'available-food.html',
    'donate.html',
    'animal-shelters.html',
    'contact.html',
    'dashboard.html'
  ];
  if (candidate && allowedPages.includes(candidate)) {
    return candidate;
  }
  return 'dashboard.html';
}

function redirectToLogin(nextPage, reasonParam) {
  const target = getSafeNextPage(nextPage || getCurrentPageFilename());
  const params = new URLSearchParams();
  params.set('next', target);
  if (reasonParam) {
    params.set(reasonParam, '1');
  }
  window.location.href = `login.html?${params.toString()}`;
}

function mapApiErrorMessage(status, data, fallbackMessage) {
  const serverMsg = data && typeof data.error === 'string' ? data.error : '';

  if (status === 401) {
    if (serverMsg.toLowerCase().includes('invalid email')) {
      return 'Incorrect email or password. Please check your details and try again.';
    }
    return 'Your sign-in session is invalid or has expired. Please log in again.';
  }
  if (status === 409) {
    return 'This email address is already registered. Please log in instead.';
  }
  if (status === 400 && serverMsg) {
    if (serverMsg.toLowerCase().includes('at least 8')) {
      return 'Your password must be at least 8 characters long.';
    }
    if (serverMsg.toLowerCase().includes('all fields')) {
      return 'Please fill in all required details.';
    }
    if (serverMsg.toLowerCase().includes('email and password')) {
      return 'Please enter both your email address and password.';
    }
  }
  if (status >= 500) {
    return 'The server had a problem handling your request. Please try again shortly.';
  }
  return fallbackMessage || 'Something went wrong. Please try again.';
}

async function apiRequest(path, options = {}) {
  const url = `${RESCUE_PLATE_CONFIG.API_BASE_URL}${path}`;
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  const token = options.token || getStoredToken();

  if (options.auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await window.fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    return { ok: response.ok, status: response.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      networkError: true,
      data: null
    };
  }
}

async function fetchAuthenticatedDetails(token) {
  const userRes = await apiRequest('/api/profile', { auth: true, token });
  if (!userRes.ok) {
    return userRes;
  }

  const orgRes = await apiRequest('/api/organisation/profile', { auth: true, token });
  if (!orgRes.ok) {
    return orgRes;
  }

  const sessionData = {
    user: userRes.data && userRes.data.user ? userRes.data.user : null,
    organisation: orgRes.data && orgRes.data.organisation ? orgRes.data.organisation : null
  };

  saveSession(token, sessionData);
  return { ok: true, status: 200, session: sessionData };
}

function logoutUser() {
  clearAuthSession();
  renderAuthUI(null);
  window.location.href = 'index.html?logged_out=1';
}

function renderAuthUI(session) {
  const navAuthActions = document.getElementById('navAuthActions');
  const donorNavItems = document.querySelectorAll('[data-role-nav="donor"]');
  const currentFile = getCurrentPageFilename();

  const isLoggedIn = Boolean(session && session.user && getStoredToken());
  const orgName = session && session.organisation ? session.organisation.name : '';
  const orgType = session && session.organisation ? session.organisation.type : '';
  const roleGroup = isLoggedIn ? getOrganisationRoleGroup(orgType) : null;

  // Show/hide donor-specific nav items based on logged-in role
  donorNavItems.forEach((item) => {
    if (isLoggedIn && roleGroup === 'recipient') {
      item.hidden = true;
    } else {
      item.hidden = false;
    }
  });

  // Update header auth controls cleanly using DOM nodes (no unsafe HTML injection)
  if (navAuthActions) {
    navAuthActions.textContent = '';

    if (isLoggedIn) {
      const pill = document.createElement('div');
      pill.className = 'nav-user-pill';
      pill.title = `${orgName || session.user.name} (${getOrganisationTypeLabel(orgType)})`;

      const nameEl = document.createElement('span');
      nameEl.className = 'nav-user-pill__name';
      nameEl.textContent = orgName || session.user.name;

      const roleEl = document.createElement('span');
      roleEl.className = 'nav-user-pill__role';
      roleEl.textContent = getOrganisationTypeLabel(orgType);

      pill.appendChild(nameEl);
      pill.appendChild(roleEl);

      const dashLink = document.createElement('a');
      dashLink.className = 'btn btn-secondary btn-sm';
      dashLink.href = 'dashboard.html';
      dashLink.textContent = 'Dashboard';
      if (currentFile === 'dashboard.html') {
        dashLink.setAttribute('aria-current', 'page');
      }

      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.id = 'logoutBtn';
      logoutBtn.className = 'btn btn-outline btn-sm';
      logoutBtn.textContent = 'Logout';
      logoutBtn.addEventListener('click', logoutUser);

      navAuthActions.appendChild(pill);
      navAuthActions.appendChild(dashLink);
      navAuthActions.appendChild(logoutBtn);
    } else {
      const loginLink = document.createElement('a');
      loginLink.className = 'btn btn-outline btn-sm';
      loginLink.href = 'login.html';
      loginLink.textContent = 'Login';
      if (currentFile === 'login.html') {
        loginLink.setAttribute('aria-current', 'page');
      }

      const signupLink = document.createElement('a');
      signupLink.className = 'btn btn-primary btn-sm';
      signupLink.href = 'signup.html';
      signupLink.textContent = 'Sign Up';
      if (currentFile === 'signup.html') {
        signupLink.setAttribute('aria-current', 'page');
      }

      navAuthActions.appendChild(loginLink);
      navAuthActions.appendChild(signupLink);
    }
  }

  // Update homepage Donate CTA if logged in as a recipient
  const heroDonateBtn = document.getElementById('heroDonateBtn');
  if (heroDonateBtn) {
    if (isLoggedIn && roleGroup === 'recipient') {
      heroDonateBtn.hidden = true;
    } else {
      heroDonateBtn.hidden = false;
    }
  }

  // Apply Donate page role guard when logged in
  if (currentFile === 'donate.html') {
    const donateFormCard = document.getElementById('donateFormCard');
    const donateRoleNotice = document.getElementById('donateRoleNotice');

    if (isLoggedIn && roleGroup === 'recipient') {
      if (donateFormCard) donateFormCard.hidden = true;
      if (donateRoleNotice) {
        donateRoleNotice.hidden = false;
        donateRoleNotice.textContent = `You are logged in as "${orgName || session.user.name}" (${getOrganisationTypeLabel(orgType)}). Only food donor groups (restaurants, hotels, bakeries, supermarkets, and individual donors) can post food donations.`;
      }
    } else if (isLoggedIn) {
      if (donateFormCard) donateFormCard.hidden = false;
      if (donateRoleNotice) donateRoleNotice.hidden = true;
    }
  }
}

async function initializeSession() {
  const currentFile = getCurrentPageFilename();
  const token = getStoredToken();
  const cachedSession = getStoredSession();
  const params = new URLSearchParams(window.location.search);
  const isProtectedPage = currentFile === 'donate.html' || currentFile === 'dashboard.html';

  if (params.get('logged_out') === '1' && currentFile === 'index.html') {
    showPhaseNotice('You have logged out safely.');
  }

  // No token stored
  if (!token) {
    clearAuthSession();
    renderAuthUI(null);
    if (isProtectedPage) {
      redirectToLogin(currentFile, 'auth_required');
      return;
    }
    if (currentFile === 'available-food.html') {
      renderAvailableFoodAuthState(null);
      loadPublicRequirements(null);
    }
    return;
  }

  // Expired locally
  if (isTokenExpiredLocally(token)) {
    clearAuthSession();
    renderAuthUI(null);
    if (isProtectedPage) {
      redirectToLogin(currentFile, 'expired');
    } else {
      if (currentFile === 'available-food.html') {
        renderAvailableFoodAuthState(null);
        loadPublicRequirements(null);
      }
      showPhaseNotice('Your login session expired. Please log in again.');
    }
    return;
  }

  // Optimistically render cached non-sensitive session while verifying with backend
  if (cachedSession) {
    renderAuthUI(cachedSession);
  }

  const verifyResult = await fetchAuthenticatedDetails(token);

  if (verifyResult.ok) {
    renderAuthUI(verifyResult.session);
    if (currentFile === 'available-food.html') {
      renderAvailableFoodAuthState(verifyResult.session);
      loadPublicRequirements(verifyResult.session);
    }
    if (currentFile === 'dashboard.html') {
      initDashboardPage(verifyResult.session);
    }
  } else if (verifyResult.status === 401 || verifyResult.status === 422) {
    clearAuthSession();
    renderAuthUI(null);
    if (isProtectedPage) {
      redirectToLogin(currentFile, 'expired');
    } else {
      if (currentFile === 'available-food.html') {
        renderAvailableFoodAuthState(null);
        loadPublicRequirements(null);
      }
      showPhaseNotice('Your login session is no longer valid. Please log in again.');
    }
  } else if (verifyResult.networkError) {
    // Server offline: keep UI safe without pretending the backend verified the token
    if (cachedSession) {
      renderAuthUI(cachedSession);
    } else {
      renderAuthUI(null);
    }
    if (currentFile === 'available-food.html') {
      renderAvailableFoodAuthState(cachedSession);
      loadPublicRequirements(cachedSession);
    }
    if (currentFile === 'dashboard.html') {
      const dashGlobal = document.getElementById('dashGlobalStatus');
      if (dashGlobal) {
        dashGlobal.className = 'form-status form-status--error';
        dashGlobal.textContent = `Cannot connect to the Rescue Plate server at ${RESCUE_PLATE_CONFIG.API_BASE_URL}.`;
        dashGlobal.hidden = false;
      }
      if (cachedSession && cachedSession.organisation) {
        configureRoleDashboardUI(getDashboardRoleKind(cachedSession.organisation.type), cachedSession.organisation);
        initDashboardTabs();
      }
      ['myDonationsBody', 'incomingRequestsBody', 'outgoingRequestsBody'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '<tr><td colspan="7">Server is offline. Could not load data.</td></tr>';
      });
      ['requirementsListContainer', 'donorSentOffersList', 'receivedMessagesList', 'sentMessagesList'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '<p class="form-help">Server is offline. Could not load data.</p>';
      });
    }
  }
}

function handleUnauthorizedApiResponse(res, fallbackNextPage) {
  if (res && (res.status === 401 || res.status === 422)) {
    clearAuthSession();
    redirectToLogin(fallbackNextPage || getCurrentPageFilename(), 'expired');
    return true;
  }
  return false;
}

// Intercept protected actions across pages
document.querySelectorAll('[data-requires-auth]').forEach((el) => {
  el.addEventListener('click', (event) => {
    const token = getStoredToken();
    const target = el.getAttribute('data-auth-next') || el.getAttribute('href') || getCurrentPageFilename();

    if (!token || isTokenExpiredLocally(token)) {
      event.preventDefault();
      clearAuthSession();
      redirectToLogin(target, 'auth_required');
      return;
    }

    const customNotice = el.getAttribute('data-logged-in-notice');
    if (customNotice) {
      event.preventDefault();
      const session = getStoredSession();
      const roleGroup = session && session.organisation
        ? getOrganisationRoleGroup(session.organisation.type)
        : 'recipient';
      if (el.getAttribute('data-recipient-only') === 'true' && roleGroup === 'donor') {
        showPhaseNotice('Your account is registered as a Food Donor. Receiving groups (NGOs and shelters) submit food requests.');
      } else {
        showPhaseNotice(customNotice);
      }
    }
  });
});

document.querySelectorAll('[data-phase-notice]').forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    const message = trigger.getAttribute('data-phase-notice');
    if (message) {
      event.preventDefault();
      setMobileNavOpen(false);
      showPhaseNotice(message);
    }
  });
});

// =========================================================
// PASSWORD VISIBILITY TOGGLE (LOGIN & SIGN UP)
// =========================================================
document.querySelectorAll('[data-toggle-password]').forEach((toggleBtn) => {
  toggleBtn.addEventListener('click', () => {
    const inputId = toggleBtn.getAttribute('data-toggle-password');
    const input = document.getElementById(inputId);
    if (!input) return;

    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggleBtn.textContent = isPassword ? 'Hide' : 'Show';
    toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
  });
});

// =========================================================
// SIGN UP PAGE HANDLER (POST /api/register)
// =========================================================
const signupForm = document.getElementById('signupForm');
const signupFormStatus = document.getElementById('signupFormStatus');
const signupSubmitBtn = document.getElementById('signupSubmitBtn');
const goToLoginAfterSignup = document.getElementById('goToLoginAfterSignup');

if (signupForm && signupFormStatus) {
  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const organisationName = document.getElementById('signupOrgName').value.trim();
    const organisationType = document.getElementById('signupOrgType').value;

    if (!name || !email || !password || !confirmPassword || !organisationName || !organisationType) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = 'Please fill in every field before creating your account.';
      signupFormStatus.hidden = false;
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = 'Please enter a valid email address.';
      signupFormStatus.hidden = false;
      return;
    }

    if (password.length < 8) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = 'Your password must have at least 8 characters.';
      signupFormStatus.hidden = false;
      return;
    }

    if (password !== confirmPassword) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = 'Your passwords do not match. Please type them again.';
      signupFormStatus.hidden = false;
      return;
    }

    signupSubmitBtn.disabled = true;
    signupSubmitBtn.textContent = 'Creating Account...';
    signupFormStatus.hidden = true;

    const result = await apiRequest('/api/register', {
      method: 'POST',
      body: {
        name,
        email,
        password,
        account_type: 'organisation',
        organisation_name: organisationName,
        organisation_type: organisationType
      }
    });

    signupSubmitBtn.disabled = false;
    signupSubmitBtn.textContent = 'Create Account';

    if (result.networkError) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = `Cannot reach the Rescue Plate server at ${RESCUE_PLATE_CONFIG.API_BASE_URL}. Please make sure the backend is running.`;
      signupFormStatus.hidden = false;
      return;
    }

    if (!result.ok) {
      signupFormStatus.className = 'form-status form-status--error';
      signupFormStatus.textContent = mapApiErrorMessage(
        result.status,
        result.data,
        'Could not create your account. Please check your details and try again.'
      );
      signupFormStatus.hidden = false;
      return;
    }

    signupFormStatus.className = 'form-status form-status--success';
    signupFormStatus.textContent = 'Account created successfully! Please log in with your email and password.';
    signupFormStatus.hidden = false;

    const encodedEmail = encodeURIComponent(email);
    if (goToLoginAfterSignup) {
      goToLoginAfterSignup.href = `login.html?registered=1&email=${encodedEmail}`;
      goToLoginAfterSignup.hidden = false;
    }

    signupForm.reset();
  });
}

// =========================================================
// LOGIN PAGE HANDLER (POST /api/login + /api/profile + /api/organisation/profile)
// =========================================================
const loginForm = document.getElementById('loginForm');
const loginFormStatus = document.getElementById('loginFormStatus');
const loginContextNotice = document.getElementById('loginContextNotice');
const loginSubmitBtn = document.getElementById('loginSubmitBtn');

if (loginForm && loginFormStatus) {
  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get('email');
  if (prefillEmail) {
    document.getElementById('loginEmail').value = prefillEmail;
  }

  if (loginContextNotice) {
    if (params.get('registered') === '1') {
      loginContextNotice.className = 'form-status form-status--success';
      loginContextNotice.textContent = 'Registration complete! Enter your password below to log in.';
      loginContextNotice.hidden = false;
    } else if (params.get('expired') === '1') {
      loginContextNotice.className = 'form-status form-status--error';
      loginContextNotice.textContent = 'Your session expired or is no longer valid. Please log in again.';
      loginContextNotice.hidden = false;
    } else if (params.get('auth_required') === '1') {
      loginContextNotice.className = 'form-status form-status--error';
      loginContextNotice.textContent = 'Please log in first to continue to that page.';
      loginContextNotice.hidden = false;
    }
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
      loginFormStatus.className = 'form-status form-status--error';
      loginFormStatus.textContent = 'Please enter both your email address and password.';
      loginFormStatus.hidden = false;
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = 'Logging In...';
    loginFormStatus.hidden = true;

    const loginRes = await apiRequest('/api/login', {
      method: 'POST',
      body: { email, password }
    });

    if (loginRes.networkError) {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Login';
      loginFormStatus.className = 'form-status form-status--error';
      loginFormStatus.textContent = `Cannot connect to the Rescue Plate server at ${RESCUE_PLATE_CONFIG.API_BASE_URL}. Please make sure the backend server is running.`;
      loginFormStatus.hidden = false;
      return;
    }

    if (!loginRes.ok || !loginRes.data || !loginRes.data.access_token) {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Login';
      loginFormStatus.className = 'form-status form-status--error';
      loginFormStatus.textContent = mapApiErrorMessage(
        loginRes.status,
        loginRes.data,
        'Could not log in. Please check your email and password.'
      );
      loginFormStatus.hidden = false;
      return;
    }

    const token = loginRes.data.access_token;
    const detailsRes = await fetchAuthenticatedDetails(token);

    if (!detailsRes.ok) {
      clearAuthSession();
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Login';
      loginFormStatus.className = 'form-status form-status--error';
      loginFormStatus.textContent = 'Login succeeded, but we could not load your account profile. Please try again.';
      loginFormStatus.hidden = false;
      return;
    }

    renderAuthUI(detailsRes.session);

    const orgName = detailsRes.session.organisation
      ? detailsRes.session.organisation.name
      : detailsRes.session.user.name;

    loginFormStatus.className = 'form-status form-status--success';
    loginFormStatus.textContent = `Welcome back, ${orgName}! Taking you to your page...`;
    loginFormStatus.hidden = false;

    const requestedNext = params.get('next');
    const destination = getSafeNextPage(requestedNext);

    window.setTimeout(() => {
      window.location.href = destination;
    }, 600);
  });
}

// =========================================================
// AVAILABLE FOOD PAGE: FRONTEND SAMPLE FILTERING ONLY
// =========================================================
const foodSearchInput = document.getElementById('foodSearchInput');
const foodCategoryFilter = document.getElementById('foodCategoryFilter');
const foodResetFilter = document.getElementById('foodResetFilter');
const sampleFoodCards = document.querySelectorAll('.js-sample-food-card');
const sampleFoodEmpty = document.getElementById('sampleFoodEmpty');

function filterSampleFoodCards() {
  if (!sampleFoodCards.length) return;

  const query = (foodSearchInput ? foodSearchInput.value : '').trim().toLowerCase();
  const category = foodCategoryFilter ? foodCategoryFilter.value : 'all';
  let visibleCount = 0;

  sampleFoodCards.forEach((card) => {
    const cardCategory = card.getAttribute('data-category') || '';
    const cardText = card.textContent.toLowerCase();
    const matchesCategory = category === 'all' || cardCategory === category;
    const matchesQuery = !query || cardText.includes(query);
    const show = matchesCategory && matchesQuery;

    card.hidden = !show;
    if (show) visibleCount += 1;
  });

  if (sampleFoodEmpty) {
    sampleFoodEmpty.hidden = visibleCount > 0;
  }
}

if (foodSearchInput) {
  foodSearchInput.addEventListener('input', filterSampleFoodCards);
}
if (foodCategoryFilter) {
  foodCategoryFilter.addEventListener('change', filterSampleFoodCards);
}
if (foodResetFilter) {
  foodResetFilter.addEventListener('click', () => {
    if (foodSearchInput) foodSearchInput.value = '';
    if (foodCategoryFilter) foodCategoryFilter.value = 'all';
    filterSampleFoodCards();
  });
}

// =========================================================
// DONATE PAGE: PHOTO UPLOAD (POST /api/upload-image) & DONATION POST (POST /api/food/donations)
// =========================================================
const donateForm = document.getElementById('donateForm');
const donatePhotoInput = document.getElementById('donatePhoto');
const donatePhotoPreview = document.getElementById('donatePhotoPreview');
const donatePhotoPreviewImg = document.getElementById('donatePhotoPreviewImg');
const donatePhotoServerNote = document.getElementById('donatePhotoServerNote');
const uploadPhotoBtn = document.getElementById('uploadPhotoBtn');
const clearPhotoBtn = document.getElementById('clearPhotoBtn');
const uploadPhotoStatus = document.getElementById('uploadPhotoStatus');
const donateFormStatus = document.getElementById('donateFormStatus');
const donateSubmitBtn = document.getElementById('donateSubmitBtn');
const donateResetBtn = document.getElementById('donateResetBtn');
const useCurrentLocationBtn = document.getElementById('useCurrentLocationBtn');
const useSavedOrgLocationBtn = document.getElementById('useSavedOrgLocationBtn');
const donateLocationHint = document.getElementById('donateLocationHint');
const postedDonationResult = document.getElementById('postedDonationResult');

const FOOD_CATEGORY_LABELS = {
  human: 'Food for People',
  dog: 'Food for Dogs',
  cat: 'Food for Cats',
  other_animal: 'Food for Cows & Goats',
  biogas: 'Kitchen Scraps for Biogas'
};

let uploadedImageState = {
  filename: null,
  imageUrl: null,
  fullUrl: null
};

function saveSessionDonationImage(donationId, fullUrl) {
  if (!donationId || !fullUrl) return;
  try {
    const raw = window.sessionStorage.getItem('rp_session_donation_images');
    const map = raw ? JSON.parse(raw) : {};
    map[String(donationId)] = fullUrl;
    window.sessionStorage.setItem('rp_session_donation_images', JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function resetUploadedPhotoState(clearInput = true) {
  uploadedImageState = { filename: null, imageUrl: null, fullUrl: null };
  if (clearInput && donatePhotoInput) {
    donatePhotoInput.value = '';
  }
  if (donatePhotoPreview) donatePhotoPreview.hidden = true;
  if (donatePhotoPreviewImg) donatePhotoPreviewImg.removeAttribute('src');
  if (donatePhotoServerNote) donatePhotoServerNote.textContent = '';
  if (uploadPhotoBtn) uploadPhotoBtn.hidden = true;
  if (clearPhotoBtn) clearPhotoBtn.hidden = true;
  if (uploadPhotoStatus) uploadPhotoStatus.hidden = true;
}

async function uploadImageFileToServer(file, nextPage = 'donate.html') {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { ok: false, error: 'Please choose a PNG, JPG, JPEG, or WEBP image file.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'This photo is larger than 5 MB. Please choose a smaller image.' };
  }

  const token = getStoredToken();
  if (!token || isTokenExpiredLocally(token)) {
    clearAuthSession();
    redirectToLogin(nextPage, 'auth_required');
    return { ok: false, error: 'Please log in first.' };
  }

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await window.fetch(`${RESCUE_PLATE_CONFIG.API_BASE_URL}/api/upload-image`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (response.status === 401 || response.status === 422) {
      clearAuthSession();
      redirectToLogin(nextPage, 'expired');
      return { ok: false, error: 'Your login session expired. Please log in again.' };
    }

    if (!response.ok || !data || !data.image_url) {
      return {
        ok: false,
        error: (data && data.error) ? data.error : 'Could not upload the photo. Please try again.'
      };
    }

    return {
      ok: true,
      filename: data.filename,
      imageUrl: data.image_url,
      fullUrl: resolveApiImageUrl(data.image_url)
    };
  } catch {
    return {
      ok: false,
      error: `Cannot reach the server at ${RESCUE_PLATE_CONFIG.API_BASE_URL} to upload the photo.`
    };
  }
}

async function uploadSelectedDonationPhoto() {
  if (!donatePhotoInput || !donatePhotoInput.files || !donatePhotoInput.files[0]) {
    return { ok: true, skipped: true };
  }

  if (uploadPhotoBtn) {
    uploadPhotoBtn.disabled = true;
    uploadPhotoBtn.textContent = 'Uploading...';
  }
  if (uploadPhotoStatus) {
    uploadPhotoStatus.className = 'form-status';
    uploadPhotoStatus.textContent = 'Uploading photo to the server...';
    uploadPhotoStatus.hidden = false;
  }

  const result = await uploadImageFileToServer(donatePhotoInput.files[0], 'donate.html');

  if (uploadPhotoBtn) {
    uploadPhotoBtn.disabled = false;
    uploadPhotoBtn.textContent = 'Upload Photo Now';
  }

  if (!result.ok) {
    if (uploadPhotoStatus) {
      uploadPhotoStatus.className = 'form-status form-status--error';
      uploadPhotoStatus.textContent = result.error;
      uploadPhotoStatus.hidden = false;
    }
    return { ok: false, error: result.error };
  }

  uploadedImageState = {
    filename: result.filename,
    imageUrl: result.imageUrl,
    fullUrl: result.fullUrl
  };

  if (donatePhotoPreviewImg) donatePhotoPreviewImg.src = result.fullUrl;
  if (donatePhotoPreview) donatePhotoPreview.hidden = false;
  if (donatePhotoServerNote) {
    donatePhotoServerNote.textContent = `Uploaded to server: ${result.imageUrl} (saved with donation)`;
  }
  if (uploadPhotoBtn) uploadPhotoBtn.hidden = true;
  if (uploadPhotoStatus) {
    uploadPhotoStatus.className = 'form-status form-status--success';
    uploadPhotoStatus.textContent = 'Photo uploaded! You can see the saved photo preview below.';
    uploadPhotoStatus.hidden = false;
  }

  return { ok: true, data: uploadedImageState };
}

if (donatePhotoInput && donatePhotoPreview && donatePhotoPreviewImg) {
  donatePhotoInput.addEventListener('change', () => {
    const file = donatePhotoInput.files && donatePhotoInput.files[0];
    if (!file) {
      resetUploadedPhotoState(false);
      return;
    }

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      resetUploadedPhotoState(false);
      if (uploadPhotoStatus) {
        uploadPhotoStatus.className = 'form-status form-status--error';
        uploadPhotoStatus.textContent = 'Please choose a PNG, JPG, JPEG, or WEBP image file.';
        uploadPhotoStatus.hidden = false;
      }
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      resetUploadedPhotoState(false);
      if (uploadPhotoStatus) {
        uploadPhotoStatus.className = 'form-status form-status--error';
        uploadPhotoStatus.textContent = 'This photo is larger than 5 MB. Please choose a smaller image.';
        uploadPhotoStatus.hidden = false;
      }
      return;
    }

    uploadedImageState = { filename: null, imageUrl: null, fullUrl: null };
    if (uploadPhotoStatus) uploadPhotoStatus.hidden = true;
    if (uploadPhotoBtn) uploadPhotoBtn.hidden = false;
    if (clearPhotoBtn) clearPhotoBtn.hidden = false;

    const reader = new FileReader();
    reader.onload = (e) => {
      donatePhotoPreviewImg.src = e.target.result;
      donatePhotoPreview.hidden = false;
      if (donatePhotoServerNote) {
        donatePhotoServerNote.textContent = 'Local preview ready — click "Upload Photo Now" or submit the form to upload to the server.';
      }
    };
    reader.readAsDataURL(file);
  });
}

if (uploadPhotoBtn) {
  uploadPhotoBtn.addEventListener('click', () => {
    uploadSelectedDonationPhoto();
  });
}

if (clearPhotoBtn) {
  clearPhotoBtn.addEventListener('click', () => {
    resetUploadedPhotoState(true);
  });
}

if (useCurrentLocationBtn) {
  useCurrentLocationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      if (donateLocationHint) donateLocationHint.textContent = 'Your browser does not support automatic location.';
      return;
    }
    if (donateLocationHint) donateLocationHint.textContent = 'Getting your location...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('donateLatitude').value = pos.coords.latitude.toFixed(6);
        document.getElementById('donateLongitude').value = pos.coords.longitude.toFixed(6);
        if (donateLocationHint) donateLocationHint.textContent = 'Location coordinates added!';
      },
      () => {
        if (donateLocationHint) donateLocationHint.textContent = 'Could not get location permission. You can type coordinates manually or leave them blank.';
      }
    );
  });
}

if (useSavedOrgLocationBtn) {
  useSavedOrgLocationBtn.addEventListener('click', async () => {
    const token = getStoredToken();
    if (!token || isTokenExpiredLocally(token)) {
      redirectToLogin('donate.html', 'auth_required');
      return;
    }
    if (donateLocationHint) donateLocationHint.textContent = 'Loading your group location...';
    const res = await apiRequest('/api/organisation/location', { auth: true, token });
    if (res.ok && res.data) {
      if (res.data.address && !document.getElementById('donateLocation').value.trim()) {
        document.getElementById('donateLocation').value = [res.data.address, res.data.city].filter(Boolean).join(', ');
      }
      if (res.data.latitude != null && res.data.longitude != null) {
        document.getElementById('donateLatitude').value = res.data.latitude;
        document.getElementById('donateLongitude').value = res.data.longitude;
        if (donateLocationHint) donateLocationHint.textContent = 'Filled from your saved group location!';
      } else if (donateLocationHint) {
        donateLocationHint.textContent = 'No latitude/longitude saved for your group yet.';
      }
    } else if (donateLocationHint) {
      donateLocationHint.textContent = 'Could not load saved group location.';
    }
  });
}

if (donateResetBtn) {
  donateResetBtn.addEventListener('click', () => {
    resetUploadedPhotoState(true);
    if (donateFormStatus) donateFormStatus.hidden = true;
  });
}

if (donateForm && donateFormStatus) {
  donateForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = getStoredToken();
    if (!token || isTokenExpiredLocally(token)) {
      clearAuthSession();
      redirectToLogin('donate.html', 'auth_required');
      return;
    }

    const foodName = document.getElementById('donateFoodName').value.trim();
    const category = document.getElementById('donateCategory').value;
    const quantity = Number(document.getElementById('donateQuantity').value);
    const prepTime = document.getElementById('donatePrepTime').value;
    const expiryTime = document.getElementById('donateExpiryTime').value;
    const location = document.getElementById('donateLocation').value.trim();
    const notes = document.getElementById('donateNotes').value.trim();
    const latRaw = document.getElementById('donateLatitude').value.trim();
    const lngRaw = document.getElementById('donateLongitude').value.trim();
    const safetyConfirmed = document.getElementById('donateSafetyCheck').checked;

    if (!foodName || !category || !quantity || quantity <= 0 || !prepTime || !expiryTime || !location) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = 'Please fill in all required food details with valid values.';
      donateFormStatus.hidden = false;
      return;
    }

    const prepDate = new Date(prepTime);
    const expiryDate = new Date(expiryTime);
    if (expiryDate <= prepDate) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = 'The "Good to Eat / Use Until" time must be after the cooking/packing time.';
      donateFormStatus.hidden = false;
      return;
    }

    if (expiryDate <= new Date()) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = 'The "Good to Eat / Use Until" time must be in the future. Expired food cannot be posted.';
      donateFormStatus.hidden = false;
      return;
    }

    if (!safetyConfirmed) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = 'Please tick the food safety box before continuing.';
      donateFormStatus.hidden = false;
      return;
    }

    donateSubmitBtn.disabled = true;
    donateSubmitBtn.textContent = 'Posting Donation...';
    donateFormStatus.hidden = true;

    // Upload selected photo first if not already uploaded
    if (donatePhotoInput && donatePhotoInput.files && donatePhotoInput.files[0] && !uploadedImageState.fullUrl) {
      const uploadRes = await uploadSelectedDonationPhoto();
      if (!uploadRes.ok) {
        donateSubmitBtn.disabled = false;
        donateSubmitBtn.textContent = 'Post Food Donation';
        donateFormStatus.className = 'form-status form-status--error';
        donateFormStatus.textContent = uploadRes.error || 'Could not upload photo.';
        donateFormStatus.hidden = false;
        return;
      }
    }

    const payload = {
      food_name: foodName,
      food_category: category,
      quantity,
      preparation_time: prepTime,
      expiry_time: expiryTime,
      pickup_location: location,
      description: notes,
      image_url: uploadedImageState.imageUrl
    };

    if (latRaw !== '' && lngRaw !== '') {
      const latNum = Number(latRaw);
      const lngNum = Number(lngRaw);
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
        donateSubmitBtn.disabled = false;
        donateSubmitBtn.textContent = 'Post Food Donation';
        donateFormStatus.className = 'form-status form-status--error';
        donateFormStatus.textContent = 'Please enter valid Latitude (-90 to 90) and Longitude (-180 to 180) numbers.';
        donateFormStatus.hidden = false;
        return;
      }
      payload.latitude = latNum;
      payload.longitude = lngNum;
    }

    const postRes = await apiRequest('/api/food/donations', {
      method: 'POST',
      auth: true,
      token,
      body: payload
    });

    donateSubmitBtn.disabled = false;
    donateSubmitBtn.textContent = 'Post Food Donation';

    if (postRes.status === 401 || postRes.status === 422) {
      clearAuthSession();
      redirectToLogin('donate.html', 'expired');
      return;
    }

    if (postRes.networkError) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = `Cannot reach the Rescue Plate server at ${RESCUE_PLATE_CONFIG.API_BASE_URL}.`;
      donateFormStatus.hidden = false;
      return;
    }

    if (!postRes.ok || !postRes.data) {
      donateFormStatus.className = 'form-status form-status--error';
      donateFormStatus.textContent = (postRes.data && postRes.data.error)
        ? postRes.data.error
        : 'Could not save your food donation. Please check your details and try again.';
      donateFormStatus.hidden = false;
      return;
    }

    const newDonationId = postRes.data.donation_id;
    const newStatus = postRes.data.status || 'available';

    if (uploadedImageState.fullUrl) {
      saveSessionDonationImage(newDonationId, uploadedImageState.fullUrl);
    }

    donateFormStatus.className = 'form-status form-status--success';
    donateFormStatus.textContent = `Food donation #${newDonationId} posted successfully!`;
    donateFormStatus.hidden = false;

    if (postedDonationResult) {
      const imgWrap = document.getElementById('postedDonationImageWrap');
      const imgEl = document.getElementById('postedDonationImage');
      const catEl = document.getElementById('postedDonationCategory');
      const titleEl = document.getElementById('postedDonationTitle');
      const metaEl = document.getElementById('postedDonationMeta');
      const statusEl = document.getElementById('postedDonationStatus');

      if (uploadedImageState.fullUrl && imgWrap && imgEl) {
        imgEl.src = uploadedImageState.fullUrl;
        imgWrap.hidden = false;
      } else if (imgWrap) {
        imgWrap.hidden = true;
      }

      if (catEl) catEl.textContent = FOOD_CATEGORY_LABELS[category] || category;
      if (titleEl) titleEl.textContent = foodName;
      if (statusEl) statusEl.textContent = `Status: ${newStatus}`;
      if (metaEl) {
        metaEl.textContent = '';
        const items = [
          `Donation ID: #${newDonationId}`,
          `Amount: ${quantity} kg`,
          `Pickup: ${location}`
        ];
        items.forEach((txt) => {
          const span = document.createElement('span');
          span.textContent = txt;
          metaEl.appendChild(span);
        });
      }

      postedDonationResult.hidden = false;
    }

    donateForm.reset();
    resetUploadedPhotoState(true);
  });
}

// =========================================================
// SHARED MODAL, DATE & MAP HELPERS
// =========================================================
function formatReadableDateTime(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function getSessionDonationImage(donationId) {
  try {
    const raw = window.sessionStorage.getItem('rp_session_donation_images');
    const map = raw ? JSON.parse(raw) : {};
    return map[String(donationId)] || null;
  } catch {
    return null;
  }
}

function resolveApiImageUrl(rawUrl, fallbackDonationId = null) {
  if (rawUrl && typeof rawUrl === 'string' && rawUrl.trim()) {
    const trimmed = rawUrl.trim();
    return trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `${RESCUE_PLATE_CONFIG.API_BASE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  }
  return fallbackDonationId != null ? getSessionDonationImage(fallbackDonationId) : null;
}

function isDonationPastExpiry(expiryIso) {
  if (!expiryIso) return false;
  const dt = new Date(expiryIso);
  return !Number.isNaN(dt.getTime()) && dt <= new Date();
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.hidden = false;
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.hidden = true;
}

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeModal(btn.getAttribute('data-close-modal'));
  });
});

document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      backdrop.hidden = true;
    }
  });
});

const leafletMapRegistry = {};

function renderLeafletLocationsMap(containerId, noteId, locations, extraPoints = []) {
  const container = document.getElementById(containerId);
  const noteEl = document.getElementById(noteId);
  if (!container) return;

  const validPoints = [];
  (locations || []).forEach((org) => {
    if (typeof org.latitude === 'number' && typeof org.longitude === 'number') {
      validPoints.push({
        lat: org.latitude,
        lng: org.longitude,
        title: org.organisation_name || 'Partner Group',
        subtitle: [getOrganisationTypeLabel(org.organisation_type), org.city || org.address].filter(Boolean).join(' • ')
      });
    }
  });

  (extraPoints || []).forEach((pt) => {
    if (typeof pt.latitude === 'number' && typeof pt.longitude === 'number') {
      validPoints.push({
        lat: pt.latitude,
        lng: pt.longitude,
        title: pt.food_name || 'Food Donation',
        subtitle: `${pt.quantity} kg • ${pt.pickup_location || ''}`
      });
    }
  });

  if (typeof window.L === 'undefined') {
    container.innerHTML = '';
    const fallback = document.createElement('div');
    fallback.style.padding = '16px';
    fallback.innerHTML = '<strong>Saved Map Coordinates</strong>';
    const list = document.createElement('ul');
    list.style.margin = '10px 0 0';
    list.style.paddingLeft = '18px';
    if (!validPoints.length) {
      const li = document.createElement('li');
      li.textContent = 'No groups have saved map coordinates yet.';
      list.appendChild(li);
    } else {
      validPoints.forEach((p) => {
        const li = document.createElement('li');
        li.textContent = `${p.title} (${p.subtitle}) — ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
        list.appendChild(li);
      });
    }
    fallback.appendChild(list);
    container.appendChild(fallback);
    if (noteEl) noteEl.textContent = 'Map tiles could not load offline, showing coordinate list instead.';
    return;
  }

  if (leafletMapRegistry[containerId]) {
    leafletMapRegistry[containerId].remove();
    delete leafletMapRegistry[containerId];
  }

  const center = validPoints.length ? [validPoints[0].lat, validPoints[0].lng] : [20.5937, 78.9629];
  const zoom = validPoints.length ? 11 : 5;
  const map = window.L.map(container).setView(center, zoom);
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const bounds = [];
  validPoints.forEach((p) => {
    const marker = window.L.marker([p.lat, p.lng]).addTo(map);
    const popupNode = document.createElement('div');
    const popupTitle = document.createElement('strong');
    popupTitle.textContent = p.title;
    popupNode.appendChild(popupTitle);
    if (p.subtitle) {
      popupNode.appendChild(document.createElement('br'));
      popupNode.appendChild(document.createTextNode(p.subtitle));
    }
    marker.bindPopup(popupNode);
    bounds.push([p.lat, p.lng]);
  });

  if (bounds.length > 1) {
    map.fitBounds(bounds, { padding: [30, 30] });
  }

  leafletMapRegistry[containerId] = map;
  if (noteEl) {
    noteEl.textContent = validPoints.length
      ? `Showing ${validPoints.length} location(s) with saved coordinates.`
      : 'No groups or food donations have saved map coordinates yet.';
  }
}

// =========================================================
// AVAILABLE FOOD PAGE: LIVE BACKEND DONATIONS, REQUESTS, NEARBY & PUBLIC NEEDS
// =========================================================
let liveDonationsCache = [];
let currentSessionForAvailableFood = null;

async function loadPublicRequirements(session = null) {
  const grid = document.getElementById('publicRequirementsGrid');
  if (!grid) return;

  const res = await apiRequest('/api/requirements');
  if (!res.ok || !res.data) {
    grid.innerHTML = '<p class="form-help">Could not load open food needs right now.</p>';
    return;
  }

  const org = session && session.organisation ? session.organisation : null;
  const roleKind = org ? getDashboardRoleKind(org.type) : null;
  const allowedReqCats = org ? getAllowedRequirementCategoriesForOrg(org.type) : null;

  let reqs = res.data.requirements || [];
  if (org && roleKind !== 'donor' && allowedReqCats) {
    reqs = reqs.filter((r) => allowedReqCats.includes(r.category));
  }

  grid.textContent = '';

  if (!reqs.length) {
    grid.innerHTML = '<p class="form-help">No matching open food needs right now.</p>';
    return;
  }

  reqs.forEach((req) => {
    const card = document.createElement('article');
    card.className = 'overview-card';

    const badge = document.createElement('span');
    badge.className = 'badge badge--green';
    badge.textContent = FOOD_CATEGORY_LABELS[req.category] || getOrganisationTypeLabel(req.category);

    const title = document.createElement('h3');
    title.textContent = req.title;

    const desc = document.createElement('p');
    desc.textContent = `${req.organisation_name} • ${req.quantity} ${req.unit} • ${req.location}`;

    card.appendChild(badge);
    card.appendChild(title);
    card.appendChild(desc);

    if (!org) {
      const link = document.createElement('a');
      link.className = 'overview-card__link';
      link.href = 'login.html?next=dashboard.html';
      link.textContent = 'Log In to Offer Food →';
      card.appendChild(link);
    } else if (roleKind === 'donor') {
      const link = document.createElement('a');
      link.className = 'overview-card__link';
      link.href = 'dashboard.html?tab=requirements';
      link.textContent = 'Offer Food in Dashboard →';
      card.appendChild(link);
    } else if (req.organisation_id != null ? req.organisation_id === org.id : req.organisation_name === org.name) {
      const link = document.createElement('a');
      link.className = 'overview-card__link';
      link.href = 'dashboard.html?tab=requirements';
      link.textContent = 'View Offers in Dashboard →';
      card.appendChild(link);
    }

    grid.appendChild(card);
  });
}

function buildFoodDonationCard(item, options = {}) {
  const ownOrgId = options.ownOrgId || null;
  const isDonorRole = Boolean(options.isDonorRole);
  const expired = isDonationPastExpiry(item.expiry_time);

  const card = document.createElement('article');
  card.className = 'food-card';

  const imgSrc = resolveApiImageUrl(item.image_url, item.id);
  if (imgSrc) {
    const media = document.createElement('div');
    media.className = 'food-card__media';
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = `${item.food_name} photo`;
    img.addEventListener('error', () => {
      media.hidden = true;
    });
    const tag = document.createElement('span');
    tag.className = 'badge badge--green food-card__badge';
    tag.textContent = 'Food Photo';
    media.appendChild(img);
    media.appendChild(tag);
    card.appendChild(media);
  }

  const body = document.createElement('div');
  body.className = 'food-card__body';

  const badgesWrap = document.createElement('div');
  badgesWrap.style.display = 'flex';
  badgesWrap.style.flexWrap = 'wrap';
  badgesWrap.style.gap = '6px';

  const catBadge = document.createElement('span');
  catBadge.className = 'badge badge--green';
  catBadge.textContent = FOOD_CATEGORY_LABELS[item.food_category] || item.food_category;
  badgesWrap.appendChild(catBadge);

  if (expired) {
    const expBadge = document.createElement('span');
    expBadge.className = 'badge badge--sample';
    expBadge.textContent = 'Past Good-Until Time';
    badgesWrap.appendChild(expBadge);
  }

  const title = document.createElement('h3');
  title.className = 'food-card__title';
  title.textContent = item.food_name;

  const meta = document.createElement('div');
  meta.className = 'food-card__meta';
  const metaRows = [
    `Amount: ${item.quantity} kg`,
    `Pickup: ${item.pickup_location}`
  ];
  if (item.organisation_name) {
    metaRows.push(`Donor: ${item.organisation_name}`);
  }
  metaRows.forEach((txt) => {
    const sp = document.createElement('span');
    sp.textContent = txt;
    meta.appendChild(sp);
  });

  const footer = document.createElement('div');
  footer.className = 'food-card__footer';

  const detailsBtn = document.createElement('button');
  detailsBtn.type = 'button';
  detailsBtn.className = 'btn btn-outline btn-sm';
  detailsBtn.textContent = 'See Details';
  detailsBtn.addEventListener('click', () => openLiveDonationDetails(item.id));
  footer.appendChild(detailsBtn);

  if (ownOrgId && item.organisation_id === ownOrgId) {
    const ownBadge = document.createElement('span');
    ownBadge.className = 'badge badge--sample';
    ownBadge.textContent = 'Your Post';
    footer.appendChild(ownBadge);
  } else if (isDonorRole) {
    const donorNote = document.createElement('span');
    donorNote.className = 'badge badge--green';
    donorNote.textContent = 'Donor View Only';
    footer.appendChild(donorNote);
  } else {
    const reqBtn = document.createElement('button');
    reqBtn.type = 'button';
    reqBtn.className = 'btn btn-primary btn-sm';
    reqBtn.textContent = item.food_category === 'biogas' ? 'Request Waste' : 'Request Food';
    reqBtn.addEventListener('click', () => openRequestFoodModal(item));
    footer.appendChild(reqBtn);
  }

  body.appendChild(badgesWrap);
  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(footer);
  card.appendChild(body);
  return card;
}

function renderLiveDonations() {
  const grid = document.getElementById('liveFoodGrid');
  const emptyEl = document.getElementById('liveFoodEmpty');
  const searchInput = document.getElementById('liveFoodSearchInput');
  const categorySelect = document.getElementById('liveFoodCategoryFilter');
  if (!grid) return;

  const org = currentSessionForAvailableFood && currentSessionForAvailableFood.organisation
    ? currentSessionForAvailableFood.organisation
    : null;
  const allowedCats = org ? getAllowedFoodCategoriesForOrg(org.type) : ['human', 'dog', 'cat', 'other_animal', 'biogas'];
  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const selectedCat = categorySelect ? categorySelect.value : 'all';

  const filtered = liveDonationsCache.filter((item) => {
    if (!allowedCats.includes(item.food_category)) return false;
    const matchesCat = selectedCat === 'all' || item.food_category === selectedCat;
    const hay = `${item.food_name} ${item.pickup_location} ${item.organisation_name || ''} ${item.description || ''}`.toLowerCase();
    const matchesQuery = !query || hay.includes(query);
    return matchesCat && matchesQuery;
  });

  grid.textContent = '';
  if (!filtered.length) {
    if (emptyEl) emptyEl.hidden = false;
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  const ownOrgId = org ? org.id : null;
  const isDonorRole = org ? getDashboardRoleKind(org.type) === 'donor' : false;

  filtered.forEach((item) => {
    grid.appendChild(buildFoodDonationCard(item, { ownOrgId, isDonorRole }));
  });
}

async function openLiveDonationDetails(donationId) {
  const bodyEl = document.getElementById('foodDetailsBody');
  if (!bodyEl) return;
  bodyEl.textContent = 'Loading details...';
  openModal('foodDetailsModal');

  const res = await apiRequest(`/api/food/donations/${donationId}`, { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data || !res.data.donation) {
    bodyEl.textContent = (res.data && res.data.error) || 'Could not load this donation.';
    return;
  }

  const d = res.data.donation;
  bodyEl.textContent = '';

  const imgSrc = resolveApiImageUrl(d.image_url, d.id);
  if (imgSrc) {
    const imgWrap = document.createElement('div');
    imgWrap.style.marginBottom = '8px';
    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = `${d.food_name} photo`;
    img.style.width = '100%';
    img.style.maxHeight = '220px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '10px';
    img.addEventListener('error', () => {
      imgWrap.hidden = true;
    });
    imgWrap.appendChild(img);
    bodyEl.appendChild(imgWrap);
  }

  const rows = [
    ['Food Name', d.food_name],
    ['Group', FOOD_CATEGORY_LABELS[d.food_category] || d.food_category],
    ['Posted By', d.organisation_name ? `${d.organisation_name} (#${d.organisation_id})` : `Group #${d.organisation_id}`],
    ['Amount Available', `${d.quantity} kg`],
    ['Cooked / Packed At', formatReadableDateTime(d.preparation_time)],
    ['Good Until', `${formatReadableDateTime(d.expiry_time)}${isDonationPastExpiry(d.expiry_time) ? ' (Expired / Past Good-Until Time)' : ''}`],
    ['Pickup Address', d.pickup_location],
    ['Notes', d.description || 'No extra notes provided.'],
    ['Status', d.status]
  ];

  rows.forEach(([label, val]) => {
    const p = document.createElement('p');
    p.style.margin = '0';
    const strong = document.createElement('strong');
    strong.textContent = `${label}: `;
    p.appendChild(strong);
    p.appendChild(document.createTextNode(val));
    bodyEl.appendChild(p);
  });
}

function openRequestFoodModal(item) {
  const titleEl = document.getElementById('requestFoodTitle');
  const idInput = document.getElementById('requestDonationId');
  const summaryEl = document.getElementById('requestFoodSummary');
  const qtyInput = document.getElementById('requestQuantity');
  const msgInput = document.getElementById('requestMessage');
  const statusEl = document.getElementById('requestFoodStatus');

  if (titleEl) {
    titleEl.textContent = item.food_category === 'biogas' ? 'Request Organic Waste' : 'Request Food';
  }
  if (idInput) idInput.value = item.id;
  if (summaryEl) {
    summaryEl.textContent = `Requesting "${item.food_name}" (up to ${item.quantity} kg available at ${item.pickup_location}).`;
  }
  if (qtyInput) {
    qtyInput.max = item.quantity;
    qtyInput.value = Math.min(item.quantity, 5);
  }
  if (msgInput) msgInput.value = '';
  if (statusEl) statusEl.hidden = true;
  openModal('requestFoodModal');
}

async function loadLiveAvailableFoodAndMap() {
  const statusEl = document.getElementById('liveFoodStatus');
  if (statusEl) {
    statusEl.className = 'form-status';
    statusEl.textContent = 'Loading real food donations...';
    statusEl.hidden = false;
  }

  const [donationsRes, locationsRes] = await Promise.all([
    apiRequest('/api/food/donations', { auth: true }),
    apiRequest('/api/organisation/locations', { auth: true })
  ]);

  if (handleUnauthorizedApiResponse(donationsRes) || handleUnauthorizedApiResponse(locationsRes)) return;

  if (donationsRes.ok && donationsRes.data) {
    liveDonationsCache = donationsRes.data.donations || [];
    if (statusEl) statusEl.hidden = true;
    renderLiveDonations();
  } else {
    if (statusEl) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Could not load live donations from the server.';
      statusEl.hidden = false;
    }
  }

  const org = currentSessionForAvailableFood && currentSessionForAvailableFood.organisation
    ? currentSessionForAvailableFood.organisation
    : null;
  const allowedCats = org ? getAllowedFoodCategoriesForOrg(org.type) : ['human', 'dog', 'cat', 'other_animal', 'biogas'];
  const roleVisibleDonations = liveDonationsCache.filter((d) => allowedCats.includes(d.food_category));
  const orgLocs = (locationsRes.ok && locationsRes.data) ? (locationsRes.data.organisations || []) : [];
  renderLeafletLocationsMap('availableFoodMap', 'availableFoodMapNote', orgLocs, roleVisibleDonations);
}

function configureAvailableFoodFiltersForSession(session) {
  const heading = document.getElementById('liveDonationsHeading');
  const subheading = document.getElementById('liveDonationsSubheading');
  const catWrap = document.getElementById('liveFoodCategoryWrap');
  const catSelect = document.getElementById('liveFoodCategoryFilter');

  const org = session && session.organisation ? session.organisation : null;
  if (!org) return;

  const allowedCats = getAllowedFoodCategoriesForOrg(org.type);
  const roleKind = getDashboardRoleKind(org.type);

  if (heading && subheading) {
    if (roleKind === 'ngo') {
      heading.textContent = 'Available Human Food';
      subheading.textContent = 'Showing food for people only for your NGO.';
    } else if (roleKind === 'shelter') {
      heading.textContent = `Available ${getOrganisationTypeLabel(org.type)} Food`;
      subheading.textContent = 'Showing suitable animal feed only for your shelter.';
    } else if (roleKind === 'biogas') {
      heading.textContent = 'Available Organic Waste';
      subheading.textContent = 'Showing organic waste and biogas materials only.';
    } else {
      heading.textContent = 'Live Food Donations';
      subheading.textContent = 'Browse all active community posts.';
    }
  }

  if (catSelect) {
    catSelect.textContent = '';
    if (allowedCats.length > 1) {
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = roleKind === 'shelter' ? 'All Animal Food' : 'All Groups';
      catSelect.appendChild(allOpt);
    }
    allowedCats.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = FOOD_CATEGORY_LABELS[cat] || cat;
      catSelect.appendChild(opt);
    });
    if (catWrap) {
      catWrap.hidden = allowedCats.length <= 1;
    }
  }
}

function renderAvailableFoodAuthState(session) {
  currentSessionForAvailableFood = session;
  const promptEl = document.getElementById('liveFoodLoginPrompt');
  const workspaceEl = document.getElementById('liveFoodWorkspace');

  if (session && getStoredToken()) {
    if (promptEl) promptEl.hidden = true;
    if (workspaceEl) workspaceEl.hidden = false;
    configureAvailableFoodFiltersForSession(session);
    loadLiveAvailableFoodAndMap();
  } else {
    if (promptEl) promptEl.hidden = false;
    if (workspaceEl) workspaceEl.hidden = true;
  }
}

const liveFoodSearchInput = document.getElementById('liveFoodSearchInput');
const liveFoodCategoryFilter = document.getElementById('liveFoodCategoryFilter');
const refreshLiveFoodBtn = document.getElementById('refreshLiveFoodBtn');
if (liveFoodSearchInput) liveFoodSearchInput.addEventListener('input', renderLiveDonations);
if (liveFoodCategoryFilter) liveFoodCategoryFilter.addEventListener('change', renderLiveDonations);
if (refreshLiveFoodBtn) refreshLiveFoodBtn.addEventListener('click', loadLiveAvailableFoodAndMap);

const requestFoodForm = document.getElementById('requestFoodForm');
if (requestFoodForm) {
  requestFoodForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const donationId = Number(document.getElementById('requestDonationId').value);
    const qty = Number(document.getElementById('requestQuantity').value);
    const msg = document.getElementById('requestMessage').value.trim();
    const statusEl = document.getElementById('requestFoodStatus');
    const submitBtn = document.getElementById('submitRequestFoodBtn');

    if (!qty || qty <= 0) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please enter a valid amount greater than 0.';
      statusEl.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    const res = await apiRequest(`/api/donations/${donationId}/requests`, {
      method: 'POST',
      auth: true,
      body: { requested_quantity: qty, message: msg }
    });
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Request';

    if (handleUnauthorizedApiResponse(res)) return;

    if (!res.ok || !res.data) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) ? res.data.error : 'Could not send your food request.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = `Request #${res.data.request_id} sent! You can track and update pickup status in your Dashboard.`;
    statusEl.hidden = false;

    if (getCurrentPageFilename() === 'dashboard.html') {
      loadOutgoingRequests();
      loadDashboardBrowseDonations();
      loadDashboardStats();
    } else if (getCurrentPageFilename() === 'available-food.html') {
      loadLiveAvailableFoodAndMap();
    }
  });
}

const nearbyUseMyLocationBtn = document.getElementById('nearbyUseMyLocationBtn');
const nearbySearchForm = document.getElementById('nearbySearchForm');
if (nearbyUseMyLocationBtn) {
  nearbyUseMyLocationBtn.addEventListener('click', () => {
    const statusEl = document.getElementById('nearbyStatus');
    if (!navigator.geolocation) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Your browser does not support location detection.';
      statusEl.hidden = false;
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('nearbyLat').value = pos.coords.latitude.toFixed(6);
        document.getElementById('nearbyLng').value = pos.coords.longitude.toFixed(6);
      },
      () => {
        statusEl.className = 'form-status form-status--error';
        statusEl.textContent = 'Could not read your location. Please type Latitude and Longitude.';
        statusEl.hidden = false;
      }
    );
  });
}

if (nearbySearchForm) {
  nearbySearchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const lat = Number(document.getElementById('nearbyLat').value);
    const lng = Number(document.getElementById('nearbyLng').value);
    const radius = Number(document.getElementById('nearbyRadius').value || 10);
    const statusEl = document.getElementById('nearbyStatus');
    const resultsEl = document.getElementById('nearbyResultsList');

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please enter valid Latitude and Longitude numbers.';
      statusEl.hidden = false;
      return;
    }

    const res = await apiRequest(`/api/food/nearby?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&radius=${encodeURIComponent(radius)}`, { auth: true });
    if (handleUnauthorizedApiResponse(res)) return;
    if (!res.ok || !res.data) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) ? res.data.error : 'Could not search nearby food.';
      statusEl.hidden = false;
      return;
    }

    const org = currentSessionForAvailableFood && currentSessionForAvailableFood.organisation
      ? currentSessionForAvailableFood.organisation
      : null;
    const allowedCats = org ? getAllowedFoodCategoriesForOrg(org.type) : ['human', 'dog', 'cat', 'other_animal', 'biogas'];
    const isDonorRole = org ? getDashboardRoleKind(org.type) === 'donor' : false;
    const items = (res.data.donations || []).filter((n) => allowedCats.includes(n.food_category));
    resultsEl.textContent = '';
    if (!items.length) {
      statusEl.className = 'form-status';
      statusEl.textContent = `No matching items found with coordinates within ${radius} km.`;
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = `Found ${items.length} nearby item(s) within ${radius} km.`;
    statusEl.hidden = false;

    items.forEach((n) => {
      const itemId = n.id || n.donation_id;
      const row = document.createElement('div');
      row.className = 'message-item';
      const strong = document.createElement('strong');
      strong.textContent = `${n.food_name} (${n.distance_km} km away)`;
      const info = document.createElement('span');
      info.className = 'form-help';
      info.textContent = `${FOOD_CATEGORY_LABELS[n.food_category] || n.food_category} • ${n.quantity} kg • ${n.pickup_location}${n.organisation_name ? ` • ${n.organisation_name}` : ''}`;

      const actions = document.createElement('div');
      actions.className = 'table-actions';
      const detailsBtn = document.createElement('button');
      detailsBtn.type = 'button';
      detailsBtn.className = 'btn btn-outline btn-sm';
      detailsBtn.textContent = 'See Details';
      detailsBtn.addEventListener('click', () => openLiveDonationDetails(itemId));
      actions.appendChild(detailsBtn);

      if (!isDonorRole && (!org || n.organisation_id !== org.id)) {
        const reqBtn = document.createElement('button');
        reqBtn.type = 'button';
        reqBtn.className = 'btn btn-primary btn-sm';
        reqBtn.textContent = n.food_category === 'biogas' ? 'Request Waste' : 'Request Food';
        reqBtn.addEventListener('click', () => openRequestFoodModal(Object.assign({}, n, { id: itemId })));
        actions.appendChild(reqBtn);
      }

      row.appendChild(strong);
      row.appendChild(info);
      row.appendChild(actions);
      resultsEl.appendChild(row);
    });

    renderLeafletLocationsMap('availableFoodMap', 'availableFoodMapNote', [], items);
  });
}

// =========================================================
// DASHBOARD PAGE: STATS, DONATION MANAGEMENT, REQUESTS, REQUIREMENTS, MESSAGES, PROFILE & MAP
// =========================================================
let currentDashboardSession = null;
let dashBrowseDonationsCache = [];
let currentEditDonationImageUrl = null;

function activateDashboardTab(target) {
  const tabs = document.querySelectorAll('[data-dash-tab]');
  const panels = document.querySelectorAll('[data-dash-panel]');
  const hasTarget = Array.from(tabs).some((t) => t.getAttribute('data-dash-tab') === target);
  if (!hasTarget) return;

  tabs.forEach((t) => {
    const active = t.getAttribute('data-dash-tab') === target;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  panels.forEach((p) => {
    p.hidden = p.getAttribute('data-dash-panel') !== target;
  });
  if (target === 'profile' && leafletMapRegistry.orgLocationsMap) {
    window.setTimeout(() => leafletMapRegistry.orgLocationsMap.invalidateSize(), 100);
  }
}

function initDashboardTabs() {
  const tabs = document.querySelectorAll('[data-dash-tab]');
  tabs.forEach((tab) => {
    if (tab.dataset.bound === 'true') return;
    tab.dataset.bound = 'true';
    tab.addEventListener('click', () => {
      activateDashboardTab(tab.getAttribute('data-dash-tab'));
    });
  });

  const urlTab = new URLSearchParams(window.location.search).get('tab');
  if (urlTab) {
    activateDashboardTab(urlTab);
  }
}

function renderStatCards(items) {
  const grid = document.getElementById('dashStatsGrid');
  if (!grid) return;
  grid.textContent = '';

  const iconTones = ['green', 'blue', 'warm', 'leaf'];
  const defaultIcons = ['🍴', '📋', '⚖️', '🌱'];

  items.forEach(({ value, label, icon, tone }, index) => {
    const card = document.createElement('article');
    card.className = 'dash-stat-card';

    const iconEl = document.createElement('div');
    iconEl.className = `dash-stat-card__icon dash-stat-card__icon--${tone || iconTones[index % iconTones.length]}`;
    iconEl.setAttribute('aria-hidden', 'true');
    iconEl.textContent = icon || defaultIcons[index % defaultIcons.length];

    const bodyEl = document.createElement('div');
    const valEl = document.createElement('div');
    valEl.className = 'dash-stat-card__value';
    valEl.textContent = value;
    const lblEl = document.createElement('div');
    lblEl.className = 'dash-stat-card__label';
    lblEl.textContent = label;

    bodyEl.appendChild(valEl);
    bodyEl.appendChild(lblEl);
    card.appendChild(iconEl);
    card.appendChild(bodyEl);
    grid.appendChild(card);
  });
}

async function loadDashboardStats() {
  const org = currentDashboardSession && currentDashboardSession.organisation
    ? currentDashboardSession.organisation
    : {};
  const roleKind = getDashboardRoleKind(org.type);

  const res = await apiRequest('/api/dashboard', { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  const s = (res.ok && res.data && res.data.statistics) ? res.data.statistics : null;

  if (roleKind === 'donor') {
    if (!s) return;
    renderStatCards([
      { value: s.total_donations, label: 'Total Food Posts', icon: '🍽️', tone: 'green' },
      { value: s.available_donations, label: 'Available Now', icon: '✅', tone: 'leaf' },
      { value: s.total_remaining_quantity_kg, label: 'Food Left (kg)', icon: '🌱', tone: 'blue' },
      { value: s.pending_requests_received, label: 'Waiting Requests', icon: '💙', tone: 'warm' }
    ]);
    return;
  }

  // Non-donor roles (NGO, Animal Shelter, Biogas Plant) see 4 essential role counts from backend DB
  const availRes = await apiRequest('/api/food/donations', { auth: true });
  if (handleUnauthorizedApiResponse(availRes)) return;

  const allowedFoodCats = getAllowedFoodCategoriesForOrg(org.type);
  const allAvail = (availRes.ok && availRes.data) ? (availRes.data.donations || []) : [];
  const relevantAvailCount = allAvail.filter((d) => d.organisation_id !== org.id && allowedFoodCats.includes(d.food_category)).length;
  const sentCount = s && typeof s.total_requests_sent === 'number' ? s.total_requests_sent : 0;
  const completedCount = s ? s.completed_requests_sent : 0;
  const ownOpenReqs = s && typeof s.open_requirements === 'number' ? s.open_requirements : 0;

  if (roleKind === 'ngo') {
    renderStatCards([
      { value: relevantAvailCount, label: 'Human Food Posts', icon: '🍛', tone: 'green' },
      { value: sentCount, label: 'Requests Sent', icon: '🤝', tone: 'blue' },
      { value: completedCount, label: 'Completed Pickups', icon: '🌱', tone: 'leaf' },
      { value: ownOpenReqs, label: 'Your Food Needs', icon: '📋', tone: 'warm' }
    ]);
  } else if (roleKind === 'shelter') {
    const shelterLabel = allowedFoodCats.length === 1
      ? `${FOOD_CATEGORY_LABELS[allowedFoodCats[0]]} Posts`
      : 'Animal Food Posts';
    renderStatCards([
      { value: relevantAvailCount, label: shelterLabel, icon: '🐾', tone: 'green' },
      { value: sentCount, label: 'Requests Sent', icon: '🤝', tone: 'blue' },
      { value: completedCount, label: 'Completed Pickups', icon: '🌱', tone: 'leaf' },
      { value: ownOpenReqs, label: 'Shelter Needs', icon: '📋', tone: 'warm' }
    ]);
  } else {
    renderStatCards([
      { value: relevantAvailCount, label: 'Organic Waste Posts', icon: '♻️', tone: 'green' },
      { value: sentCount, label: 'Requests Sent', icon: '🤝', tone: 'blue' },
      { value: completedCount, label: 'Completed Pickups', icon: '🌱', tone: 'leaf' },
      { value: ownOpenReqs, label: 'Material Needs', icon: '📋', tone: 'warm' }
    ]);
  }
}

function getShelterDefaultFilter(orgType) {
  const t = String(orgType || '').trim().toLowerCase();
  if (t === 'dog_shelter') return 'dog';
  if (t === 'cat_shelter') return 'cat';
  if (t === 'cow_shelter') return 'other_animal';
  return 'all_animal';
}

function configureRoleDashboardUI(roleKind, org) {
  const eyebrow = document.getElementById('dashRoleEyebrow');
  const heading = document.getElementById('dashOrgHeading');
  const subtitle = document.getElementById('dashOrgSubtitle');
  const primaryTab = document.getElementById('dashTabPrimaryLabel') || document.getElementById('dashTabPrimary');
  const reqTab = document.getElementById('dashTabReqLabel') || document.getElementById('dashTabRequirements');
  const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
  if (sidebarLogoutBtn && sidebarLogoutBtn.dataset.bound !== 'true') {
    sidebarLogoutBtn.dataset.bound = 'true';
    sidebarLogoutBtn.addEventListener('click', logoutUser);
  }

  const donorPanel = document.getElementById('donorDonationsPanel');
  const donorIncPanel = document.getElementById('donorIncomingRequestsPanel');
  const recBrowsePanel = document.getElementById('recipientBrowsePanel');
  const recOutPanel = document.getElementById('recipientOutgoingRequestsPanel');
  const shelterBanner = document.getElementById('shelterSafetyBanner');
  const browseTitle = document.getElementById('recipientBrowseTitle');
  const browseSub = document.getElementById('recipientBrowseSubtitle');
  const browseCatSelect = document.getElementById('dashBrowseCategory');
  const browseCatWrap = document.getElementById('dashBrowseCategoryWrap');
  const outgoingTitle = document.getElementById('recipientOutgoingTitle');

  const reqSplit = document.getElementById('requirementsSplitLayout');
  const reqListHeading = document.getElementById('requirementsListHeading');
  const reqListSubheading = document.getElementById('requirementsListSubheading');
  const createReqPanel = document.getElementById('createRequirementPanel');
  const donorSentOffersPanel = document.getElementById('donorSentOffersPanel');
  const createReqHeading = document.getElementById('createRequirementHeading');
  const createReqSub = document.getElementById('createRequirementSubheading');
  const reqCategorySelect = document.getElementById('reqCategory');

  if (eyebrow) eyebrow.textContent = getOrganisationTypeLabel(org.type);
  if (heading) heading.textContent = org.name ? `Welcome, ${org.name}!` : 'Group Dashboard';

  if (roleKind === 'donor') {
    if (subtitle) subtitle.textContent = 'Manage your donations and answer food requests.';
    if (primaryTab) primaryTab.textContent = 'My Donations & Requests';
    if (reqTab) reqTab.textContent = 'Food Needs';

    if (donorPanel) donorPanel.hidden = false;
    if (donorIncPanel) donorIncPanel.hidden = false;
    if (recBrowsePanel) recBrowsePanel.hidden = true;
    if (recOutPanel) recOutPanel.hidden = true;

    if (createReqPanel) createReqPanel.hidden = true;
    if (donorSentOffersPanel) donorSentOffersPanel.hidden = false;
    if (reqSplit) reqSplit.style.gridTemplateColumns = '1fr';
    if (reqListHeading) reqListHeading.textContent = 'Open Food Needs';
    if (reqListSubheading) reqListSubheading.textContent = 'Offer extra food to NGOs and shelters.';
    return;
  }

  // Non-donor roles: hide donor-only donation & incoming request tables completely
  if (donorPanel) donorPanel.hidden = true;
  if (donorIncPanel) donorIncPanel.hidden = true;
  if (recBrowsePanel) recBrowsePanel.hidden = false;
  if (recOutPanel) recOutPanel.hidden = false;
  if (createReqPanel) createReqPanel.hidden = false;
  if (donorSentOffersPanel) donorSentOffersPanel.hidden = true;
  if (reqSplit) reqSplit.style.gridTemplateColumns = '';

  const allowedFoodCats = getAllowedFoodCategoriesForOrg(org.type);
  const allowedReqCats = getAllowedRequirementCategoriesForOrg(org.type);

  if (browseCatSelect) browseCatSelect.textContent = '';
  if (reqCategorySelect) {
    reqCategorySelect.textContent = '';
    const reqLabels = Object.assign({ general: 'General Food Aid' }, FOOD_CATEGORY_LABELS);
    allowedReqCats.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = reqLabels[cat] || cat;
      reqCategorySelect.appendChild(opt);
    });
    reqCategorySelect.value = allowedReqCats[0];
  }

  if (roleKind === 'ngo') {
    if (subtitle) subtitle.textContent = 'Find human food, track requests, and manage your NGO needs.';
    if (primaryTab) primaryTab.textContent = 'Human Food & Requests';
    if (reqTab) reqTab.textContent = 'Food Needs & Offers';
    if (browseTitle) browseTitle.textContent = 'Available Human Food';
    if (browseSub) browseSub.textContent = 'Food for people shared by local donors.';
    if (shelterBanner) shelterBanner.hidden = true;
    if (outgoingTitle) outgoingTitle.textContent = 'Requests I Have Sent';
    if (browseCatWrap) browseCatWrap.hidden = true;
    if (browseCatSelect) {
      const opt = document.createElement('option');
      opt.value = 'human';
      opt.textContent = 'Food for People';
      browseCatSelect.appendChild(opt);
      browseCatSelect.value = 'human';
    }
    if (reqListHeading) reqListHeading.textContent = 'Your Food Needs & Offers';
    if (reqListSubheading) reqListSubheading.textContent = 'Review donor offers for your posted human food needs.';
    if (createReqHeading) createReqHeading.textContent = 'Post Food Need';
    if (createReqSub) createReqSub.textContent = 'Ask kitchens for meals or groceries.';
  } else if (roleKind === 'shelter') {
    const singleShelterCat = allowedFoodCats.length === 1 ? allowedFoodCats[0] : null;
    if (subtitle) subtitle.textContent = 'Find suitable animal food, track pickups, and manage shelter needs.';
    if (primaryTab) primaryTab.textContent = 'Animal Food & Requests';
    if (reqTab) reqTab.textContent = 'Shelter Needs & Offers';
    if (browseTitle) {
      browseTitle.textContent = singleShelterCat
        ? `Available ${FOOD_CATEGORY_LABELS[singleShelterCat]}`
        : 'Available Animal Food';
    }
    if (browseSub) {
      browseSub.textContent = singleShelterCat
        ? `Showing ${FOOD_CATEGORY_LABELS[singleShelterCat].toLowerCase()} only.`
        : 'Filter food for dogs, cats, and cows/goats.';
    }
    if (shelterBanner) shelterBanner.hidden = false;
    if (outgoingTitle) outgoingTitle.textContent = 'Requests I Have Sent';
    if (browseCatWrap) browseCatWrap.hidden = allowedFoodCats.length <= 1;
    if (browseCatSelect) {
      if (allowedFoodCats.length > 1) {
        const allOpt = document.createElement('option');
        allOpt.value = 'all_animal';
        allOpt.textContent = 'All Animal Food';
        browseCatSelect.appendChild(allOpt);
      }
      allowedFoodCats.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = FOOD_CATEGORY_LABELS[cat] || cat;
        browseCatSelect.appendChild(opt);
      });
      browseCatSelect.value = singleShelterCat || 'all_animal';
    }
    if (reqListHeading) reqListHeading.textContent = 'Your Shelter Needs & Offers';
    if (reqListSubheading) reqListSubheading.textContent = 'Review donor offers for your shelter.';
    if (createReqHeading) createReqHeading.textContent = 'Post Shelter Food Need';
    if (createReqSub) {
      createReqSub.textContent = singleShelterCat
        ? `Ask donors for ${FOOD_CATEGORY_LABELS[singleShelterCat].toLowerCase()}.`
        : 'Ask donors for safe animal feed.';
    }
  } else {
    if (subtitle) subtitle.textContent = 'Find organic waste, track pickups, and manage raw material needs.';
    if (primaryTab) primaryTab.textContent = 'Organic Waste & Requests';
    if (reqTab) reqTab.textContent = 'Material Needs & Offers';
    if (browseTitle) browseTitle.textContent = 'Available Organic Waste';
    if (browseSub) browseSub.textContent = 'Organic waste and biogas materials only.';
    if (shelterBanner) shelterBanner.hidden = true;
    if (outgoingTitle) outgoingTitle.textContent = 'Requests I Have Sent';
    if (browseCatWrap) browseCatWrap.hidden = true;
    if (browseCatSelect) {
      const opt = document.createElement('option');
      opt.value = 'biogas';
      opt.textContent = 'Kitchen Scraps for Biogas';
      browseCatSelect.appendChild(opt);
      browseCatSelect.value = 'biogas';
    }
    if (reqListHeading) reqListHeading.textContent = 'Your Material Needs & Offers';
    if (reqListSubheading) reqListSubheading.textContent = 'Review offers for your biogas plant.';
    if (createReqHeading) createReqHeading.textContent = 'Post Material Need';
    if (createReqSub) createReqSub.textContent = 'Ask kitchens for organic waste.';
  }
}

function renderDashboardBrowseDonations() {
  const grid = document.getElementById('dashBrowseGrid');
  const emptyEl = document.getElementById('dashBrowseEmpty');
  const searchInput = document.getElementById('dashBrowseSearch');
  const catSelect = document.getElementById('dashBrowseCategory');
  if (!grid || !currentDashboardSession) return;

  const org = currentDashboardSession.organisation || {};
  const allowedCats = getAllowedFoodCategoriesForOrg(org.type);
  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const catVal = catSelect ? catSelect.value : allowedCats[0];

  const filtered = dashBrowseDonationsCache.filter((item) => {
    if (item.organisation_id === org.id) return false;
    if (!allowedCats.includes(item.food_category)) return false;

    if (catVal && catVal !== 'all' && catVal !== 'all_animal' && item.food_category !== catVal) {
      return false;
    }

    const hay = `${item.food_name} ${item.pickup_location} ${item.organisation_name || ''} ${item.description || ''}`.toLowerCase();
    return !query || hay.includes(query);
  });

  grid.textContent = '';
  if (!filtered.length) {
    if (emptyEl) emptyEl.hidden = false;
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  filtered.forEach((item) => {
    grid.appendChild(buildFoodDonationCard(item, { ownOrgId: org.id, isDonorRole: false }));
  });
}

async function loadDashboardBrowseDonations() {
  const statusEl = document.getElementById('dashBrowseStatus');
  if (statusEl) {
    statusEl.className = 'form-status';
    statusEl.textContent = 'Loading available posts...';
    statusEl.hidden = false;
  }

  const res = await apiRequest('/api/food/donations', { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data) {
    if (statusEl) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Could not load available items right now.';
      statusEl.hidden = false;
    }
    return;
  }

  dashBrowseDonationsCache = res.data.donations || [];
  if (statusEl) statusEl.hidden = true;
  renderDashboardBrowseDonations();
}

async function loadMyDonations() {
  const tbody = document.getElementById('myDonationsBody');
  const statusEl = document.getElementById('myDonationsStatus');
  if (!tbody) return;

  const res = await apiRequest('/api/food/my-donations', { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data) {
    tbody.innerHTML = '<tr><td colspan="7">Could not load your donations.</td></tr>';
    return;
  }

  const list = res.data.donations || [];
  tbody.textContent = '';

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7">You have not posted any food donations yet.</td></tr>';
    return;
  }

  list.forEach((d) => {
    const tr = document.createElement('tr');
    const cells = [
      `#${d.donation_id}`,
      d.image_url ? `${d.food_name} (Photo)` : d.food_name,
      FOOD_CATEGORY_LABELS[d.food_category] || d.food_category,
      `${d.quantity} kg`,
      d.pickup_location
    ];
    cells.forEach((val) => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });

    const statusTd = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill status-pill--${d.status}`;
    pill.textContent = d.status;
    statusTd.appendChild(pill);
    tr.appendChild(statusTd);

    const actionsTd = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'table-actions';

    if (d.status === 'available') {
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-outline btn-sm';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => openEditDonationModal(d.donation_id));
      actionsWrap.appendChild(editBtn);
    }

    if (d.status === 'available' || d.status === 'unavailable') {
      const nextStatus = d.status === 'available' ? 'unavailable' : 'available';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-sm';
      toggleBtn.textContent = d.status === 'available' ? 'Pause' : 'Make Available';
      toggleBtn.addEventListener('click', async () => {
        const upRes = await apiRequest(`/api/food/donations/${d.donation_id}/availability`, {
          method: 'PUT',
          auth: true,
          body: { status: nextStatus }
        });
        if (handleUnauthorizedApiResponse(upRes)) return;
        if (upRes.ok) {
          statusEl.className = 'form-status form-status--success';
          statusEl.textContent = `Donation #${d.donation_id} is now ${nextStatus}.`;
          statusEl.hidden = false;
          loadMyDonations();
          loadDashboardStats();
        } else {
          statusEl.className = 'form-status form-status--error';
          statusEl.textContent = (upRes.data && upRes.data.error) || 'Could not update status.';
          statusEl.hidden = false;
        }
      });
      actionsWrap.appendChild(toggleBtn);
    }

    if (d.status !== 'reserved') {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger-outline btn-sm';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete donation "${d.food_name}" (#${d.donation_id})?`)) return;
        const delRes = await apiRequest(`/api/food/donations/${d.donation_id}`, {
          method: 'DELETE',
          auth: true
        });
        if (handleUnauthorizedApiResponse(delRes)) return;
        if (delRes.ok) {
          statusEl.className = 'form-status form-status--success';
          statusEl.textContent = `Donation #${d.donation_id} deleted.`;
          statusEl.hidden = false;
          loadMyDonations();
          loadIncomingRequests();
          loadDashboardStats();
        } else {
          statusEl.className = 'form-status form-status--error';
          statusEl.textContent = (delRes.data && delRes.data.error) || 'Could not delete donation.';
          statusEl.hidden = false;
        }
      });
      actionsWrap.appendChild(delBtn);
    }

    actionsTd.appendChild(actionsWrap);
    tr.appendChild(actionsTd);
    tbody.appendChild(tr);
  });
}

async function openEditDonationModal(donationId) {
  const statusEl = document.getElementById('editDonationStatus');
  const mySt = document.getElementById('myDonationsStatus');
  const photoInput = document.getElementById('editFoodPhoto');
  const previewWrap = document.getElementById('editFoodPhotoPreview');
  const previewImg = document.getElementById('editFoodPhotoPreviewImg');
  if (statusEl) statusEl.hidden = true;
  if (photoInput) photoInput.value = '';

  const res = await apiRequest(`/api/food/donations/${donationId}`, { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data || !res.data.donation) {
    if (mySt) {
      mySt.className = 'form-status form-status--error';
      mySt.textContent = (res.data && res.data.error) || 'Could not load this donation for editing.';
      mySt.hidden = false;
    }
    return;
  }
  const d = res.data.donation;
  document.getElementById('editDonationId').value = d.id;
  document.getElementById('editFoodName').value = d.food_name;
  document.getElementById('editFoodCategory').value = d.food_category;
  document.getElementById('editFoodQuantity').value = d.quantity;
  document.getElementById('editFoodLocation').value = d.pickup_location;
  document.getElementById('editFoodDescription').value = d.description || '';
  currentEditDonationImageUrl = d.image_url || null;

  const fullPreview = resolveApiImageUrl(d.image_url, d.id);
  if (previewWrap && previewImg) {
    if (fullPreview) {
      previewImg.src = fullPreview;
      previewWrap.hidden = false;
    } else {
      previewImg.removeAttribute('src');
      previewWrap.hidden = true;
    }
  }
  openModal('editDonationModal');
}

async function loadIncomingRequests() {
  const tbody = document.getElementById('incomingRequestsBody');
  const statusEl = document.getElementById('incomingRequestsStatus');
  if (!tbody) return;

  const res = await apiRequest('/api/donation-requests', { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data) {
    tbody.innerHTML = '<tr><td colspan="7">Could not load incoming requests.</td></tr>';
    return;
  }

  const list = res.data.requests || [];
  tbody.textContent = '';

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="7">No incoming food requests yet.</td></tr>';
    return;
  }

  list.forEach((r) => {
    const tr = document.createElement('tr');
    const orgIdLabel = r.requester_organisation_id ? ` #${r.requester_organisation_id}` : '';
    [
      `#${r.request_id}`,
      r.food_name,
      `${r.requester_organisation} (${getOrganisationTypeLabel(r.requester_type)}${orgIdLabel})`,
      `${r.requested_quantity} kg`,
      r.message || '—'
    ].forEach((val) => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });

    const stTd = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill status-pill--${r.status}`;
    pill.textContent = r.status;
    stTd.appendChild(pill);
    tr.appendChild(stTd);

    const decTd = document.createElement('td');
    if (r.status === 'pending') {
      const wrap = document.createElement('div');
      wrap.className = 'table-actions';
      ['accepted', 'rejected'].forEach((decision) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = decision === 'accepted' ? 'btn btn-secondary btn-sm' : 'btn btn-danger-outline btn-sm';
        btn.textContent = decision === 'accepted' ? 'Accept' : 'Reject';
        btn.addEventListener('click', async () => {
          const decRes = await apiRequest(`/api/donation-requests/${r.request_id}/decision`, {
            method: 'PUT',
            auth: true,
            body: { decision }
          });
          if (handleUnauthorizedApiResponse(decRes)) return;
          if (decRes.ok) {
            statusEl.className = 'form-status form-status--success';
            statusEl.textContent = `Request #${r.request_id} ${decision}.`;
            statusEl.hidden = false;
            loadIncomingRequests();
            loadMyDonations();
            loadDashboardStats();
          } else {
            statusEl.className = 'form-status form-status--error';
            statusEl.textContent = (decRes.data && decRes.data.error) || 'Could not update request.';
            statusEl.hidden = false;
          }
        });
        wrap.appendChild(btn);
      });
      decTd.appendChild(wrap);
    } else {
      decTd.textContent = 'Decided';
    }
    tr.appendChild(decTd);
    tbody.appendChild(tr);
  });
}

async function loadOutgoingRequests() {
  const tbody = document.getElementById('outgoingRequestsBody');
  const statusEl = document.getElementById('outgoingRequestsStatus');
  if (!tbody) return;

  const res = await apiRequest('/api/donation-requests/sent', { auth: true });
  if (handleUnauthorizedApiResponse(res)) return;
  if (!res.ok || !res.data) {
    tbody.innerHTML = '<tr><td colspan="6">Could not load your sent requests.</td></tr>';
    return;
  }

  const list = res.data.requests || [];
  tbody.textContent = '';

  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6">You have not sent any food requests yet.</td></tr>';
    return;
  }

  list.forEach((r) => {
    const tr = document.createElement('tr');
    const donorLabel = r.donor_organisation
      ? `${r.donor_organisation}${r.donor_organisation_id ? ` (#${r.donor_organisation_id})` : ''}`
      : '—';

    [
      `#${r.request_id}`,
      r.food_name,
      donorLabel,
      `${r.requested_quantity} kg`
    ].forEach((val) => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });

    const stTd = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill status-pill--${r.status}`;
    pill.textContent = r.status;
    stTd.appendChild(pill);
    tr.appendChild(stTd);

    const actTd = document.createElement('td');
    if (r.status === 'accepted' || r.status === 'collected') {
      const nextState = r.status === 'accepted' ? 'collected' : 'completed';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline btn-sm';
      btn.textContent = nextState === 'collected' ? 'Mark Collected' : 'Mark Completed';
      btn.addEventListener('click', async () => {
        const upRes = await apiRequest(`/api/donation-requests/${r.request_id}/status`, {
          method: 'PUT',
          auth: true,
          body: { status: nextState }
        });
        if (handleUnauthorizedApiResponse(upRes)) return;
        if (upRes.ok) {
          statusEl.className = 'form-status form-status--success';
          statusEl.textContent = `Request #${r.request_id} marked as ${upRes.data.status}!`;
          statusEl.hidden = false;
          loadOutgoingRequests();
          loadDashboardStats();
        } else {
          statusEl.className = 'form-status form-status--error';
          statusEl.textContent = (upRes.data && upRes.data.error) || 'Could not update request status.';
          statusEl.hidden = false;
        }
      });
      actTd.appendChild(btn);
    } else if (r.status === 'pending') {
      actTd.textContent = 'Waiting for donor';
    } else if (r.status === 'rejected') {
      actTd.textContent = 'Rejected';
    } else {
      actTd.textContent = 'Done';
    }
    tr.appendChild(actTd);
    tbody.appendChild(tr);
  });
}

function renderDonorSentOffers(sentResponses) {
  const listEl = document.getElementById('donorSentOffersList');
  if (!listEl) return;

  listEl.textContent = '';
  if (!sentResponses.length) {
    listEl.innerHTML = '<p class="form-help">You have not offered food for any group needs yet.</p>';
    return;
  }

  sentResponses.forEach((resp) => {
    const card = document.createElement('div');
    card.className = 'message-item';

    const top = document.createElement('div');
    top.className = 'message-item__head';
    const title = document.createElement('strong');
    title.textContent = `${resp.requirement_title} — Offered ${resp.offered_quantity} ${resp.unit}`;
    const pill = document.createElement('span');
    pill.className = `status-pill status-pill--${resp.status}`;
    pill.textContent = resp.status;
    top.appendChild(title);
    top.appendChild(pill);

    const meta = document.createElement('span');
    meta.className = 'form-help';
    meta.textContent = `Requested by: ${resp.target_organisation} (#${resp.target_organisation_id}) • ${FOOD_CATEGORY_LABELS[resp.requirement_category] || resp.requirement_category}`;

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent = resp.message;

    card.appendChild(top);
    card.appendChild(meta);
    card.appendChild(msg);
    listEl.appendChild(card);
  });
}

async function loadDashboardRequirements() {
  const container = document.getElementById('requirementsListContainer');
  if (!container) return;

  const org = currentDashboardSession && currentDashboardSession.organisation
    ? currentDashboardSession.organisation
    : {};
  const roleKind = getDashboardRoleKind(org.type);
  const allowedReqCats = getAllowedRequirementCategoriesForOrg(org.type);

  let rawList = [];
  let sentResponses = [];

  if (roleKind === 'donor') {
    const [reqRes, sentRespRes] = await Promise.all([
      apiRequest('/api/requirements'),
      apiRequest('/api/requirements/responses/sent', { auth: true })
    ]);
    if (handleUnauthorizedApiResponse(sentRespRes)) return;
    if (!reqRes.ok || !reqRes.data) {
      container.innerHTML = '<p class="form-help">Could not load food needs.</p>';
      return;
    }
    rawList = reqRes.data.requirements || [];
    sentResponses = (sentRespRes.ok && sentRespRes.data) ? (sentRespRes.data.responses || []) : [];
    renderDonorSentOffers(sentResponses);
  } else {
    const myReqRes = await apiRequest('/api/requirements/my', { auth: true });
    if (handleUnauthorizedApiResponse(myReqRes)) return;
    if (!myReqRes.ok || !myReqRes.data) {
      container.innerHTML = '<p class="form-help">Could not load food needs.</p>';
      return;
    }
    rawList = myReqRes.data.requirements || [];
  }

  const list = rawList.filter((req) => {
    if (roleKind === 'donor') {
      return !org.id || req.organisation_id !== org.id;
    }
    return allowedReqCats.includes(req.category);
  });

  container.textContent = '';
  if (!list.length) {
    container.innerHTML = roleKind === 'donor'
      ? '<p class="form-help">No open food needs from groups right now.</p>'
      : '<p class="form-help">You have not posted any needs yet. Use the form on the right to post one.</p>';
    return;
  }

  const offeredStatusByReqId = {};
  sentResponses.forEach((resp) => {
    if (!offeredStatusByReqId[resp.requirement_id]) {
      offeredStatusByReqId[resp.requirement_id] = resp.status;
    }
  });

  list.forEach((req) => {
    const item = document.createElement('article');
    item.className = 'message-item';

    const head = document.createElement('div');
    head.className = 'message-item__head';
    const title = document.createElement('strong');
    title.textContent = req.title;
    const badgeWrap = document.createElement('div');
    badgeWrap.style.display = 'flex';
    badgeWrap.style.gap = '6px';
    badgeWrap.style.flexWrap = 'wrap';

    const qtyBadge = document.createElement('span');
    qtyBadge.className = 'badge badge--green';
    qtyBadge.textContent = `${req.quantity} ${req.unit}`;
    badgeWrap.appendChild(qtyBadge);

    if (req.status && req.status !== 'open') {
      const stPill = document.createElement('span');
      stPill.className = `status-pill status-pill--${req.status}`;
      stPill.textContent = req.status;
      badgeWrap.appendChild(stPill);
    }

    head.appendChild(title);
    head.appendChild(badgeWrap);

    const meta = document.createElement('span');
    meta.className = 'form-help';
    meta.textContent = roleKind === 'donor'
      ? `${req.organisation_name} (#${req.organisation_id} • ${getOrganisationTypeLabel(req.organisation_type)}) • ${FOOD_CATEGORY_LABELS[req.category] || req.category} • ${req.location}`
      : `${FOOD_CATEGORY_LABELS[req.category] || req.category} • ${req.location}${typeof req.total_offers === 'number' ? ` • ${req.total_offers} offer(s)` : ''}`;

    const desc = document.createElement('p');
    desc.style.margin = '0';
    desc.style.fontSize = '0.9rem';
    desc.textContent = req.description;

    const actions = document.createElement('div');
    actions.className = 'table-actions';

    if (roleKind !== 'donor') {
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-outline btn-sm';
      viewBtn.textContent = req.pending_offers ? `View Offers (${req.pending_offers} pending)` : 'View Offers';
      viewBtn.addEventListener('click', () => openViewRequirementResponsesModal(req));
      actions.appendChild(viewBtn);
    } else {
      const existingOfferStatus = offeredStatusByReqId[req.requirement_id];
      if (existingOfferStatus === 'pending') {
        const offeredPill = document.createElement('span');
        offeredPill.className = 'status-pill status-pill--pending';
        offeredPill.textContent = 'Offer Sent (Pending)';
        actions.appendChild(offeredPill);
      } else {
        const offerBtn = document.createElement('button');
        offerBtn.type = 'button';
        offerBtn.className = 'btn btn-primary btn-sm';
        offerBtn.textContent = req.category === 'biogas' ? 'Offer Waste' : 'Offer Food';
        offerBtn.addEventListener('click', () => openRespondRequirementModal(req));
        actions.appendChild(offerBtn);
      }
    }

    item.appendChild(head);
    item.appendChild(meta);
    item.appendChild(desc);
    item.appendChild(actions);
    container.appendChild(item);
  });
}

function openRespondRequirementModal(req) {
  document.getElementById('respondReqId').value = req.requirement_id;
  document.getElementById('respondReqSummary').textContent = `${req.organisation_name} needs ${req.quantity} ${req.unit} for "${req.title}".`;
  document.getElementById('respondReqQty').value = req.quantity;
  document.getElementById('respondReqMessage').value = '';
  document.getElementById('respondReqStatus').hidden = true;
  openModal('respondReqModal');
}

async function openViewRequirementResponsesModal(req) {
  const listEl = document.getElementById('viewReqResponsesList');
  const statusEl = document.getElementById('viewReqResponsesStatus');
  if (statusEl) statusEl.hidden = true;
  listEl.textContent = 'Loading offers...';
  openModal('viewReqResponsesModal');

  const res = await apiRequest(`/api/requirements/${req.requirement_id}/responses`, { auth: true });
  if (!res.ok || !res.data) {
    listEl.textContent = (res.data && res.data.error) || 'Could not load offers.';
    return;
  }

  const responses = res.data.responses || [];
  listEl.textContent = '';
  if (!responses.length) {
    listEl.textContent = 'No offers received for this food need yet.';
    return;
  }

  responses.forEach((resp) => {
    const card = document.createElement('div');
    card.className = 'message-item';
    const top = document.createElement('div');
    top.className = 'message-item__head';
    const who = document.createElement('strong');
    who.textContent = `${resp.organisation_name} (${getOrganisationTypeLabel(resp.organisation_type)}) — ${resp.offered_quantity} ${req.unit}`;
    const pill = document.createElement('span');
    pill.className = `status-pill status-pill--${resp.status}`;
    pill.textContent = resp.status;
    top.appendChild(who);
    top.appendChild(pill);

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent = resp.message;
    card.appendChild(top);
    card.appendChild(msg);

    if (resp.status === 'pending') {
      const wrap = document.createElement('div');
      wrap.className = 'table-actions';
      ['accepted', 'rejected'].forEach((decision) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = decision === 'accepted' ? 'btn btn-secondary btn-sm' : 'btn btn-danger-outline btn-sm';
        btn.textContent = decision === 'accepted' ? 'Accept Offer' : 'Reject';
        btn.addEventListener('click', async () => {
          const decRes = await apiRequest(`/api/requirements/${req.requirement_id}/responses/${resp.response_id}/decision`, {
            method: 'PUT',
            auth: true,
            body: { decision }
          });
          if (decRes.ok) {
            statusEl.className = 'form-status form-status--success';
            statusEl.textContent = `Offer ${decision}!`;
            statusEl.hidden = false;
            openViewRequirementResponsesModal(req);
            loadDashboardRequirements();
          } else {
            statusEl.className = 'form-status form-status--error';
            statusEl.textContent = (decRes.data && decRes.data.error) || 'Could not decide offer.';
            statusEl.hidden = false;
          }
        });
        wrap.appendChild(btn);
      });
      card.appendChild(wrap);
    }

    listEl.appendChild(card);
  });
}

async function loadMessages() {
  const receivedEl = document.getElementById('receivedMessagesList');
  const sentEl = document.getElementById('sentMessagesList');
  if (!receivedEl || !sentEl) return;

  const [recRes, sentRes] = await Promise.all([
    apiRequest('/api/messages/received', { auth: true }),
    apiRequest('/api/messages/sent', { auth: true })
  ]);
  if (handleUnauthorizedApiResponse(recRes) || handleUnauthorizedApiResponse(sentRes)) return;

  receivedEl.textContent = '';
  const recMsgs = (recRes.ok && recRes.data) ? (recRes.data.messages || []) : [];
  if (!recMsgs.length) {
    receivedEl.innerHTML = '<p class="form-help">No messages received yet.</p>';
  } else {
    recMsgs.forEach((m) => {
      const box = document.createElement('div');
      box.className = 'message-item';
      const head = document.createElement('div');
      head.className = 'message-item__head';
      const sub = document.createElement('strong');
      sub.textContent = m.subject;
      const st = document.createElement('span');
      st.className = `status-pill status-pill--${m.status}`;
      st.textContent = m.status;
      head.appendChild(sub);
      head.appendChild(st);

      const from = document.createElement('span');
      from.className = 'form-help';
      from.textContent = m.sender_id ? `From: ${m.sender} (#${m.sender_id})` : `From: ${m.sender}`;

      const body = document.createElement('p');
      body.style.margin = '0';
      body.textContent = m.message;

      box.appendChild(head);
      box.appendChild(from);
      box.appendChild(body);

      if (m.reply) {
        const rep = document.createElement('p');
        rep.style.margin = '4px 0 0';
        rep.className = 'form-help';
        rep.textContent = `Your Reply: ${m.reply}`;
        box.appendChild(rep);
      } else {
        const repRow = document.createElement('div');
        repRow.style.display = 'flex';
        repRow.style.gap = '8px';
        const repInput = document.createElement('input');
        repInput.className = 'form-input';
        repInput.type = 'text';
        repInput.placeholder = 'Write a reply...';
        const repBtn = document.createElement('button');
        repBtn.type = 'button';
        repBtn.className = 'btn btn-primary btn-sm';
        repBtn.textContent = 'Reply';
        repBtn.addEventListener('click', async () => {
          if (!repInput.value.trim()) {
            showPhaseNotice('Please write a reply message first.');
            repInput.focus();
            return;
          }
          const rRes = await apiRequest(`/api/messages/${m.message_id}/reply`, {
            method: 'PUT',
            auth: true,
            body: { reply: repInput.value.trim() }
          });
          if (handleUnauthorizedApiResponse(rRes)) return;
          if (rRes.ok) {
            loadMessages();
          } else {
            showPhaseNotice((rRes.data && rRes.data.error) || 'Could not send reply.');
          }
        });
        repRow.appendChild(repInput);
        repRow.appendChild(repBtn);
        box.appendChild(repRow);
      }

      receivedEl.appendChild(box);
    });
  }

  sentEl.textContent = '';
  const sentMsgs = (sentRes.ok && sentRes.data) ? (sentRes.data.messages || []) : [];
  if (!sentMsgs.length) {
    sentEl.innerHTML = '<p class="form-help">No sent messages yet.</p>';
  } else {
    sentMsgs.forEach((m) => {
      const box = document.createElement('div');
      box.className = 'message-item';
      const head = document.createElement('div');
      head.className = 'message-item__head';
      const sub = document.createElement('strong');
      sub.textContent = m.subject;
      const st = document.createElement('span');
      st.className = `status-pill status-pill--${m.status}`;
      st.textContent = m.status;
      head.appendChild(sub);
      head.appendChild(st);

      const to = document.createElement('span');
      to.className = 'form-help';
      to.textContent = m.receiver_id ? `To: ${m.receiver} (#${m.receiver_id})` : `To: ${m.receiver}`;

      const body = document.createElement('p');
      body.style.margin = '0';
      body.textContent = m.message;

      box.appendChild(head);
      box.appendChild(to);
      box.appendChild(body);
      if (m.reply) {
        const rep = document.createElement('p');
        rep.style.margin = '4px 0 0';
        rep.className = 'form-help';
        rep.textContent = `Reply: ${m.reply}`;
        box.appendChild(rep);
      }
      sentEl.appendChild(box);
    });
  }
}

async function loadProfileAndLocations() {
  const [profRes, locRes, allLocsRes, dirRes] = await Promise.all([
    apiRequest('/api/organisation/profile', { auth: true }),
    apiRequest('/api/organisation/location', { auth: true }),
    apiRequest('/api/organisation/locations', { auth: true }),
    apiRequest('/api/organisation/directory', { auth: true })
  ]);

  if (
    handleUnauthorizedApiResponse(profRes) ||
    handleUnauthorizedApiResponse(locRes) ||
    handleUnauthorizedApiResponse(allLocsRes) ||
    handleUnauthorizedApiResponse(dirRes)
  ) {
    return;
  }

  const profStatus = document.getElementById('orgProfileStatus');
  if (profRes.ok && profRes.data && profRes.data.organisation) {
    const o = profRes.data.organisation;
    document.getElementById('profOrgName').value = o.name || '';
    const typeSelect = document.getElementById('profOrgType');
    if (typeSelect) {
      const val = o.type || '';
      if (val && !Array.from(typeSelect.options).some((opt) => opt.value === val)) {
        const extraOpt = document.createElement('option');
        extraOpt.value = val;
        extraOpt.textContent = getOrganisationTypeLabel(val);
        typeSelect.appendChild(extraOpt);
      }
      typeSelect.value = val;
    }
    document.getElementById('profPhone').value = o.phone || '';
    document.getElementById('profCity').value = o.city || '';
    document.getElementById('profAddress').value = o.address || '';
    document.getElementById('profDescription').value = o.description || '';
  } else if (profStatus) {
    profStatus.className = 'form-status form-status--error';
    profStatus.textContent = (profRes.data && profRes.data.error) || 'Could not load your group profile.';
    profStatus.hidden = false;
  }

  if (locRes.ok && locRes.data) {
    if (locRes.data.latitude != null) document.getElementById('locLatitude').value = locRes.data.latitude;
    if (locRes.data.longitude != null) document.getElementById('locLongitude').value = locRes.data.longitude;
  }

  const allLocOrgs = (allLocsRes.ok && allLocsRes.data) ? (allLocsRes.data.organisations || []) : [];
  const directoryOrgs = (dirRes.ok && dirRes.data && dirRes.data.organisations)
    ? dirRes.data.organisations
    : allLocOrgs;
  const selectEl = document.getElementById('msgReceiverSelect');
  const ownOrgId = currentDashboardSession && currentDashboardSession.organisation
    ? currentDashboardSession.organisation.id
    : null;

  if (selectEl) {
    selectEl.innerHTML = '<option value="">Choose a group...</option>';
    directoryOrgs.forEach((o) => {
      if (o.organisation_id === ownOrgId) return;
      const opt = document.createElement('option');
      opt.value = o.organisation_id;
      opt.textContent = `${o.organisation_name} (#${o.organisation_id} • ${getOrganisationTypeLabel(o.organisation_type)})`;
      selectEl.appendChild(opt);
    });
  }

  renderLeafletLocationsMap('orgLocationsMap', 'orgLocationsMapNote', allLocOrgs);
}

async function initDashboardPage(session) {
  currentDashboardSession = session;
  const org = session && session.organisation ? session.organisation : {};
  const roleKind = getDashboardRoleKind(org.type);

  configureRoleDashboardUI(roleKind, org);
  initDashboardTabs();

  const tasks = [
    loadDashboardStats(),
    loadDashboardRequirements(),
    loadMessages(),
    loadProfileAndLocations()
  ];

  if (roleKind === 'donor') {
    tasks.push(loadMyDonations(), loadIncomingRequests());
  } else {
    tasks.push(loadOutgoingRequests(), loadDashboardBrowseDonations());
  }

  await Promise.all(tasks);
}

// Dashboard browse & filter listeners
const dashBrowseSearch = document.getElementById('dashBrowseSearch');
const dashBrowseCategory = document.getElementById('dashBrowseCategory');
const refreshDashBrowseBtn = document.getElementById('refreshDashBrowseBtn');
if (dashBrowseSearch) dashBrowseSearch.addEventListener('input', renderDashboardBrowseDonations);
if (dashBrowseCategory) dashBrowseCategory.addEventListener('change', renderDashboardBrowseDonations);
if (refreshDashBrowseBtn) refreshDashBrowseBtn.addEventListener('click', loadDashboardBrowseDonations);

// Dashboard form listeners
const refreshDonationsBtn = document.getElementById('refreshDonationsBtn');
if (refreshDonationsBtn) refreshDonationsBtn.addEventListener('click', () => { loadMyDonations(); loadDashboardStats(); });

const refreshRequestsBtn = document.getElementById('refreshRequestsBtn');
if (refreshRequestsBtn) refreshRequestsBtn.addEventListener('click', () => { loadIncomingRequests(); loadDashboardStats(); });

const refreshOutgoingRequestsBtn = document.getElementById('refreshOutgoingRequestsBtn');
if (refreshOutgoingRequestsBtn) refreshOutgoingRequestsBtn.addEventListener('click', () => { loadOutgoingRequests(); loadDashboardStats(); });

const refreshRequirementsBtn = document.getElementById('refreshRequirementsBtn');
if (refreshRequirementsBtn) refreshRequirementsBtn.addEventListener('click', loadDashboardRequirements);

const refreshMessagesBtn = document.getElementById('refreshMessagesBtn');
if (refreshMessagesBtn) refreshMessagesBtn.addEventListener('click', loadMessages);

const editFoodPhoto = document.getElementById('editFoodPhoto');
if (editFoodPhoto) {
  editFoodPhoto.addEventListener('change', () => {
    const file = editFoodPhoto.files && editFoodPhoto.files[0];
    const previewWrap = document.getElementById('editFoodPhotoPreview');
    const previewImg = document.getElementById('editFoodPhotoPreviewImg');
    if (!file || !previewWrap || !previewImg) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
      previewWrap.hidden = false;
    };
    reader.readAsDataURL(file);
  });
}

const editDonationForm = document.getElementById('editDonationForm');
if (editDonationForm) {
  editDonationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = Number(document.getElementById('editDonationId').value);
    const statusEl = document.getElementById('editDonationStatus');
    const saveBtn = document.getElementById('saveEditDonationBtn');
    const qty = Number(document.getElementById('editFoodQuantity').value);
    const foodName = document.getElementById('editFoodName').value.trim();
    const location = document.getElementById('editFoodLocation').value.trim();

    if (!foodName || !location || !qty || qty <= 0) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please fill in food name, pickup address, and an amount greater than 0.';
      statusEl.hidden = false;
      return;
    }

    saveBtn.disabled = true;
    let nextImageUrl = currentEditDonationImageUrl;
    const newPhotoInput = document.getElementById('editFoodPhoto');
    if (newPhotoInput && newPhotoInput.files && newPhotoInput.files[0]) {
      const upRes = await uploadImageFileToServer(newPhotoInput.files[0], 'dashboard.html');
      if (!upRes.ok) {
        saveBtn.disabled = false;
        statusEl.className = 'form-status form-status--error';
        statusEl.textContent = upRes.error || 'Could not upload new photo.';
        statusEl.hidden = false;
        return;
      }
      nextImageUrl = upRes.imageUrl;
      saveSessionDonationImage(id, upRes.fullUrl);
    }

    const res = await apiRequest(`/api/food/donations/${id}`, {
      method: 'PUT',
      auth: true,
      body: {
        food_name: foodName,
        food_category: document.getElementById('editFoodCategory').value,
        quantity: qty,
        pickup_location: location,
        description: document.getElementById('editFoodDescription').value.trim(),
        image_url: nextImageUrl
      }
    });
    saveBtn.disabled = false;

    if (handleUnauthorizedApiResponse(res)) return;
    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not update donation.';
      statusEl.hidden = false;
      return;
    }

    closeModal('editDonationModal');
    const mySt = document.getElementById('myDonationsStatus');
    if (mySt) {
      mySt.className = 'form-status form-status--success';
      mySt.textContent = `Donation #${id} updated!`;
      mySt.hidden = false;
    }
    loadMyDonations();
    loadDashboardStats();
  });
}

const createRequirementForm = document.getElementById('createRequirementForm');
if (createRequirementForm) {
  createRequirementForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.getElementById('createRequirementStatus');
    const btn = document.getElementById('createRequirementBtn');

    const body = {
      title: document.getElementById('reqTitle').value.trim(),
      requirement_category: document.getElementById('reqCategory').value,
      quantity: Number(document.getElementById('reqQuantity').value),
      unit: document.getElementById('reqUnit').value.trim(),
      location: document.getElementById('reqLocation').value.trim(),
      description: document.getElementById('reqDescription').value.trim()
    };

    if (!body.title || !body.requirement_category || !body.quantity || body.quantity <= 0 || !body.unit || !body.location || !body.description) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please fill in all fields for your food need.';
      statusEl.hidden = false;
      return;
    }

    btn.disabled = true;
    const res = await apiRequest('/api/requirements', { method: 'POST', auth: true, body });
    btn.disabled = false;

    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not post food need.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = 'Food need posted!';
    statusEl.hidden = false;
    const prevCategory = body.requirement_category;
    createRequirementForm.reset();
    document.getElementById('reqCategory').value = prevCategory;
    loadDashboardRequirements();
    loadDashboardStats();
  });
}

const respondReqForm = document.getElementById('respondReqForm');
if (respondReqForm) {
  respondReqForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const reqId = Number(document.getElementById('respondReqId').value);
    const qty = Number(document.getElementById('respondReqQty').value);
    const message = document.getElementById('respondReqMessage').value.trim();
    const statusEl = document.getElementById('respondReqStatus');
    const btn = document.getElementById('submitRespondReqBtn');

    if (!qty || qty <= 0 || !message) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please enter an amount and a message.';
      statusEl.hidden = false;
      return;
    }

    btn.disabled = true;
    const res = await apiRequest(`/api/requirements/${reqId}/responses`, {
      method: 'POST',
      auth: true,
      body: { offered_quantity: qty, message }
    });
    btn.disabled = false;

    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not send your offer.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = 'Your food offer was sent!';
    statusEl.hidden = false;
    loadDashboardRequirements();
  });
}

const msgReceiverSelect = document.getElementById('msgReceiverSelect');
if (msgReceiverSelect) {
  msgReceiverSelect.addEventListener('change', () => {
    if (msgReceiverSelect.value) {
      document.getElementById('msgReceiverId').value = msgReceiverSelect.value;
    }
  });
}

const sendMessageForm = document.getElementById('sendMessageForm');
if (sendMessageForm) {
  sendMessageForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.getElementById('sendMessageStatus');
    const btn = document.getElementById('sendMessageBtn');
    const receiverId = Number(document.getElementById('msgReceiverId').value);
    const subject = document.getElementById('msgSubject').value.trim();
    const message = document.getElementById('msgBody').value.trim();

    if (!receiverId || !subject || !message) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please enter a Group ID, subject, and message.';
      statusEl.hidden = false;
      return;
    }

    btn.disabled = true;
    const res = await apiRequest('/api/messages', {
      method: 'POST',
      auth: true,
      body: { receiver_id: receiverId, subject, message }
    });
    btn.disabled = false;

    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not send message.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = 'Message sent!';
    statusEl.hidden = false;
    sendMessageForm.reset();
    loadMessages();
  });
}

const orgProfileForm = document.getElementById('orgProfileForm');
if (orgProfileForm) {
  orgProfileForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.getElementById('orgProfileStatus');
    const btn = document.getElementById('saveOrgProfileBtn');
    btn.disabled = true;
    const res = await apiRequest('/api/organisation/profile', {
      method: 'PUT',
      auth: true,
      body: {
        organisation_name: document.getElementById('profOrgName').value.trim(),
        organisation_type: document.getElementById('profOrgType').value.trim(),
        phone: document.getElementById('profPhone').value.trim(),
        city: document.getElementById('profCity').value.trim(),
        address: document.getElementById('profAddress').value.trim(),
        description: document.getElementById('profDescription').value.trim()
      }
    });
    btn.disabled = false;

    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not save group details.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = 'Group profile saved!';
    statusEl.hidden = false;
    const refreshed = await fetchAuthenticatedDetails(getStoredToken());
    if (refreshed.ok) {
      renderAuthUI(refreshed.session);
      initDashboardPage(refreshed.session);
    }
  });
}

const detectOrgLocationBtn = document.getElementById('detectOrgLocationBtn');
if (detectOrgLocationBtn) {
  detectOrgLocationBtn.addEventListener('click', () => {
    const statusEl = document.getElementById('orgLocationStatus');
    if (!navigator.geolocation) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Your browser does not support automatic location.';
      statusEl.hidden = false;
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('locLatitude').value = pos.coords.latitude.toFixed(6);
        document.getElementById('locLongitude').value = pos.coords.longitude.toFixed(6);
      },
      () => {
        statusEl.className = 'form-status form-status--error';
        statusEl.textContent = 'Could not get your location. You can type coordinates manually.';
        statusEl.hidden = false;
      }
    );
  });
}

const orgLocationForm = document.getElementById('orgLocationForm');
if (orgLocationForm) {
  orgLocationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const statusEl = document.getElementById('orgLocationStatus');
    const btn = document.getElementById('saveOrgLocationBtn');
    const latitude = Number(document.getElementById('locLatitude').value);
    const longitude = Number(document.getElementById('locLongitude').value);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = 'Please enter valid Latitude and Longitude numbers.';
      statusEl.hidden = false;
      return;
    }

    btn.disabled = true;
    const res = await apiRequest('/api/organisation/location', {
      method: 'PUT',
      auth: true,
      body: { latitude, longitude }
    });
    btn.disabled = false;

    if (!res.ok) {
      statusEl.className = 'form-status form-status--error';
      statusEl.textContent = (res.data && res.data.error) || 'Could not save location.';
      statusEl.hidden = false;
      return;
    }

    statusEl.className = 'form-status form-status--success';
    statusEl.textContent = 'Map coordinates saved!';
    statusEl.hidden = false;
    loadProfileAndLocations();
  });
}

// =========================================================
// CONTACT PAGE: FRONTEND CONTACT FORM VALIDATION
// =========================================================
const contactForm = document.getElementById('contactForm');
const contactFormStatus = document.getElementById('contactFormStatus');

if (contactForm && contactFormStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !email || !message) {
      contactFormStatus.className = 'form-status form-status--error';
      contactFormStatus.textContent = 'Please write your name, email, and message.';
      contactFormStatus.hidden = false;
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactFormStatus.className = 'form-status form-status--error';
      contactFormStatus.textContent = 'Please enter a valid email address.';
      contactFormStatus.hidden = false;
      return;
    }

    contactFormStatus.className = 'form-status form-status--success';
    contactFormStatus.textContent = 'Thank you for your message! This is a preview contact form for now.';
    contactFormStatus.hidden = false;
    contactForm.reset();
  });
}

// Initialize session on every page load
initializeSession();
