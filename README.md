# Recruitment Application API — Internship Task 02

## Assignment
Build application API for a fictional recruitment portal. This repository implements create, list and status endpoints using synthetic records, as requested in the Swynex Task Brief / Learning Guide (Task 02).

## Stack
- Node.js + Express
- CSV input via `csv-parser`
- JSON REST API

## Data and workflow
- `data/practice-data.csv`: 24 synthetic baseline records with exactly 5 fields.
- `data/data-dictionary.csv`: field names, types, meaning and constraints.
- `data/original-input-note.txt`: explains that the uploaded PDF mentions a practice CSV but did not contain it; therefore a clearly labeled synthetic baseline was reconstructed.
- API loads CSV at startup into in-memory records. POST creates a record in memory; restart resets it to CSV baseline.
- No real candidate data, credentials, external account or production system used.

## Fields and constraints
`application_id` (unique required string), `role` (required non-empty string), `status` (Submitted / Under Review / Shortlisted / Rejected), `submitted_date` (valid ISO YYYY-MM-DD date), `reviewer_role` (HR / Technical). Missing values are rejected; they are not silently replaced.

## Setup
Requires Node.js 18+ and npm.

```bash
npm install
npm start
```
API runs at `http://localhost:5000`.

## Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API overview |
| GET | `/api/applications` | List all; optional `?role=Java%20Developer` or `?status=Submitted` |
| POST | `/api/applications` | Create application JSON |
| GET | `/api/applications/:id/status` | Get status for application ID |

### Example create request
```json
{
  "application_id": "APP-TEST-01",
  "role": "Java Developer",
  "status": "Submitted",
  "submitted_date": "2026-12-29",
  "reviewer_role": "HR"
}
```
Returns HTTP 201 when accepted, HTTP 400 for invalid/missing fields or duplicate ID.

## Validation
Start server in Terminal 1, then in Terminal 2 run:
```bash
npm test
```
`tests/validation.js` checks normal listing (24 baseline records), valid create, invalid status, missing application ID and unknown status lookup. Expected vs observed HTTP codes are printed as evidence. Save terminal output as screenshot or copy it into your internship submission.

## Limitations
- In-memory created records are not persisted across restart.
- Authentication, authorization, database persistence and production deployment are intentionally out of scope for this practice API.
- Synthetic records are for demonstration only.

## Original-to-output summary
Input fields and names retained as specified in the learning guide. Added an Express API layer, validation rules, list filters, status lookup, automated test script, field dictionary and reproducible setup instructions.
