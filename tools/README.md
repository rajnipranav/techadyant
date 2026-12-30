# Shared header, footer and styles

The header, footer (with the enquiry form) and Organization structured data
live once in `partials/`. After editing them, or `assets/site.css` or
`assets/site.js`, run from the repository root:

    python tools/build.py

Pages in subfolders are included. Then commit the changed pages too. `python tools/build.py --check` lists pages
that are out of date without changing them. Do not edit the text between
`<!-- site:... -->` markers in a page; it is overwritten.

A new page needs the three marker pairs (`header`, `footer`, `schema`), a link
to `/assets/site.css`, its own title, description and sharing tags, and an
entry in `sitemap.xml`.
