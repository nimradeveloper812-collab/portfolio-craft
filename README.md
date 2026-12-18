# portfolio-craft

Devfolio is a no-code portfolio builder with 25 customizable templates, live previews, automatic bio generation and standalone HTML export — with no sign-up, login or database required.

## Getting started

Start in the template gallery. Filter by Developer, Creative, Data & AI, Business or Minimal. Use the heart to save favorites in this browser. Click a preview to compare desktop and phone layouts, then select **Use template** to enter your details directly. Applying a new template to an existing draft keeps its content and resets the color theme and font to the design defaults. Returning visitors can choose **Continue editing**. The editor is also available at `/?edit`. Automatically generated bios update when skills change until you edit the bio yourself.

Use Node.js 20+ (tested on Node.js 24). Run `npm start` from this folder and visit http://127.0.0.1:3000. The static server serves `public/index.html`, fonts and sample images locally.

If you open the sample editor directly, select **Start with my details** to replace the example with your own portfolio. Enter your career path and degree, select skills, add projects and education, then enter your links. **Generate bio** writes a short introduction from those fields using a local template. **Design** lets you switch between 25 layouts without re-entering content. Profile supports custom cover images in Forma, Petal, Contact Sheet, Horizon, Flux, Poster, Pocket and Vista. **Download** saves a standalone HTML file (`portfolio.html`) with embedded images, CV PDF and fonts.

## Browser storage

All portfolio drafts, uploaded photos and attached CV PDFs are saved locally inside this browser using IndexedDB (`devfolio-drafts`), and favorite templates are stored in `localStorage`. There are no user accounts, servers or external databases. Clearing site data removes your saved draft, or you can remove it anytime from **Settings → Clear saved draft**. Download your HTML file before switching browsers or devices.

## Professional sections

Career includes employment history and multiple qualifications. Services includes offers and testimonials. Highlights includes certifications, awards, publications and languages. In Links you can add social accounts, a phone number and a CV URL or attach a PDF up to 4 MB. A PDF is embedded directly in the downloaded HTML file.

## Testing

With Chrome installed, run `npm ci` followed by `npm test`. Tests launch the local static server on port 3199 and write `landing.png`, `gallery.png`, `welcome.png`, `desktop.png`, `editor.png` and `phone.png`. You can also run `node test-hosted.mjs` to test static asset routing against `public/`.

## Hosting

Deploy the repository root with the included `vercel.json`, or host the `public/` folder on any static web host. No environment variables, backend functions or database setup are required.

See `prompts.md` for the generated sample assets and `public/font-license.txt` for DM Sans licensing.

## Portfolio tools

- Media adds a gallery and expandable blog posts. A post needs a title and body to appear. Draft posts stay in browser storage.
- Links accepts a public HTTPS scheduling URL. Your calendar provider handles bookings. Print / Save PDF in Links or Settings opens the browser print dialog for a résumé based on your current details.
- Settings switches portfolio headings between English, Urdu, Arabic and German. Enter your own translated content. The editor stays in English.
- To use a custom domain, set your final HTTPS URL in Settings for canonical and sharing metadata. Rename the downloaded file to index.html, upload it to your static host, then connect your domain through the host.
- Optional page counting requires a GoatCounter site code. The exported page sends a path-only pixel on HTTPS after visitor approval for the session. The provider receives the IP address. Tracking stays off by default, in local files, and with Do Not Track or Global Privacy Control. The owner views counts on GoatCounter. No external scripts are loaded.
