# Cellpass: EU battery passport generator

**Live demo:** https://mzainulhassan.github.io/eu-battery-passport-generator/

![Batteries checked against the passport data points](docs/02-batteries.png)

A free, browser-only starter for small battery suppliers who need to get ready for the **EU battery passport**.
Load your battery data (CSV or Excel), see what is missing against the public passport data points, fix it in the app,
then download a ready-to-host folder with a **passport page, a JSON file and a QR code for every battery**.

Nothing is uploaded. Everything runs in your browser and the build ships with a Content-Security-Policy that blocks
network requests to other sites.

> **Disclaimer.** Field requirements follow the European Commission's guidance *Digital Batteries Passport: data points by
> category* (version 4, 19 November 2026), which maps each data point to Regulation (EU) 2023/1542. The guidance says it is
> not an official Commission position and adds no legal requirements, so the Regulation text is what counts. Checks labelled
> **Tool check** are this tool's own sanity checks. The standards for the data carrier, identifier and data exchange
> (CEN-CENELEC JTC24, EN 18219 / EN 18220) and the EU registry were still being finalised when this was written, so the
> generated JSON is a readable starting point, **not the official exchange format**. This is not legal advice and passing
> every check is not a compliance certificate.

## Newer features

- **Re-export:** load the earlier `registry.csv` and published batteries keep their addresses and stay in the index.
- **QR label sheet:** `labels.html` in the ZIP, to print on A4 at 100%.
- **Supplier request:** a CSV of the missing fields per model.
- **Many serial numbers:** one battery per serial, copied from a template (Quick fixes tab).
- **German and French pages:** field names are translated, your values are not. Have the wording checked before publishing.

## What it does

- **Checks 38 public data fields** per battery against the category (EV, LMT, industrial above 2 kWh): required, conditional, optional, not needed.
- **Official vs Tool check labels** on every finding and in the Rules tab (55 rules).
- **Edit in the app**: a form per battery, add / duplicate / remove, undo, search and filters.
- **Quick fixes** for safe formatting problems (dates like `03/2027`, `electric vehicle`, `yes`, links without https, `95%`) and **Fill a column** for values shared by all batteries.
- **Passport export (.zip)**: for every battery without errors, `p/<id>/index.html` (static page, no JavaScript), `passport.json`, `qr.svg`, plus an `index.html`, a `registry.csv` and a hosting README. Upload the folder to any static host.
- **Corrected data (.csv)** and **issues list (.csv)** downloads.
- Column matching for your own headers, blank template, fake sample data (`.csv` and `.xlsx`).

## Where the rules come from, and how well verified they are

| Item | Source | Status |
| --- | --- | --- |
| Passport applies from 18 Feb 2027 to EV, LMT and industrial batteries above 2 kWh, via QR code and unique identifier | Regulation (EU) 2023/1542, Articles 13(6) and 77 | Date and scope confirmed in several sources dated Oct to Dec 2026. Article text itself was not read word for word from EUR-Lex. |
| List of public data points and which categories need them | Commission guidance v4 (19 Nov 2026), data points 1 to 44 | Read from the Commission document. Cross-checked against the Annex XIII sub-point list (1(a) to 1(s)). |
| Items left out (carbon footprint, recycled content shares, responsible sourcing, instructions for use) | Same guidance: "not required" or "phased in later" | As stated in the guidance on the date above. These can change. |
| Format and range checks | None, this tool's own | Labelled **Tool check** |

Known simplifications: the official category, chemistry and critical-raw-material code lists are replaced by plain text or
three words (EV, LMT, INDUSTRIAL); the optional temperature ranges for voltage and power are not captured; restricted data
(Annex XIII points 2 to 4: legitimate-interest, authority-only and individual-battery data) is out of scope; registration in
the EU digital product passport registry is not done by this tool.

## Run it

```bash
npm install
npm run dev        # development
npm test           # 31 tests
npm run build      # production build in dist/
```

Requires Node 22+. To publish a demo on GitHub Pages: push to `main`, then in the repo go to Settings, Pages, and set the
source to GitHub Actions. Before publishing set your contact link in `src/config.ts` and your name in `LICENSE`.

## Using the export

1. In **Passports and export**, enter the public address where you will host the files (for example `https://passports.your-company.com`).
2. Download the `.zip`, upload the folder so that `p/` appears at that address.
3. Scan a few QR codes with a phone before printing labels.

## Layout

```
src/rules      field list (Commission guidance v4) and sources
src/validate   checks, rule catalog, formatting fixes
src/passport   JSON, HTML page, QR code and ZIP builders
src/ui         screens
tests          validation and export tests
```

MIT licence.
