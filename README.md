# ScamShield

ScamShield helps you inspect a suspicious message and decide what to verify. Paste English text or read a screenshot, then see the exact wording behind each warning and the suggested next steps. Guidance is available in English, Hindi, and Marathi.

![ScamShield checking sample messages and reading a screenshot](docs/demo.gif)

The demo uses synthetic messages. Open the [message check screenshot](docs/message-check.png) or the [screenshot extraction example](docs/screenshot-check.png) for a closer look.

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/shubtriple7/scam-shield.git
cd scam-shield
npm ci
npm run dev
```

Open the local URL printed by Vite. Select **Try an example**, then **Check message**. For screenshots, review the extracted text before checking it.

## How it works

- Five rules inspect the English text for claims of authority, isolation, payment demands, secret-code requests, and pressure. Findings include character offsets so the UI can highlight the original words.
- [Tesseract.js](https://github.com/naptha/tesseract.js) runs English OCR in a browser worker. The build serves the worker, WebAssembly, and language assets from the app origin. Message text and screenshots are processed in the browser.
- A finding is a reason to verify independently. A message with no matches may still be unsafe. This version does not authenticate senders, check URL reputation, or analyze voice or video.

## Checks

```sh
npm test
npx playwright install chromium
npm run test:browser
npm run build
```

The Chromium test verifies evidence highlighting, Hindi and Marathi guidance, real screenshot OCR, and behavior with external requests blocked. The rules are covered by example cases. Their accuracy on real scam reports has not been measured.
