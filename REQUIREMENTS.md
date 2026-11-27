# Requirements - INPOL Statuses and Updates Firefox Extension

## Goal

Create a Firefox WebExtension that augments the INPOL home page:

- URL: https://inpol.mazowieckie.pl/home
- Add a new UI block named **"Statuses and updates"**
- Position the new block directly **above the existing "My active cases" block**

The extension must not modify backend behavior. It should only augment the existing page using data already accessible to the logged-in user.

---

# Available Reference Files

The repository contains reference files that must be used during implementation.

## Home Page Snapshot

### File

`PageTitles.home.html`

### Purpose

Contains a saved version of the INPOL home page.

Use it to identify:

- DOM structure
- Existing card layouts
- CSS classes
- Placement of the "My active cases" block
- Appropriate styling for the new block

### Important

Do not assume CSS class names are stable. Prefer robust element discovery techniques based on semantic content and document structure.

---

## Active Proceedings Request

### File

`active-proceedings.request.txt`

### Purpose

Contains an example request used by the INPOL frontend to retrieve active proceedings.

Use it to determine:

- API endpoint
- HTTP method
- Request headers
- Authentication flow

---

## Active Proceedings Response

### File

`active-proceedings.json`

### Purpose

Example response from the active proceedings endpoint.

Contains:

- proceeding IDs
- proceeding statuses

The extension must use this endpoint as the source of active proceedings.

---

## Proceeding Details Request

### File

`proceedings.request.txt`

### Purpose

Contains an example request used by the INPOL frontend to retrieve detailed information about a single proceeding.

Use it to determine:

- endpoint format
- request method
- required headers

The expected route format is similar to:

```text
api/proceedings/<id>
```

The exact implementation should be derived from the request example.

---

## Proceeding Details Response

### File

`proceedings.json`

### Purpose

Example response from the proceeding details endpoint.

The extension specifically needs:

```json
{
  "editDate": "..."
}
```

The exact JSON structure should be determined from the sample response.

---

# Authentication Requirements

## Dynamic Authentication

The extension MUST NOT hardcode:

- Authorization headers
- Bearer tokens
- Cookies
- Session IDs
- CSRF tokens
- Any authentication values captured in request examples

The values observed in the captured requests are examples only and change whenever the user logs in again.

The extension must reuse the authenticated browser session automatically.

Possible implementation approaches include:

- same-origin fetch requests
- browser-managed credentials
- credential forwarding

The extension should rely on the browser's session context rather than storing or managing authentication itself.

---

# Supported Pages

The extension should run only on:

```text
https://inpol.mazowieckie.pl/home
```

No functionality is required on other pages.

---

# Initialization Workflow

## Wait for Existing Content

The page content appears to be dynamically rendered.

The extension must:

1. Wait until the existing "My active cases" section has been rendered.
2. Insert the new block.
3. Only then start loading additional data.

### Recommendation

Use a `MutationObserver` instead of relying solely on `DOMContentLoaded`.

---

# Data Collection Workflow

## Step 1

Detect that the "My active cases" block is available.

---

## Step 2

Call the active proceedings endpoint.

The response contains:

- proceeding IDs
- status IDs

---

## Step 3

Filter Proceedings

Ignore proceedings whose status equals one of:

```text
1
14
```

These proceedings must not appear in the "Statuses and updates" section.

---

## Step 4

Load Proceeding Details

For every remaining proceeding:

```text
GET api/proceedings/<id>
```

Retrieve:

```text
editDate
```

from the response.

---

## Step 5

Build Aggregated Data

Suggested internal model:

```typescript
interface ProceedingUpdate {
  id: string;
  status: number;
  editDate: string;
}
```

---

# User Interface

## Section Title

```text
Statuses and updates
```

---

## Placement

Insert immediately above:

```text
My active cases
```

---

## Styling

Requirements:

- Match the existing INPOL dashboard appearance
- Reuse existing card/container styles whenever possible
- Keep the extension visually native to the site
- Avoid introducing a custom design language

---

## Loading State

Display:

```text
Loading updates...
```

while API requests are being processed.

---

## Empty State

If no eligible proceedings remain after filtering:

```text
No active status updates.
```

---

## Error State

Display:

```text
Unable to load status updates.
```

Errors must never break existing site functionality.

---

# Sorting

Sort all entries by:

```text
editDate DESC
```

Newest updates should appear first.

---

# Display Format

Each entry should display:

- Proceeding ID
- Current status with its numerical status ID in brackets, for example `[4]`
- Last update date and time in `YYYY-MM-DD HH:mm` format, derived from `editDate` without timezone conversion

Example:

```text
Case: 123456
Status: In Progress [4]
Updated: 2026-11-20 14:35
```

If the API exposes a human-readable status label, prefer it over a raw numeric status ID.

## Localization

- Localize the block for English, Polish, Russian, and Ukrainian.
- English is the fallback when the active site language cannot be detected.
- Detect the active locale only from `nav.nav--lang li.nav__item.is-active a.nav__link`.
- Changing the language re-renders localized labels only.
- Do not recollect API data solely because the selected language changed.

---

# Performance Requirements

## Request Optimization

Only retrieve proceeding details for proceedings that satisfy:

```text
status != 1 && status != 14
```

Avoid unnecessary API requests.

---

## Concurrency Control

Prevent excessive load on backend services.

Recommended parallel request limit:

```text
3-5 concurrent requests
```

---

## Caching

Optional:

- In-memory cache for the duration of the page lifetime
- No persistent storage required

---

# Reliability Requirements

The extension must tolerate:

- partial API failures
- missing fields
- unexpected response shapes
- network timeouts
- backend errors

Failure of one proceeding lookup must not prevent displaying successful results.

---

# Recommended Project Structure

```text
/
├── manifest.json
├── src/
│   ├── content/
│   │   ├── main.ts
│   │   ├── pageObserver.ts
│   │   ├── api.ts
│   │   └── ui.ts
│   ├── types/
│   │   └── proceedings.ts
│   └── utils/
│       └── date.ts
├── assets/
├── README.md
├── requirements.md
└── .gitignore
```

---

# Technical Requirements

## Browser

Target:

```text
Firefox Manifest V3
```

---

## Language

Preferred:

```text
TypeScript
```

---

## Framework

No frontend framework is required.

Prefer:

- TypeScript
- Native DOM APIs
- Fetch API

Avoid React unless there is a strong reason to introduce it.

---

# Acceptance Criteria

The implementation is accepted when:

1. The extension runs on the INPOL home page.
2. The extension detects when the "My active cases" block is rendered.
3. A new section called "Statuses and updates" is inserted directly above it.
4. Active proceedings are loaded from the active proceedings endpoint.
5. Proceedings with statuses `1` and `14` are excluded.
6. The extension retrieves `editDate` for all remaining proceedings.
7. Results are sorted by latest update date.
8. Authentication is handled using the active browser session.
9. No authentication data is hardcoded.
10. API failures do not break the page.

---

# .gitignore

```gitignore
node_modules/
dist/
build/
.web-ext/
coverage/

*.log
npm-debug.log*

.env
.env.*

.idea/
.vscode/

.DS_Store
Thumbs.db
```

---

# README.md

## INPOL Statuses and Updates

Firefox extension that augments the INPOL dashboard with a new "Statuses and updates" section.

### Features

- Adds a new dashboard card above "My active cases"
- Retrieves active proceedings
- Excludes proceedings with statuses `1` and `14`
- Retrieves `editDate` for remaining proceedings
- Displays the latest updates first
- Uses the currently authenticated browser session

### Development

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

### Firefox Installation

1. Open:

```text
about:debugging
```

2. Select:

```text
This Firefox
```

3. Click:

```text
Load Temporary Add-on
```

4. Select:

```text
manifest.json
```

5. Navigate to the INPOL home page and verify the extension loads correctly.

### Security Notes

- Never hardcode authorization headers.
- Never hardcode bearer tokens.
- Never hardcode cookies.
- Always rely on the authenticated browser session.
- Treat request captures only as examples for reverse-engineering API behavior.