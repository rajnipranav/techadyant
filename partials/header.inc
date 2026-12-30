<!-- ============== SITE NAV ============== -->
<nav class="site-nav" aria-label="Primary">
  <div class="site-nav-inner">
    <a class="nav-brand" href="/" aria-label="TechAdyant home">
      <img src="/assets/brand/logo-03.png" alt="TechAdyant">
    </a>
    <ul class="nav-links">
    <li><a href="/">Home</a></li>
    <li class="has-sub"><a class="sub-top" href="/centre-of-excellence/">Centre of Excellence</a>
      <ul class="sub">
        <li><a href="/centre-of-excellence/">Overview</a></li>
        <li><a href="/courses">Courses</a></li>
        <li><a href="/careers/">Careers</a></li>
        <li><a href="/centre-of-excellence/updates/">Updates</a></li>
      </ul>
    </li>
    <li><a href="/partnerships">Partnerships</a></li>
    <li class="has-sub"><a class="sub-top" href="/leadership">About</a>
      <ul class="sub">
        <li><a href="/leadership">Leadership</a></li>
        <li><a href="/compliance">Compliance</a></li>
      </ul>
    </li>
    <li><a href="https://labs.techadyant.com">Research Labs</a></li>
    <li><a href="/contact">Contact</a></li>
    </ul>
    <a class="nav-cta" href="/centre-of-excellence/#register">Register interest &rarr;</a>
    <button class="nav-toggle" type="button" aria-label="Open menu" aria-controls="navDrawer" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
    </button>
  </div>
</nav>
<!-- Drawer + scrim are SIBLINGS of the nav (not children) so they escape
     the .site-nav backdrop-filter stacking context. This is what fixes the
     transparent-drawer bug on mobile Safari. -->
<div class="nav-drawer-scrim" id="navDrawerScrim" aria-hidden="true"></div>
<aside class="nav-drawer" id="navDrawer" role="dialog" aria-modal="true" aria-label="Site menu">
  <ul>
    <li><a href="/">Home</a></li>
    <li class="has-sub"><a class="sub-top" href="/centre-of-excellence/">Centre of Excellence</a>
      <ul class="sub">
        <li><a href="/centre-of-excellence/">Overview</a></li>
        <li><a href="/courses">Courses</a></li>
        <li><a href="/careers/">Careers</a></li>
        <li><a href="/centre-of-excellence/updates/">Updates</a></li>
      </ul>
    </li>
    <li><a href="/partnerships">Partnerships</a></li>
    <li class="has-sub"><a class="sub-top" href="/leadership">About</a>
      <ul class="sub">
        <li><a href="/leadership">Leadership</a></li>
        <li><a href="/compliance">Compliance</a></li>
      </ul>
    </li>
    <li><a href="https://labs.techadyant.com">Research Labs</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
  <a class="drawer-cta" href="/centre-of-excellence/#register">Register interest &rarr;</a>
</aside>
