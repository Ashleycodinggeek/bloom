// ========================
//  BloomCare — Main JS
// ========================

// NAV SCROLL
const nav = document.getElementById('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      mobileMenu.classList.remove('open');
    }
  });
}

// MYTH CAROUSEL
const slides   = document.querySelectorAll('.myth-slide');
const dotsWrap = document.getElementById('mythDots');
const prevBtn  = document.getElementById('mythPrev');
const nextBtn  = document.getElementById('mythNext');
let current    = 0;

if (slides.length && dotsWrap) {
  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'myth-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i+1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(n) {
    slides[current].classList.remove('active');
    dotsWrap.children[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dotsWrap.children[current].classList.add('active');
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

  // Auto-advance
  setInterval(() => goTo(current + 1), 6000);
}

// AGE GATE (show once per session)
const ageGateOverlay = document.getElementById('ageGateOverlay');
const age18Btn  = document.getElementById('age18');
const age13Btn  = document.getElementById('age13');
const ageLessBtn = document.getElementById('ageLess');

if (ageGateOverlay) {
  const verified = sessionStorage.getItem('bloom_age_verified');
  if (!verified) {
    ageGateOverlay.style.display = 'flex';
  }
  if (age18Btn) age18Btn.addEventListener('click', () => {
    sessionStorage.setItem('bloom_age_verified', '18');
    ageGateOverlay.style.display = 'none';
  });
  if (age13Btn) age13Btn.addEventListener('click', () => {
    sessionStorage.setItem('bloom_age_verified', '13');
    sessionStorage.setItem('bloom_teen_mode', 'true');
    ageGateOverlay.style.display = 'none';
    showToast('Teen mode enabled — simplified content & trusted-adult prompts active', 'info');
  });
  if (ageLessBtn) ageLessBtn.addEventListener('click', () => {
    ageGateOverlay.style.display = 'none';
    showToast('Some content may not be suitable. Please explore with a trusted adult.', 'warn');
  });
}

// SIGN IN MOCK
const signInBtn  = document.getElementById('signInBtn');
const googleBtn  = document.getElementById('googleSignIn');

function mockSignIn() {
  const isSignedIn = sessionStorage.getItem('bloom_signed_in');
  if (isSignedIn) {
    showToast('You\'re already signed in ✓', 'success');
  } else {
    sessionStorage.setItem('bloom_signed_in', 'true');
    showToast('Signed in with Google ✓ Welcome to BloomCare!', 'success');
    if (signInBtn) {
      signInBtn.textContent = 'My Account';
      signInBtn.style.background = 'linear-gradient(135deg, #8aad96, #c2d9ca)';
    }
  }
}
if (signInBtn) signInBtn.addEventListener('click', (e) => { e.preventDefault(); mockSignIn(); });
if (googleBtn) googleBtn.addEventListener('click', mockSignIn);

// TOAST
function showToast(msg, type = 'info') {
  const existing = document.querySelector('.bloom-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'bloom-toast';
  const colors = { success: '#8aad96', info: '#c9a84c', warn: '#d4879a' };
  toast.style.cssText = `
    position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%) translateY(20px);
    background: rgba(45,21,53,0.95); border: 1px solid ${colors[type] || colors.info};
    color: #f0e6f6; font-family: 'DM Sans', sans-serif; font-size: 0.84rem;
    padding: 14px 24px; border-radius: 9999px; z-index: 9999;
    box-shadow: 0 8px 40px rgba(10,2,14,0.5);
    backdrop-filter: blur(10px);
    opacity: 0; transition: all 0.4s cubic-bezier(0.34,1.56,0.64,1);
    max-width: 90vw; text-align: center;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// SCROLL REVEAL
const revealEls = document.querySelectorAll('.feature-card, .article-card, .myth-slide');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = entry.target.style.transform?.includes('rotate')
        ? entry.target.style.transform
        : 'translateY(0)';
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

// EDUCATION FILTERS
const filterChips = document.querySelectorAll('.filter-chip');
const articleCards = document.querySelectorAll('.article-card[data-cat]');

filterChips.forEach(chip => {
  chip.addEventListener('click', () => {
    filterChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const cat = chip.dataset.filter;
    articleCards.forEach(card => {
      if (cat === 'all' || card.dataset.cat === cat) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
});
