/* Shared script for techadyant.com */
/* Google Analytics 4 events. No names, emails or message text are sent. */
function track(name, params){ if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
document.addEventListener('click', function(e){
  var el = e.target.closest('a, button');
  if (!el) return;
  var href = el.getAttribute('href') || '';
  if (el.getAttribute('data-desk') === 'acit' || href === '#enquire-acit') track('register_interest_click', { page_path: location.pathname });
  if (/(^https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/)|^whatsapp:/.test(href)) track('whatsapp_click', { page_path: location.pathname });
}, true);

/* Current page in the menu (the header markup is identical on every page). */
(function(){
  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  document.querySelectorAll('.nav-links a, .nav-drawer li a').forEach(function(a){
    if (a.getAttribute('href') === path) { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
  });
  var year = document.getElementById('foot-year');
  if (year) year.textContent = new Date().getFullYear();
})();

(function(){
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('navDrawer');
  var scrim  = document.getElementById('navDrawerScrim');
  if (!toggle || !drawer || !scrim) return;
  function setOpen(open){
    drawer.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-locked', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function(e){
    e.stopPropagation();
    setOpen(!drawer.classList.contains('is-open'));
  });
  scrim.addEventListener('click', function(){ setOpen(false); });
  drawer.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ setOpen(false); });
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
  });
  window.addEventListener('resize', function(){
    if (window.innerWidth >= 860) setOpen(false);
  });
})();

(function(){
  var nav     = document.querySelector('.site-nav');
  var logoImg = document.querySelector('.nav-brand img');
  var whiteSrc = '/assets/brand/logo-03.png';
  var darkSrc  = '/assets/brand/logo-3.png';
  function update() {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
      if (logoImg) logoImg.src = darkSrc;
    } else {
      nav.classList.remove('scrolled');
      if (logoImg) logoImg.src = whiteSrc;
    }
  }
  window.addEventListener('scroll', update, {passive:true});
  update();
})();

(function(){
  var modal = document.getElementById('enquiryModal');
  if (!modal) return;
  var form = document.getElementById('enquiryForm');
  var deskSelect = document.getElementById('enquiryDesk');
  var status = modal.querySelector('.enquiry-status');
  var submit = modal.querySelector('.enquiry-submit');
  var submitLabel = modal.querySelector('.enquiry-submit-label');
  var turnstileToken = '';

  window.onTurnstileOk = function(token){ turnstileToken = token; };
  window.onTurnstileExpire = function(){ turnstileToken = ''; };
  window.onTurnstileError = function(){ turnstileToken = ''; };

  // The security check is only needed with the form, so it loads on first open.
  var turnstileRequested = false;
  function loadTurnstile(){
    if (turnstileRequested) return;
    turnstileRequested = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.onerror = function(){ turnstileRequested = false; s.remove(); };
    document.head.appendChild(s);
  }

  function openModal(desk){
    loadTurnstile();
    if (desk && deskSelect) {
      var found = false;
      for (var i = 0; i < deskSelect.options.length; i++) {
        if (deskSelect.options[i].value === desk) { deskSelect.value = desk; found = true; break; }
      }
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-locked');
    setTimeout(function(){
      var focusable = modal.querySelector('input[name="name"]');
      if (focusable) focusable.focus();
    }, 60);
  }

  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-locked');
    resetStatus();
  }

  function resetStatus(){
    status.textContent = '';
    status.className = 'enquiry-status';
    submit.disabled = false;
    submitLabel.textContent = 'Send enquiry';
  }

  // Delegated trigger handling — any [data-open-form] or [data-close-form]
  document.addEventListener('click', function(e){
    var openTrigger = e.target.closest('[data-open-form]');
    if (openTrigger) {
      e.preventDefault();
      openModal(openTrigger.getAttribute('data-desk') || '');
      return;
    }
    var closeTrigger = e.target.closest('[data-close-form]');
    if (closeTrigger) {
      e.preventDefault();
      closeModal();
    }
  });

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  // Auto-open via URL hash: #enquire or #enquire-<desk>
  function checkHash(){
    var h = window.location.hash || '';
    if (h.indexOf('#enquire') === 0) {
      var desk = h.replace('#enquire', '').replace(/^-/, '') || '';
      openModal(desk);
    }
  }
  window.addEventListener('load', checkHash);
  window.addEventListener('hashchange', checkHash);

  // Submit handler
  form.addEventListener('submit', function(e){
    e.preventDefault();
    resetStatus();
    submit.disabled = true;
    submitLabel.textContent = 'Sending\u2026';

    var data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      organization: form.organization.value.trim(),
      desk: form.desk.value,
      message: form.message.value.trim(),
      website: form.website.value,
      turnstileToken: turnstileToken
    };

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function(r){
      var status_code = r.status;
      return r.text().then(function(t){
        var parsed;
        try { parsed = JSON.parse(t); } catch(e) { parsed = null; }
        return { ok: r.ok, status: status_code, json: parsed };
      });
    }).then(function(res){
      if (res.ok && res.json && res.json.ok) {
        status.className = 'enquiry-status is-ok';
        track('enquiry_submit', { desk: data.desk });
        var safeEmail = String(data.email).replace(/[<>]/g, '');
        status.innerHTML = '<strong>Thank you.</strong> Your enquiry has been sent. We&rsquo;ll reply to ' + safeEmail + ' within 3 business days.';
        form.reset();
        if (window.turnstile && typeof window.turnstile.reset === 'function') {
          try { window.turnstile.reset(); } catch (e) {}
        }
        turnstileToken = '';
        submitLabel.textContent = 'Sent';
      } else {
        var msg = (res.json && res.json.error) || ('Server error (' + res.status + '). Please try again or email us directly.');
        status.className = 'enquiry-status is-err';
        status.textContent = msg;
        submit.disabled = false;
        submitLabel.textContent = 'Send enquiry';
      }
    }).catch(function(err){
      status.className = 'enquiry-status is-err';
      status.textContent = 'Could not reach the server. Please check your connection and try again, or email us directly.';
      submit.disabled = false;
      submitLabel.textContent = 'Send enquiry';
    });
  });
})();
