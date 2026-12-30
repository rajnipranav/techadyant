/* Careers hub: lab-area listings and the weekly digest sign-up. */
(function(){
  function el(tag, text, cls){ var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  function link(url, text){
    var a = el('a', text);
    if (/^https:\/\//.test(url)) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function date(d){
    return d ? new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  }
  function card(title, meta, summary, linkUrl, linkText, foot){
    var c = el('div', '', 'c-card');
    c.appendChild(el('h3', title));
    if (meta) c.appendChild(el('p', meta, 'c-meta'));
    if (summary) c.appendChild(el('p', summary));
    var p = el('p'); p.appendChild(link(linkUrl, linkText)); c.appendChild(p);
    if (foot) c.appendChild(el('p', foot, 'c-foot'));
    return c;
  }
  var render = {
    updates: function(u){
      return card(u.title, date(u.source_date), u.summary, u.source_url, 'Source');
    },
    opportunities: function(o){
      var closes = o.closes_on ? (o.state === 'closing_soon' ? 'Closing soon: ' : 'Closes ') + date(o.closes_on) : 'No closing date given';
      return card(o.title, [o.type, o.organisation, o.location_detail || o.location_scope, o.cost].join(' · '),
        [o.summary, o.pay_note].filter(Boolean).join(' '), o.official_url, 'Official page', closes + ' · Checked ' + date(o.checked_at));
    },
    guides: function(g){
      var c = card(g.role_title, (g.skills || []).join(' · '), g.summary, g.source_url, 'Source',
        g.last_reviewed_on ? 'Last reviewed ' + date(g.last_reviewed_on) : '');
      if (g.typical_employers && g.typical_employers.length) c.appendChild(el('p', 'Typical employers: ' + g.typical_employers.join(', ')));
      if (g.pay_note) { var p = el('p', g.pay_note + ' (' + date(g.pay_source_date) + ') '); p.appendChild(link(g.pay_source_url, 'Pay source')); c.appendChild(p); }
      return c;
    }
  };

  var area = document.body.getAttribute('data-area');
  if (area) {
    fetch('/api/careers/area/' + area)
      .then(function(r){ return r.json(); })
      .then(function(data){
        if (!data.ok) throw new Error();
        Object.keys(render).forEach(function(kind){
          var box = document.getElementById(kind + 'List');
          if (!data[kind].length) return;
          box.closest('section').hidden = false;
          box.textContent = '';
          box.className = 'c-grid';
          data[kind].forEach(function(item){ box.appendChild(render[kind](item)); });
        });
      })
      .catch(function(){
        Object.keys(render).forEach(function(kind){
          var box = document.getElementById(kind + 'List');
          box.textContent = 'We could not load this just now. Please try again later.';
          box.closest('section').hidden = false;
        });
      });
  }

  var form = document.getElementById('digestForm');
  if (!form) return;
  var status = form.querySelector('.if-status');
  var button = form.querySelector('button[type="submit"]');
  var guardian = document.getElementById('guardianFields');
  var token = '';
  window.onDigestToken = function(t){ token = t; };
  window.onDigestExpire = function(){ token = ''; };
  form.elements.ageBand.addEventListener('change', function(){ guardian.hidden = this.value !== 'under18'; });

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
    new IntersectionObserver(function(entries, obs){ if (entries[0].isIntersecting) { load(); obs.disconnect(); } }, { rootMargin: '300px' }).observe(form);
  } else { load(); }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    status.textContent = '';
    var f = form.elements;
    var data = {
      name: f.name.value.trim(), email: f.email.value.trim(), ageBand: f.ageBand.value,
      guardianName: f.guardianName.value.trim(), guardianContact: f.guardianContact.value.trim(),
      areas: [].filter.call(form.querySelectorAll('[name="areas"]'), function(c){ return c.checked; }).map(function(c){ return c.value; }),
      consent: f.consent.checked, website: f.website.value, turnstileToken: token
    };
    if (!data.name || !data.email || !data.ageBand || !data.areas.length) { status.textContent = 'Please fill in every field marked * and pick at least one lab area.'; return; }
    if (data.ageBand === 'under18' && (!data.guardianName || !data.guardianContact)) { status.textContent = 'Under 18: please add a parent’s or guardian’s name and contact.'; return; }
    if (!data.consent) { status.textContent = 'Please tick the consent box.'; f.consent.focus(); return; }
    button.disabled = true;
    fetch('/api/careers/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok && j.ok, error: j.error }; }); })
      .then(function(res){
        if (!res.ok) throw new Error(res.error || '');
        if (typeof track === 'function') track('digest_signup', {});
        form.hidden = true;
        var thanks = document.getElementById('digestThanks');
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function(err){
        status.textContent = err.message || 'We could not sign you up just now. Please try again.';
        button.disabled = false;
        token = '';
        if (window.turnstile) { try { window.turnstile.reset(); } catch (x) {} }
      });
  });
})();
