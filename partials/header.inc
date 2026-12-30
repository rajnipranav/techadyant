<!-- ============== SITE NAV ============== -->
<nav class="site-nav" aria-label="Primary">
  <div class="site-nav-inner">
    <a class="nav-brand" href="/" aria-label="TechAdyant home">
      <img src="/assets/brand/logo-03.png" alt="TechAdyant">
    </a>
    <ul class="nav-links">
    <li><a class="top" href="/">Home</a></li>
    <li class="has-sub" data-section="acit">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="nav-acit">ACIT <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="nav-acit">
        <li><a href="/centre-of-excellence/"><strong>Overview</strong><span>What the centre is and where it stands</span></a></li>
        <li><a href="/courses"><strong>Courses</strong><span>26 courses across four labs</span></a></li>
        <li><a href="/careers/"><strong>Careers hub</strong><span>Opportunities and role guides for students</span></a></li>
        <li><a href="/centre-of-excellence/updates/"><strong>Updates</strong><span>Dated news from the centre</span></a></li>
        <!-- later, when the pages exist: Admissions &amp; FAQ, Facilities -->
      </ul>
    </li>
    <li class="has-sub" data-section="labs">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="nav-labs">Labs <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="nav-labs">
        <li><a href="https://labs.techadyant.com"><strong>Techadyant Research Labs <span aria-hidden="true">&#8599;</span><span class="vh"> (external site)</span></strong><span>Reports and Signals, on our research site</span></a></li>
      </ul>
    </li>
    <li class="has-sub" data-section="about">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="nav-about">About <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="nav-about">
        <li><a href="/leadership"><strong>Leadership</strong><span>Founding directors</span></a></li>
        <li><a href="/partnerships"><strong>Partnerships</strong><span>For industry, colleges and MSMEs</span></a></li>
        <li><a href="/compliance"><strong>Compliance</strong><span>Registrations and policies</span></a></li>
        <li><a href="/contact"><strong>Contact</strong><span>Enquiries and registered office</span></a></li>
      </ul>
    </li>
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
    <li><a class="top" href="/">Home</a></li>
    <li class="has-sub" data-section="acit">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="drawer-acit">ACIT <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="drawer-acit">
        <li><a href="/centre-of-excellence/"><strong>Overview</strong><span>What the centre is and where it stands</span></a></li>
        <li><a href="/courses"><strong>Courses</strong><span>26 courses across four labs</span></a></li>
        <li><a href="/careers/"><strong>Careers hub</strong><span>Opportunities and role guides for students</span></a></li>
        <li><a href="/centre-of-excellence/updates/"><strong>Updates</strong><span>Dated news from the centre</span></a></li>
        <!-- later, when the pages exist: Admissions &amp; FAQ, Facilities -->
      </ul>
    </li>
    <li class="has-sub" data-section="labs">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="drawer-labs">Labs <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="drawer-labs">
        <li><a href="https://labs.techadyant.com"><strong>Techadyant Research Labs <span aria-hidden="true">&#8599;</span><span class="vh"> (external site)</span></strong><span>Reports and Signals, on our research site</span></a></li>
      </ul>
    </li>
    <li class="has-sub" data-section="about">
      <button type="button" class="top sub-top" aria-expanded="false" aria-controls="drawer-about">About <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
      <ul class="sub" id="drawer-about">
        <li><a href="/leadership"><strong>Leadership</strong><span>Founding directors</span></a></li>
        <li><a href="/partnerships"><strong>Partnerships</strong><span>For industry, colleges and MSMEs</span></a></li>
        <li><a href="/compliance"><strong>Compliance</strong><span>Registrations and policies</span></a></li>
        <li><a href="/contact"><strong>Contact</strong><span>Enquiries and registered office</span></a></li>
      </ul>
    </li>
  </ul>
  <a class="drawer-cta" href="/centre-of-excellence/#register">Register interest &rarr;</a>
</aside>
