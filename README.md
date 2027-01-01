# Zenda AI — Dubai business finance concept

A responsive, dependency-free dashboard prototype for Dubai-based businesses managing AED and foreign-currency wallet balances, international payment previews, incoming payment requests, and simple finance questions. The sign-up flow includes a five-question discovery survey; a login option provides demo access.

The AED, USD, EUR, and GBP wallet cards are clickable and show each sample balance, an indicative AED equivalent, wallet status, and related demo activity.

The finance assistant answers common finance questions and can locally summarize CSV, OFX, and QFX statement exports (up to 10 MB / 5,000 transactions). Files are parsed in the browser session and are not uploaded or saved. PDF and photo/OCR parsing needs a secure document-processing integration and is not included in this demo.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. No build step or package installation is needed.

## Prototype boundaries

- All balances, transactions, FX figures, and assistant responses are sample data.
- Sending and requesting payments only update the local page or show a confirmation. No payment is submitted, no recipient is contacted, and no funds move.
- Exchange rates are hard-coded illustrative estimates, not live quotes. Fees, settlement times, and provider terms are not modeled.
- The assistant is a local rule-based finance demo, not a connected generative AI service.
- Sign-up and login are front-end demonstrations only: no user account is created, credentials are not stored, and survey answers stay in this browser's local storage.
- This is not a production financial service. Before handling real payments, integrate a properly licensed payment provider and implement authentication, authorization, beneficiary verification, sanctions screening, AML/KYC controls, fraud monitoring, audit logging, secure key management, and applicable UAE and destination-country compliance requirements.

## Files

- `index.html` — dashboard layout and payment preview dialog
- `styles.css` — responsive visual design
- `app.js` — local interactions, sample transactions, FX estimates, and demo assistant
