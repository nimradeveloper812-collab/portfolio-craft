# portfolio-craft

Devfolio is a no-code portfolio builder with 20 customizable templates, live previews, automatic bio generation and standalone HTML export.

## Getting started

Start in the template gallery. Filter by Developer, Creative, Data & AI, Business or Minimal. Use the heart to save favorites in this browser. Click a preview to compare desktop and phone layouts, then select **Use template** to enter your details. Applying a new template to an existing draft keeps its content and resets the color theme and font to the design defaults. Returning students can choose **Continue editing**. The editor is also available at `/?edit`. Automatically generated bios update when skills change until you edit the bio yourself.

Use Node.js 24. Run `npm start` from this folder and visit http://127.0.0.1:3000. The app uses Node's built-in SQLite module and serves its own font and images.

If you open the sample editor directly, select **Start with my details** to replace the example with your own portfolio. Enter your career path and degree, select skills, add projects and education, then enter your links. **Generate bio** writes a short introduction from those fields using a local template. **Design** lets you switch between 20 layouts without re-entering content. Profile supports custom cover images in Forma, Petal, Contact Sheet, Horizon, Flux and Poster. Replace template imagery with your own where appropriate. **Download website** under Links, Design or Publish saves a standalone HTML file with embedded images and fonts. Open the initials button to register before leaving the browser. Each account has one portfolio. Guest access depends on a 30-day cookie. Signing in to another account discards access to a guest session.

**Publish** saves a snapshot at /p/your-slug. Changes remain in the draft until you publish again. Changing the slug releases the previous address. Unpublishing removes the live snapshot. Drafts and published pages share a 12 MB request limit per save.

## Professional sections

Career includes employment history and multiple qualifications. Services includes offers and testimonials. Highlights includes certifications, awards, publications and languages. In Links you can add social accounts, a phone number and a CV URL or attach a PDF up to 4 MB. A PDF is included in the downloaded HTML file. All published information and attached files are public to anyone with access to the site. Only add content you can share publicly.

## Testing

With Chrome installed, run `npm ci` followed by `npm test`. Tests launch an isolated in-memory server on port 3199 and write desktop.png, editor.png and phone.png.

## Hosting

### Vercel

Deploy the repository root with the included vercel.json. Static assets come from public and api/folio.js serves the API. Without database credentials, the builder uses IndexedDB on this browser. Clearing site storage removes the draft. Download the HTML before switching devices or enabling hosted storage. Browser drafts are not automatically uploaded.

For accounts and hosted publishing, set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Vercel's server-side environment variables and redeploy. Use a dedicated, empty Turso database with write access. The API creates its tables on first use. Never put tokens in public files. Vercel request limits apply to the entire draft including encoded attachments.

Run `node test-hosted.mjs` after installing the development dependencies to check the browser-only fallback. Run `npm test` for the local SQLite version.

### Self-hosted Node

The default server accepts local connections only. Configure HOST, PORT and DB_PATH for a single Node instance with persistent disk. Keep the database outside public and out of shared folders. Use HTTPS and set SECURE_COOKIE=1 behind a TLS proxy. Set up backups, guest cleanup, abuse limits, account recovery and email verification before a public launch. No billing or external AI service is configured.

See prompts.md for the generated sample assets and public/font-license.txt for DM Sans licensing.



