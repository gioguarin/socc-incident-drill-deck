# SOCC Incident Drill Deck (Google Apps Script + Sheets Shell)

A **2-file, zero-server, MIT-licensed** interactive tabletop incident response drill deck powered by **Google Sheets + Google Apps Script**.

- **What it's for:** Run randomized, turn-based SOC tabletop exercises (entry vectors, active pivots, stakeholder bridge comms, mid-incident twists, and an After-Action Report) using **your own team's custom cards** stored in a plain Google Sheet — with zero external hosting, zero backend servers, zero logins, and zero build tools.
- **Live Demo:** [gioguarin.com/socc-simulator](https://gioguarin.com/socc-simulator/)
- **Direct 2-File Bundle:** [Download `socc-drill-deck-apps-script.zip`](https://github.com/gioguarin/socc-incident-drill-deck/raw/main/socc-drill-deck-apps-script.zip)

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
- **Generate cards with Gemini or any internal AI:** Open the **Offline Tabletop Guide** or **Pack Studio → Gemini Prompt Builder** inside the app to copy a structured prompt, run it in your approved AI tool, and paste or drop the JSON straight into your browser.
- **Air-gapped / Sheet-only JSON export:** Inside Google Sheets, click **SOCC Drill Deck → Show / Copy Pack JSON** anytime to copy a validated JSON pack without deploying a Web App (or append `?format=json` to your deployed Web App URL).
- **Zero-server offline play:** Download [`Index.html`](./Index.html) (or the [`.zip`](https://github.com/gioguarin/socc-incident-drill-deck/raw/main/socc-drill-deck-apps-script.zip)) and double-click `Index.html` in any modern browser — everything stays 100% local in your browser.

---

## License

MIT — fork, customize, and run freely. See [`LICENSE`](./LICENSE).
