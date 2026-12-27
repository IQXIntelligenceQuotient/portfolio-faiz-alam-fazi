# Interactive cybercrime guide

The article uses the existing blog slug, navigation, contact number, author page and SEO renderer. The interactive content and illustrations are versioned in source. There is no editable JavaScript in the CMS.

## Private review

Use Node 24 in Frontend. Install with `npm ci` on a fresh checkout. Run `npm run build:guide` followed by `npm run preview:guide`. The preview binds to 127.0.0.1 on port 4377. It reads the published article list and includes the local guide on /blogs and /blogs/types-of-cybercrimes-in-pakistan. The draft is noindex and omitted from the XML and AI discovery files. The preview build contains the draft and must stay local. Run `npm run build` for a clean deployment build.

## Content and CMS

Edit the structured text in src/components/CybercrimeGuide/data. The build derives reading time from the text at 220 words per minute. The canonical title and attribution live in guide.json. Keep the slug stable. Use the CMS for the excerpt, search metadata, publication date, primary category and secondary tag. The full body is selected by slug. The plain CMS body provides a short fallback. Verify all statutory, policy and case-law changes with the author.

The existing API can expose draft rows in unauthenticated responses. Use an isolated development database for private registration. From the full checkout, after configuring the backend database and verifying the author's existing account ID, run `node Backend/scripts/registerCybercrimeGuide.js <author-id>`. The transaction creates one draft, links the category and tag, and refuses to overwrite a matching slug. It does not send mail. No migration is needed.

## Release controls

Production requires both code approval in guide.json and a published CMS row with this slug and a real publication date. The one-time `npm run publish:guide` command in Backend registers the approved metadata snapshot from scripts/cybercrimePublication.json for existing author ID 1. It sets both publication dates, skips an already published matching article and refuses to modify a conflicting slug. It sends no mail. Keep the normal API build command as `npm run build`. Use the CMS for subsequent changes. The existing CMS publish action can send subscriber notifications.

Validate the publication date, modification date, page, list, category, social image, sitemap and indexing response. Rebuild the static site for future changes and unpublishing.

The preview and production verification scripts check the draft gate, content counts, source text, canonical, graph and internal anchors. Existing global analytics were absent, so this guide sends no tracking events. Search queries and checklist state remain in memory. The only WhatsApp text comes from fixed editorial topics.
