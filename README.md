# SOCC Incident Drill Deck (Google Apps Script + Sheets Shell)

A **2-file, zero-server, MIT-licensed** interactive tabletop incident response drill deck powered by **Google Sheets + Google Apps Script**.

- **What it's for:** Run randomized, turn-based SOC tabletop exercises (entry vectors, active pivots, stakeholder bridge comms, mid-incident twists, and an After-Action Report) using **your own team's custom cards** stored in a plain Google Sheet — with zero external hosting, zero backend servers, zero logins, and zero build tools.
- **Live Demo:** [gioguarin.com/socc-simulator](https://gioguarin.com/socc-simulator/)
- **Direct 2-File Bundle:** [Download `socc-drill-deck-apps-script.zip`](https://github.com/gioguarin/socc-incident-drill-deck/raw/main/socc-drill-deck-apps-script.zip) · [`.sha256`](./socc-drill-deck-apps-script.zip.sha256) · [`.sig` (Ed25519)](./socc-drill-deck-apps-script.zip.sig) · [`ALLOWED_SIGNERS`](./ALLOWED_SIGNERS)

---

## Verify Download Integrity & Signature

Every release zip ships with both a **SHA-256 checksum** (`socc-drill-deck-apps-script.zip.sha256` / [`SHA256SUMS.txt`](./SHA256SUMS.txt)) and a **detached OpenSSH Ed25519 cryptographic signature** (`socc-drill-deck-apps-script.zip.sig`).

- **Expected SHA-256 (`socc-drill-deck-apps-script.zip`):**
  ```text
  9afe502f9a7b82a6d695aeafea05b4c2353793771ee576c7c5ac4729baa26183
  ```
- **Verify checksum (macOS / Linux / Windows PowerShell):**
  ```bash
  # macOS
  shasum -a 256 -c socc-drill-deck-apps-script.zip.sha256

  # Linux
  sha256sum -c socc-drill-deck-apps-script.zip.sha256

  # Windows (PowerShell)
  (Get-FileHash socc-drill-deck-apps-script.zip -Algorithm SHA256).Hash
  ```
- **Verify detached Ed25519 signature (built-in OpenSSH on macOS, Linux, Windows 10/11):**
  ```bash
  ssh-keygen -Y verify -f ALLOWED_SIGNERS \
    -I "gioguarin@users.noreply.github.com" \
    -n file \
    -s socc-drill-deck-apps-script.zip.sig \
    < socc-drill-deck-apps-script.zip
  ```
  Expected output: `Good "file" signature for gioguarin@users.noreply.github.com with ED25519 key SHA256:TFylVF4UqumBWOZQVwJm8u2POpaFpEAIUL9GPZQHbCg`.

---

## The 2 Files

| File | Where it goes | What it does |
| --- | --- | --- |
| [`Code.gs`](./Code.gs) | Google Apps Script → `Code.gs` | Adds a **SOCC Drill Deck** menu to your Google Sheet, auto-creates all 6 card tabs, serves the Web App, and reads your Sheet's live cards. |
| [`Index.html`](./Index.html) | Google Apps Script → `Index.html` | Complete self-contained drill deck UI + engine (all styles and logic in one file). Also opens standalone offline in any browser. |

---

## 4-Step Setup (Google Sheets + Apps Script)

1. **Create a blank Google Sheet**, then open **Extensions → Apps Script**.
2. **Paste the 2 files:**
   - Replace the default `Code.gs` contents with [`Code.gs`](./Code.gs).
   - Click **`+` → HTML**, name the file **`Index`** (Apps Script saves it as `Index.html`), and paste [`Index.html`](./Index.html).
   - Press **Save**.
3. **Generate your card tabs:** Reload your Google Sheet, click **SOCC Drill Deck → Create Template Tabs**, and edit the tabs (`Meta`, `Vectors`, `Pivots`, `Personas`, `Twists`, `Cards`) with your own scenarios and internal tooling.
4. **Deploy & play:** Back in Apps Script, click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone* or *Anyone in your organization*), then open the Web App URL!

---

## How to Use It

- **Play directly from your Sheet:** Opening your Apps Script Web App URL automatically loads your Sheet's live cards into the drill deck — no copy-pasting or CORS headaches, even inside restricted corporate Google Workspaces.
- **v2.2.1 Incident-First IR / SA Console & Gemini in Sheets:** Switch between **Incident Responder (IR)** triage and **Security Architect (SA)** containment seats, use **6 starter AI JSON prompt templates** (including **Two-Tier IR-to-SA**), or run `SOCC Drill Deck -> Gemini AI Generator` inside Google Sheets for 1-click Gemini API scenario row creation or zero-API-key Workspace `=AI()` / side-panel prompts.
- **Generate cards with Gemini or any internal AI:** Open the **Offline Tabletop Guide** or **Pack Studio → Gemini Prompt Builder** inside the app to copy a structured prompt, run it in your approved AI tool, and paste or drop the JSON straight into your browser.
- **Air-gapped / Sheet-only JSON export:** Inside Google Sheets, click **SOCC Drill Deck → Show / Copy Pack JSON** anytime to copy a validated JSON pack without deploying a Web App (or append `?format=json` to your deployed Web App URL).
- **Zero-server offline play:** Download [`Index.html`](./Index.html) (or the [`.zip`](https://github.com/gioguarin/socc-incident-drill-deck/raw/main/socc-drill-deck-apps-script.zip)) and double-click `Index.html` in any modern browser — everything stays 100% local in your browser.

---

## License

MIT — fork, customize, and run freely. See [`LICENSE`](./LICENSE).
