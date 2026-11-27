# INPOL Statuses and Updates

Make the INPOL dashboard easier to follow. This Firefox extension adds a
**Statuses and updates** card above **My active cases**, bringing the latest
activity into one clear place.

<p align="center">
  <img src="assets/new_logo_pink.png" alt="INPOL Statuses and Updates" width="640">
</p>

## Features

- See the most recent updates to your active proceedings
- Find the newest activity first
- Hide proceedings that no longer need attention
- Use your existing INPOL sign-in
- Read the card in English, Polish, Russian, or Ukrainian
- Keep the INPOL header looking clean with the extension logo

## Development

Install dependencies:

```bash
npm install
```

Build:

```bash
npm run build
```

Watch mode:

```bash
npm run dev
```

Create an installable `.xpi` package:

```bash
./package.sh
```

The package is written to `inpol-statuses-updates.xpi`. You can optionally
choose a different file name:

```bash
./package.sh my-extension.xpi
```

## Firefox Installation

1. Open `about:debugging`
2. Select **This Firefox**
3. Click **Load Temporary Add-on**
4. Select `manifest.json`
5. Navigate to the INPOL home page

## Security Notes

- Never hardcode authorization headers, bearer tokens, cookies, or session IDs.
- All API requests rely on the browser-managed same-origin session.
