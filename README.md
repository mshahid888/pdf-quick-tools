# PDF Quick Tools

A free Chrome extension that does two simple PDF jobs right in your browser:

1. **Merge PDFs** — pick two or more PDF files and download them as one merged PDF.
2. **Images to PDF** — pick PNG or JPEG images and download them as a single PDF, one image per page.

Everything runs locally in your browser with [pdf-lib](https://pdf-lib.js.org/). Your files are never uploaded anywhere — there is no server, no account, and no tracking. See [PRIVACY.md](PRIVACY.md).

Need more PDF tools online? Visit **[pdfwandler.de](https://pdfwandler.de)** for the full set of free online PDF tools.

## Install (load unpacked)

1. Clone this repo and generate the icons once (they are drawn by a script, so no image files are stored in the repo):
   ```sh
   python3 icons/generate_icons.py
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.

The extension icon appears in the toolbar. Click it to open the popup.

## How it works

- The popup is plain HTML/JS (`popup.html`, `popup.js`).
- PDF work is done by `lib/pdf-lib.min.js`, a local copy of pdf-lib 1.17.1. No code is loaded from the internet at runtime.
- The extension requests no permissions: it cannot read your browsing history, your tabs, or any website.
- To rebuild the bundled library from npm:
  ```sh
  npm install
  cp node_modules/pdf-lib/dist/pdf-lib.min.js lib/pdf-lib.min.js
  ```

## Test

```sh
npm test
```

This runs `scripts/test-merge.mjs`, which builds two small sample PDFs, merges them, and converts a sample PNG and a sample JPEG to PDF — all in Node, no browser needed.

## Privacy

No data is collected, stored, or sent anywhere. Full statement: [PRIVACY.md](PRIVACY.md).

## License

MIT — see [LICENSE](LICENSE).
