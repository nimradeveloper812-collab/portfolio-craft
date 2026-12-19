# Devfolio · Portfolio Craft

[Open Devfolio](https://devfolio-craft.nimradev.site/) · [Compare free templates](https://devfolio-craft.nimradev.site/free-portfolio-templates.html) · [Student portfolio guide](https://devfolio-craft.nimradev.site/student-portfolio-guide.html)

Building a portfolio from a class project? Try the [project description worksheet and examples](https://devfolio-craft.nimradev.site/portfolio-project-examples.html). Write down the problem, your contribution and how you checked the result. Copy the finished description into **Projects**, preview the site on mobile, then download a single HTML file.

Devfolio is a no-code portfolio builder with 30 customizable templates, live previews, automatic bio generation and standalone HTML export — without a customer login. Billing uses SQLite locally and a private Turso database on Vercel.

## Plans and payments

Free includes Studio, Developer, Bento, Folio CV and Executive with credited HTML export. The other 25 templates show sample content until Pro is approved. Pro unlocks services, testimonials, highlights, all 30 designs, unbranded export, media, booking links, printable résumés, metadata and optional analytics. The monthly price is US$2 with a fixed local settlement of PKR 553. Expired drafts retain their content. Free exports omit paid sections.

Read the [payment setup and daily review guide](PAYMENTS.md). Customers submit transfer details on the site. The owner verifies the actual credit in Meezan Bank and approves in the private review dashboard. Checkout stays unavailable until the billing database and owner password are configured. Existing signed licenses remain valid until expiry. Keep the private .owner directory offline for legacy records.

## Getting started

Type your name in the homepage preview and try different designs before setup. You can also start in the template gallery. Filter by Developer, Creative, Data & AI, Business or Minimal. Use the heart to save favorites in this browser. Click a preview to compare desktop and phone layouts, then select **Use template** to enter your details directly. Applying a new template to an existing draft keeps its content and resets the color theme and font to the design defaults. Returning visitors can choose **Continue editing**. The editor is also available at `/?edit`. Automatically generated bios update when skills change until you edit the bio yourself.

Use Node.js 20+ (tested on Node.js 24). Run `npm start` from this folder and visit http://127.0.0.1:3000. The static server serves `public/index.html`, fonts and sample images locally.

If you open the sample editor directly, select **Start with my details** to replace the example with your own portfolio. Enter your career path and degree, select skills, add projects and education, then enter your links. **Generate bio** writes a short introduction from those fields using a local template. **Design** lets you switch between 25 layouts without re-entering content. Profile supports custom cover images in Forma, Petal, Contact Sheet, Horizon, Flux, Poster, Pocket and Vista. **Download** saves a standalone HTML file (`portfolio.html`) with embedded images, CV PDF and fonts.

## Browser storage

All portfolio drafts, uploaded photos and attached CV PDFs are saved locally inside this browser using IndexedDB (`devfolio-drafts`), and favorite templates are stored in `localStorage`. No account is required. Pro verification sends the browser code and signed key to the server. Portfolio content stays in the browser. Clearing site data removes your saved draft, or you can remove it anytime from **Settings → Clear saved draft**. Download your HTML file before switching browsers or devices.

### Editable backups

Use Settings → Save backup to download a private JSON copy including photos, attached CV and unpublished posts. Use Restore backup from Settings or the homepage footer to open it on another browser. Restoring replaces the current draft after confirmation. It does not transfer Pro, favorites or payment details. Use Download to share the public HTML website instead.

The editor supports moving projects and other list entries up or down. Undo and redo are available in the editor, including on mobile. Outside form fields use Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z.

## Professional sections

Career includes employment history and multiple qualifications. Services includes offers and testimonials. Highlights includes certifications, awards, publications and languages. In Links you can add social accounts, a phone number and a CV URL or attach a PDF up to 4 MB. A PDF is embedded directly in the downloaded HTML file.

## Testing

With Chrome installed, run `npm ci` followed by `npm test`. Tests launch the local static server on port 3199 and write `landing.png`, `gallery.png`, `welcome.png`, `desktop.png`, `editor.png` and `phone.png`. You can also run `node test-hosted.mjs` for a local integration test with the API. The full owner tests require the local signing key to issue short-lived test credentials. Run `npm run test:billing` for isolated approval tests using a temporary SQLite database.

## Hosting

Deploy the repository root with the included `vercel.json`. Pro requires the Node functions at `/api/orders` and `/api/pro` and the included verification key. Use `npm start` locally. For persistent local billing set BILLING_SQLITE_FILE to a private .db path outside public/ and set BILLING_ADMIN_PASSWORD to at least 20 random characters. Vercel ignores local file paths. Configure the hosted database using PAYMENTS.md.

See `prompts.md` for the generated sample assets and `public/font-license.txt` for DM Sans licensing.

## Portfolio tools

- Media adds a gallery and expandable blog posts. A post needs a title and body to appear. Draft posts stay in browser storage.
- Links accepts a public HTTPS scheduling URL. Your calendar provider handles bookings. Print / Save PDF in Links or Settings opens the browser print dialog for a résumé based on your current details.
- Settings switches portfolio headings between English, Urdu, Arabic and German. Enter your own translated content. The editor stays in English.
- To use a custom domain, set your final HTTPS URL in Settings for canonical and sharing metadata. Rename the downloaded file to index.html, upload it to your static host, then connect your domain through the host.
- Optional page counting requires a GoatCounter site code. The exported page sends a path-only pixel on HTTPS after visitor approval for the session. The provider receives the IP address. Tracking stays off by default, in local files, and with Do Not Track or Global Privacy Control. The owner views counts on GoatCounter. No external scripts are loaded.
