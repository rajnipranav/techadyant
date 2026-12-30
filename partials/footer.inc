<!-- ============== SITE FOOTER ============== -->
<footer class="site-foot" role="contentinfo">
  <div class="foot-grid">
    <div class="foot-col">
      <div class="foot-brand">
        <img src="/assets/brand/logo-02-white.png" alt="TechAdyant">
      </div>
      <p class="foot-tag">Hands-on training in niche and emerging technologies, built around what industry needs.</p>
    </div>

    <div class="foot-col">
      <h4>Explore</h4>
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/centre-of-excellence/">Centre of Excellence</a></li>
        <li><a href="/courses">Courses</a></li>
        <li><a href="/careers/">Careers</a></li>
        <li><a href="/partnerships">Partnerships</a></li>
        <li><a href="/leadership">Leadership</a></li>
        <li><a href="/compliance">Compliance</a></li>
        <li><a href="/privacy">Privacy notice</a></li>
        <li><a href="/contact">Contact</a></li>
        <li><a href="https://labs.techadyant.com">Research Labs</a></li>
      </ul>
    </div>

    <div class="foot-col foot-addr">
      <h4>Registered office</h4>
      <ul>
        <li>TechAdyant Private Limited</li>
        <li>H. No. 550, Flat No. 1, Datta Galli</li>
        <li>Belgaum M. Vadgaon</li>
        <li>Belgaum &ndash; 590005, Karnataka</li>
        <li>India</li>
      </ul>
    </div>

    <div class="foot-col">
      <h4>Get in touch</h4>
      <ul>
        <li><span class="foot-label">General &amp; ACIT courses</span><a href="mailto:info@techadyant.com">info@techadyant.com</a></li>
        <li><span class="foot-label">Partnerships</span><a href="mailto:partnerships@techadyant.com">partnerships@techadyant.com</a></li>
        <li><span class="foot-label">Compliance &amp; legal</span><a href="mailto:compliance@techadyant.com">compliance@techadyant.com</a></li>
      </ul>
    </div>
  </div>

    <div class="foot-labs">
    <div style="display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;justify-content:space-between;">
      <h4 style="margin:0;font-size:0.95rem;letter-spacing:0.02em;">Latest from <a href="https://labs.techadyant.com" style="text-decoration:underline;">Techadyant Labs</a></h4>
      <a href="https://labs.techadyant.com/reports/" style="font-size:0.85rem;opacity:0.85;">All strategic research &rarr;</a>
    </div>
    <ul style="list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px 24px;">
      <li><a href="https://labs.techadyant.com/reports/india-ai-data-centre-networking-optics/">India AI Data Centre Networking and Optical Interconnects</a><time datetime="2026-12-25">25 December 2026</time></li>
      <li><a href="https://labs.techadyant.com/reports/who-actually-captures-the-india-us-minerals-alliance/">Who Actually Captures the India–US Minerals Alliance?</a><time datetime="2026-05-30">30 May 2026</time></li>
      <li><a href="https://labs.techadyant.com/reports/india-fab-ecosystem/">Who Really Benefits from India’s Fab Ecosystem?</a><time datetime="2026-05-20">20 May 2026</time></li>
    </ul>
  </div>

<div class="foot-bottom">
    <div>
      &copy; <span id="foot-year">2026</span> <strong>TechAdyant Private Limited</strong>.
      CIN: U62099KA2026PTC220459 &middot; Reg. office: Belgaum, Karnataka, India. All rights reserved. We never request government-issued identifiers from visitors.
    </div>
    <div class="legal">
      <a href="/compliance">Compliance</a>
      <a href="/privacy">Privacy</a>
      <a href="/contact">Contact</a>
    </div>
  </div>
</footer>

<!-- ============== ENQUIRY MODAL ============== -->
<div class="enquiry-modal" id="enquiryModal" role="dialog" aria-modal="true" aria-labelledby="enquiryModalTitle" aria-hidden="true">
  <div class="enquiry-modal-scrim" data-close-form></div>
  <div class="enquiry-modal-card" role="document">
    <button class="enquiry-modal-close" type="button" aria-label="Close enquiry form" data-close-form>&times;</button>
    <div class="enquiry-modal-head">
      <div class="kicker">Route my enquiry</div>
      <h2 id="enquiryModalTitle">Let&rsquo;s start a conversation.</h2>
      <p class="enquiry-lede">Tell us briefly what the enquiry is about and we&rsquo;ll route it to the right desk. Typical first reply within 3 business days.</p>
    </div>
    <form class="enquiry-form" id="enquiryForm" novalidate>
      <div class="enquiry-grid">
        <label class="enquiry-field">
          <span class="enquiry-label">Your name <span class="req">*</span></span>
          <input name="name" type="text" autocomplete="name" required maxlength="120" placeholder="Ananya Rao">
        </label>
        <label class="enquiry-field">
          <span class="enquiry-label">Email <span class="req">*</span></span>
          <input name="email" type="email" autocomplete="email" required maxlength="200" placeholder="ananya@example.com">
        </label>
      </div>
      <label class="enquiry-field">
        <span class="enquiry-label">College or organisation</span>
        <input name="organization" type="text" autocomplete="organization" maxlength="200" placeholder="College, ITI or company">
      </label>
      <label class="enquiry-field">
        <span class="enquiry-label">Which desk is this for? <span class="req">*</span></span>
        <select name="desk" id="enquiryDesk" required>
          <option value="acit">ACIT Centre &mdash; courses &amp; admissions</option>
          <option value="partnerships">Industry, college &amp; technology partnerships</option>
          <option value="general">General correspondence</option>
          <option value="compliance">Compliance &amp; legal</option>
        </select>
      </label>
      <label class="enquiry-field">
        <span class="enquiry-label">Message <span class="req">*</span> <span class="enquiry-hint">&mdash; a few sentences of context</span></span>
        <textarea name="message" rows="5" required minlength="20" maxlength="5000" placeholder="Your qualification and the lab or course you are interested in."></textarea>
      </label>
      <!-- Honeypot: humans never see this; bots fill it and get silently dropped -->
      <div class="enquiry-hp" aria-hidden="true">
        <label>Leave this blank: <input name="website" type="text" tabindex="-1" autocomplete="off"></label>
      </div>
      <!-- Cloudflare Turnstile (invisible challenge in most cases) -->
      <div class="cf-turnstile" data-sitekey="0x4AAAAAADDFb3ASVVaRNilo" data-theme="light" data-size="flexible" data-callback="onTurnstileOk" data-expired-callback="onTurnstileExpire" data-error-callback="onTurnstileError"></div>
      <div class="enquiry-footer">
        <p class="enquiry-privacy">Your details are used only to route and reply to this enquiry. See our <a href="/privacy">privacy notice</a>.</p>
        <button class="enquiry-submit" type="submit">
          <span class="enquiry-submit-label">Send enquiry</span>
          <span class="enquiry-submit-arrow" aria-hidden="true">&rarr;</span>
        </button>
      </div>
      <div class="enquiry-status" role="status" aria-live="polite"></div>
    </form>
  </div>
</div>
<script src="/assets/site.js" defer></script>
