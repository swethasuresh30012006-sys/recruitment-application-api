# Validation Report (Expected Results)

The automated test suite in `tests/validation.js` produces observed HTTP status codes and PASS/FAIL output when run locally. Evidence should be captured from the user's actual run.

| Case | Expected | How to observe |
|---|---|---|
| Normal list | 200 and 24 records | `GET /api/applications` |
| Valid create | 201 | POST valid JSON |
| Invalid status | 400 | POST status outside allowed list |
| Missing application_id | 400 | POST without ID |
| Unknown status lookup ID | 404 | GET status for absent ID |

**Evidence note:** This file documents expected results and the reproducible test procedure. It does not claim that the user's local runtime tests have already been executed. Run `npm test` and retain its output as actual evidence.
