# portfolio-craft

Devfolio is a no-code portfolio builder with 25 customizable templates, live previews, automatic bio generation and standalone HTML export — with no sign-up, login or database required.

## Plans and payments

Free includes eight templates and a standalone HTML file with a Devfolio credit. Pro costs PKR 499 per calendar month and includes all 25 designs, unbranded downloads, Media, booking links, printable résumés, publishing metadata and optional analytics. There is no automatic charge.

1. The buyer opens Get Pro, checks the recipient and order number, transfers the amount in Easypaisa and enters the transaction ID. WhatsApp opens with the browser code and reference. The buyer attaches the screenshot, sends the message, then chooses **I’ve sent the receipt**. The pending status is saved locally and does not verify a transfer.
2. The owner checks the actual incoming transfer in Easypaisa. A receipt screenshot alone cannot authorize access. On the owner computer, double-click **Open Devfolio Admin.cmd** or run `npm run admin` and open the local link. Keep the terminal open while reviewing payments.
3. Paste the WhatsApp text in **Verify a transfer** to fill the order number, browser code and transaction ID or enter them manually. Match the reference and amount with your wallet, then approve. Use **Copy reply** on the newest history entry to send the expiry and activation key privately. **Print receipt** opens a PDF-ready payment record without the key. Repeated references are rejected. Look up a previous transaction to resend its key.
4. The buyer enters the key on the same browser. Renewal adds one month from the later of approval or the last expiry. Old downloaded files still work after expiry. Clearing browser storage removes the browser code and key as well as draft data. Save the browser code before changing devices and contact the owner for recovery.

Keep a secure backup of the private `.owner` directory, including signing.pem and payments.jsonl. Never upload it or share it. It is ignored by Git and Vercel. Only the verification key belongs in the deployed repository. The approval panel runs locally. Use one copy of the ledger and one panel at a time. A new operator deploying a separate fork must generate their own signing pair and replace the public verification key. No keys or receipts are sent to the portfolio download. Browser codes are portable identifiers, not hardware locks. Treat the key and code as private. Access cannot be revoked individually before expiry in this offline ledger model.

### Receipts and support

The order summary is an unpaid HTML document. For new approvals the private panel signs the order number, approval time, expiry, browser code and final four reference characters. Buyers can download the latest approved receipt after activation or from Manage Pro during an active subscription, and print it or save as PDF. Legacy DF1 keys continue to work without customer-side receipts. For older payments use Print receipt in the private panel. Check incoming WhatsApp proof within 24 hours and review refund requests individually. This is manual verification, not an Easypaisa merchant API.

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

With Chrome installed, run `npm ci` followed by `npm test`. Tests launch the local static server on port 3199 and write `landing.png`, `gallery.png`, `welcome.png`, `desktop.png`, `editor.png` and `phone.png`. You can also run `node test-hosted.mjs` for a local integration test with the API. The full owner tests require the local signing key to issue short-lived test credentials. Run `npm run test:billing` for isolated approval tests using a throwaway key.

## Hosting

Deploy the repository root with the included `vercel.json`. Pro requires the Node function at `/api/pro` and the included verification key. Use `npm start` locally.

See `prompts.md` for the generated sample assets and `public/font-license.txt` for DM Sans licensing.

## Portfolio tools

- Media adds a gallery and expandable blog posts. A post needs a title and body to appear. Draft posts stay in browser storage.
- Links accepts a public HTTPS scheduling URL. Your calendar provider handles bookings. Print / Save PDF in Links or Settings opens the browser print dialog for a résumé based on your current details.
- Settings switches portfolio headings between English, Urdu, Arabic and German. Enter your own translated content. The editor stays in English.
- To use a custom domain, set your final HTTPS URL in Settings for canonical and sharing metadata. Rename the downloaded file to index.html, upload it to your static host, then connect your domain through the host.
- Optional page counting requires a GoatCounter site code. The exported page sends a path-only pixel on HTTPS after visitor approval for the session. The provider receives the IP address. Tracking stays off by default, in local files, and with Do Not Track or Global Privacy Control. The owner views counts on GoatCounter. No external scripts are loaded.
