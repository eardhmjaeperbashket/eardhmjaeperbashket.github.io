# Territorial Hub — Architecture and editorial specification

**Project:** E Ardhmja e Përbashkët – Nismë Qytetare e Pavarur  
**Status:** Design baseline; no public territorial pages are created by this document.  
**Primary language:** Albanian (`sq`)  
**Secondary language:** English (`en`)  
**Hosting:** GitHub Pages (static HTML)  
**Interactive services:** Existing Cloudflare Worker and D1 community-report workflow

## 1. Purpose and identity

The website is to grow into a civic and territorial hub for the Patos area and the seven initially selected localities:

1. Patos
2. Belinë
3. Zharrëz
4. Sheqishte
5. Marinëz
6. Kallm
7. Jagodinë

The hub remains part of **E Ardhmja e Përbashkët**, an independent, informal civic initiative. It is not a newspaper, political party, public authority, inspectorate, regulator, municipality service, or official monitoring body.

The territorial hub should make useful local information easier to find and help residents, associations, professionals, farmers, businesses, and other local actors share knowledge and participate. Participation in the hub does not imply political affiliation or agreement with every position of the initiative.

Environmental issues and the effects of oil operations are important subjects, but must not define the entire hub. Coverage may include:
- environment, land and water;
- roads, infrastructure and public services;
- agriculture, local economy, businesses and employment;
- community initiatives and associations;
- culture, history, heritage and local events;
- public information, institutional transparency and documents;
- citizen observations and reports, subject to moderation.

## 2. Language and URL policy

Albanian is the default language. English is the only second language in the initial release. Italian and other languages are out of scope for this phase.

Use separate, stable URLs for each language. Proposed routes:

| Resource | Albanian (SQ) | English (EN) |
|---|---|---|
| Territorial hub | `/territori/` | `/en/territories/` |
| Patos | `/territori/patos/` | `/en/territories/patos/` |
| Belinë | `/territori/beline/` | `/en/territories/beline/` |
| Zharrëz | `/territori/zharrez/` | `/en/territories/zharrez/` |
| Sheqishte | `/territori/sheqishte/` | `/en/territories/sheqishte/` |
| Marinëz | `/territori/marineze/` | `/en/territories/marineze/` |
| Kallm | `/territori/kallm/` | `/en/territories/kallm/` |
| Jagodinë | `/territori/jagodine/` | `/en/territories/jagodine/` |

Slugs are ASCII, stable and readable. Display names retain Albanian diacritics. Before implementation, check every proposed route against the live site, repository tree, redirects and Search Console data. If a route is already in use or indexed, preserve it or provide a deliberate redirect plan; do not silently rename it.

The existing legacy pages (for example `/observatori.html`, `/manifesti.html`, `/komuniteti.html` and their English counterparts) remain unchanged in this documentation phase.

### Language alternates

Every published SQ page must link to its actual EN equivalent using reciprocal `hreflang` annotations, and vice versa. Use valid language tags `sq` and `en`. Each page must have a self-referencing canonical URL. Do not canonicalize the English page to the Albanian page, or the reverse. Add `x-default` only when a genuine language-selection/default destination is defined. The visible language switcher must point to the matching page, not merely to the other homepage.

Do not publish an alternate-language link to a page that does not exist yet. A page without a real translation should be marked as not yet available in the language switcher rather than linked to a placeholder or an empty page.

## 3. Information architecture

The main navigation will eventually include a **Territori / Territories** entry linking to the hub index. The hub index links to the seven locality pages. The initiative's identity, independence, manifesto, transparency and community participation remain clearly visible and are not replaced by the territorial navigation.

Each locality page may contain the following modules when there is enough verified material:

1. **Local profile:** name, administrative/geographic context and concise description.
2. **Territory and environment:** landscape, water, land use and environmental information.
3. **Community:** associations, initiatives, public participation and useful local contacts where publication is appropriate.
4. **Local economy:** agriculture, businesses, employment and economic activity.
5. **Infrastructure and services:** roads, water, waste, public services and facilities.
6. **Public-interest observatory:** documented issues, public questions, requests and institutional responses.
7. **Agenda:** dated events and community activities.
8. **Archive and resources:** public documents, maps, photographs and historical material with provenance.
9. **Contribute:** a link to the existing community reporting workflow and clear moderation/privacy information.

A module must be omitted or clearly marked as not yet documented when there is no meaningful material. Do not create thin subpages solely to target search keywords. Future topic pages (for example, environment, agriculture, history or infrastructure) should be created only when there is enough original, useful content to justify a separate page.

## 4. Editorial and evidence standard

The site must not publish invented population figures, coordinates, administrative claims, historical details, business listings, service information, environmental measurements or allegations.

For each substantive item, record as many of the following as are available:

- title and concise summary;
- locality and topic;
- original source and direct URL;
- source type (official document, public dataset, field observation, interview, resident testimony, media report, etc.);
- publication date and, where different, event/observation date;
- date last checked or updated;
- editorial status;
- author/editor or responsible team, where known;
- correction/update history.

Use clear evidence labels consistently. Suggested labels:

- **Documented:** supported by an identified document or primary source.
- **Cross-checked:** checked against more than one independent source.
- **Testimony / resident report:** a person's account, not independently established as fact.
- **Under review:** received and awaiting verification.
- **Updated:** previously published material that has been revised; show the update date.

A concern, allegation, photograph or personal account must not be presented as proof of cause, responsibility, health impact or legal breach unless the evidence supports that conclusion. Distinguish observed facts from interpretation and unanswered questions. Link to primary sources whenever possible and quote only what is necessary.

For environmental or safety subjects, identify the measurement method, unit, sampling location, date, responsible laboratory/authority and source document when those details exist. Do not describe a citizen report as a scientific measurement.

## 5. Citizen contributions and privacy

The existing community reporting service remains the submission channel. Submissions are reviewed by volunteers and are not published automatically. The territorial hub must not expose private moderation data, personal identifiers or precise GPS coordinates.

Public pages may show only approved material. Do not publish a person's name, contact details, home address, vehicle registration, identity document, health information or precise private location without a clear lawful basis and appropriate consent. Public map features, if introduced later, require a separate privacy and safety review; exact coordinates should not be exposed by default.

The initiative must state clearly that the reporting form is not an emergency service and does not replace public authorities, professional inspections or scientific testing.

## 6. SEO and discoverability requirements

Every public page must be useful to a human reader first. Search visibility is a result of clear information architecture, original evidence, good technical implementation and maintenance; no ranking or AI citation can be guaranteed.

### Required page metadata

- Unique, descriptive `<title>` in the page language.
- Unique meta description that accurately summarizes that page.
- One clear primary `<h1>`, followed by a logical heading hierarchy.
- Correct `<html lang="sq">` or `<html lang="en">`.
- Self-referencing canonical URL.
- Reciprocal `hreflang` annotations for published translations.
- Open Graph title, description, URL and image where a suitable image exists.
- Descriptive image filenames and useful alt text; decorative images use empty alt text.
- Crawlable HTML links between the hub, locality pages and relevant topic/document pages.
- Breadcrumb navigation where it helps users understand location in the site.

Use natural local wording in Albanian and English. Include place names and topic terms where relevant, but avoid keyword stuffing, repetitive boilerplate and artificial location pages.

### Structured data

Use JSON-LD only when it accurately describes visible page content. Candidate types:
- `Organization` for the civic initiative, with only verified identity and contact properties;
- `WebSite` for the site;
- `WebPage` and `BreadcrumbList` for pages and navigation;
- `Article` for actual dated editorial articles with a real author/editor and dates;
- `Place` or a more specific geographic type only when the locality's identity and relevant properties are verified.

Do not invent ratings, addresses, coordinates, authors, publication dates, opening hours, official status or organizational relationships. Structured data must agree with the visible page and must not be used to imply that the initiative is an official authority.

### Crawling and AI search

Maintain a valid root `robots.txt` and an XML sitemap containing only canonical, indexable, live URLs. The sitemap must be updated when pages are added, changed materially or removed. Do not include drafts, admin pages, duplicate URLs, redirects or error pages.

Review crawler access deliberately. `OAI-SearchBot` is used for ChatGPT Search discovery; `GPTBot` is a separate crawler associated with model training controls. Decide and document the policy for each independently rather than assuming that allowing one requires allowing the other. Review Bingbot and other relevant search crawlers as well. A special `ai.txt` file is not a substitute for accessible pages, reliable sources, clear authorship, crawlable links and accurate metadata.

## 7. Technical architecture

Keep the current lightweight architecture for the first release:

- **GitHub Pages:** static, directly crawlable HTML pages.
- **Existing shared stylesheet:** reuse the current visual system and extend it carefully.
- **Cloudflare Worker + D1:** retain for the existing community submission and moderation workflow.
- **No new frontend framework or CMS in this phase.** Avoid adding a build pipeline until a demonstrated need justifies its maintenance cost.

Static HTML is the source of truth for public editorial content. Do not require client-side JavaScript to render the main text, headings, internal links or metadata. Interactive enhancements may use JavaScript, but the core page must remain readable and indexable without it.

Keep private admin functions and moderation interfaces out of the public navigation and out of the sitemap. Protect them with server-side authorization; hiding a link is not access control.

## 8. Phased delivery plan

### Phase 0 — Baseline and route verification
- Confirm the current default branch and repository tree.
- Check existing and live URLs before selecting final routes.
- Review the current SQ/EN navigation and identify inconsistencies.
- Verify the deployed sitemap and robots behavior separately from repository file presence.
- Record current Search Console indexing state before changing public pages.

### Phase 1 — Architecture and editorial foundation
- Approve this architecture document.
- Define reusable page structure and editorial metadata conventions.
- Prepare source-checking and translation review procedures.
- Decide the minimum useful information required before a locality page can be published.

### Phase 2 — Territorial hub index
- Build the SQ and EN hub index pages.
- Add the navigation entry in both languages.
- Introduce the seven locality links only when their destination pages are ready.
- Add metadata, canonical and reciprocal language alternates.

### Phase 3 — Seven locality pages
- Research and prepare each locality page using reliable sources.
- Publish SQ and EN equivalents together when possible.
- Do not duplicate identical generic copy across all localities.
- Add topic subpages only when substantive content exists.

### Phase 4 — Technical SEO and quality assurance
- Generate and validate `robots.txt` and `sitemap.xml`.
- Check status codes, canonical URLs, hreflang reciprocity, internal links and structured data.
- Test mobile layout, keyboard navigation, contrast, page speed and image sizes.
- Validate representative pages with search-engine inspection tools.
- Monitor Search Console and Bing Webmaster Tools after deployment.

## 9. Release checklist

A locality page is ready only when:

- [ ] Its facts and administrative/geographic description have been checked.
- [ ] Important claims have traceable sources and dates.
- [ ] Testimony, observation and verified fact are clearly distinguished.
- [ ] The SQ and EN versions are editorially reviewed.
- [ ] The title, description, H1, language, canonical and hreflang are correct.
- [ ] Internal links work and the language switcher points to the matching translation.
- [ ] Images have permission/appropriate usage rights and meaningful alt text.
- [ ] No personal or sensitive information is disclosed unnecessarily.
- [ ] Structured data, if used, matches visible and verified content.
- [ ] The page is included in the sitemap only after it is live and indexable.

## 10. Repository workflow and scope of this document

All implementation changes must be made on a feature branch and proposed through a Pull Request targeting `main`. The repository owner reviews and merges the PR. Never push these changes directly to `main` or merge a PR on the owner's behalf.

This document establishes the design baseline only. It does not create the public hub, locality pages, navigation links, sitemap, robots file or any new data collection. Those changes will be proposed in separate, reviewable implementation PRs after the relevant checks and content preparation.
