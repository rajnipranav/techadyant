/* Shared script for techadyant.com */
/* Google Analytics 4 events. No names, emails or message text are sent. */
function track(name, params){ if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); }
document.addEventListener('click', function(e){
  var el = e.target.closest('a, button');
  if (!el) return;
  var href = el.getAttribute('href') || '';
  if (el.getAttribute('data-desk') === 'acit' || href === '#enquire-acit' || /#register$/.test(href)) track('register_interest_click', { page_path: location.pathname });
  if (/(^https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/)|^whatsapp:/.test(href)) track('whatsapp_click', { page_path: location.pathname });
}, true);

/* Current page in the menu (the header markup is identical on every page). */
(function(){
  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  document.querySelectorAll('.nav-links a, .nav-drawer li a').forEach(function(a){
    var href = a.getAttribute('href');
    // the careers hub has pages below it; the centre overview must not light up for Updates
    if (href === path || (href === '/careers/' && path.indexOf(href) === 0)) { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
  });
  var section = /^\/(centre-of-excellence|courses|careers)(\/|$)/.test(path) ? 'acit' : /^\/(leadership|partnerships|compliance|contact|privacy)$/.test(path) ? 'about' : '';
  if (section) document.querySelectorAll('[data-section="' + section + '"] > .sub-top').forEach(function(t){ t.classList.add('is-active'); });
  var year = document.getElementById('foot-year');
  if (year) year.textContent = new Date().getFullYear();
})();

/* Menu panels: open on hover or click, work from the keyboard. */
(function(){
  function set(li, open){
    li.classList.toggle('is-open', open);
    li.querySelector('.sub-top').setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) li.removeAttribute('data-hover');
  }

  var bar = [].slice.call(document.querySelectorAll('.nav-links .has-sub'));
  var tops = [].slice.call(document.querySelectorAll('.nav-links .top'));
  function closeAll(except){ bar.forEach(function(li){ if (li !== except) set(li, false); }); }
  bar.forEach(function(li){
    var button = li.querySelector('.sub-top');
    var items = [].slice.call(li.querySelectorAll('.sub a'));
    var timer;
    li.addEventListener('pointerenter', function(e){
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      if (li.classList.contains('is-open')) return;
      closeAll(li); set(li, true); li.setAttribute('data-hover', '');
    });
    li.addEventListener('pointerleave', function(e){
      if (e.pointerType === 'mouse') timer = setTimeout(function(){ set(li, false); }, 150);
    });
    button.addEventListener('click', function(){
      // a click on a panel that hovering opened keeps it open
      var open = li.hasAttribute('data-hover') || !li.classList.contains('is-open');
      closeAll(li); set(li, open); li.removeAttribute('data-hover');
    });
    li.addEventListener('focusout', function(e){ if (e.relatedTarget && !li.contains(e.relatedTarget)) set(li, false); });
    li.addEventListener('keydown', function(e){
      var at = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { set(li, false); button.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); set(li, true); items[(at + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); set(li, true); items[at <= 0 ? items.length - 1 : at - 1].focus(); }
    });
  });
  // left and right move along the bar
  tops.forEach(function(top, i){
    top.addEventListener('keydown', function(e){
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); closeAll();
      tops[(i + (e.key === 'ArrowRight' ? 1 : tops.length - 1)) % tops.length].focus();
    });
  });
  document.addEventListener('click', function(e){ if (!e.target.closest('.nav-links')) closeAll(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeAll(); });

  // Phone drawer: the sections are accordions; the one you are in starts open.
  document.querySelectorAll('.nav-drawer .has-sub').forEach(function(li){
    var button = li.querySelector('.sub-top');
    if (button.classList.contains('is-active')) set(li, true);
    button.addEventListener('click', function(){ set(li, !li.classList.contains('is-open')); });
  });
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
    if (turnstileRequested || window.turnstile) return;
    if (document.querySelector('script[src*="turnstile/v0/api.js"]')) return;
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

/* Register-interest form on the centre pages */
(function(){
  var form = document.getElementById('interestForm');
  if (!form) return;
  var status = form.querySelector('.if-status');
  var button = form.querySelector('button[type="submit"]');
  var token = '';
  window.onInterestToken = function(t){ token = t; };
  window.onInterestExpire = function(){ token = ''; };

  // Load the security check only when someone gets near the form.
  var requested = false;
  function load(){
    if (requested) return;
    requested = true;
    if (window.turnstile || document.querySelector('script[src*="turnstile/v0/api.js"]')) return;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    document.head.appendChild(s);
  }
  form.addEventListener('focusin', load);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(entries, obs){
      if (entries[0].isIntersecting) { load(); obs.disconnect(); }
    }, { rootMargin: '300px' }).observe(form);
  } else { load(); }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    status.textContent = '';
    var f = form.elements;
    var data = { type: 'interest', desk: 'acit', consent: f.consent.checked, turnstileToken: token };
    ['name', 'mobile', 'email', 'district', 'programme', 'education', 'role', 'website'].forEach(function(k){ data[k] = f[k].value.trim(); });
    var missing = ['name', 'mobile', 'district', 'programme', 'education', 'role'].filter(function(k){ return !data[k]; });
    if (missing.length) { status.textContent = 'Please fill in every field marked *.'; f[missing[0]].focus(); return; }
    if (!data.consent) { status.textContent = 'Please tick the consent box so we can contact you.'; f.consent.focus(); return; }
    button.disabled = true;
    fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok && j.ok, error: j.error }; }); })
      .then(function(res){
        if (!res.ok) throw new Error(res.error || '');
        track('enquiry_submit', { desk: 'acit', form: 'register_interest' });
        form.hidden = true;
        var thanks = document.getElementById('interestThanks');
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function(err){
        status.textContent = err.message || 'We could not send this just now. Please try again, or email info@techadyant.com.';
        button.disabled = false;
        token = '';
        if (window.turnstile) { try { window.turnstile.reset(); } catch (x) {} }
      });
  });
})();
