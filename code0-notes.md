## Activity 1: Reviewing my first API tests

- **Task:** find missing edge cases in `server/tests/monitor.test.js`
- **What I asked:** "Review tests/monitor.test.js and tell me which edge cases are missing."
- **What Code0 produced:** it read the test file, controller, routes and scheduler, then listed gaps: validation boundaries (interval 0, 61, decimals, blank name), defaults and persistence, list/update/delete, malformed vs non-existent IDs, check-now behaviour, history, mocking HTTP calls.
- **What I noticed/verified myself:** (fill in after step 4b)
- **Outcome:** (fill in: which tests I added because of it)
- **What I noticed/verified myself:** Code0 listed many missing cases, so I picked the ones that matched my code and turned them into tests. One suggested category was "unsupported protocols". My ftp test failed (expected 400, received 201), which showed that `isURL` accepts ftp by default and my validator let `ftp://example.com` through. I confirmed this by running the test before changing anything. Two of Code0's points I did not act on: its note that test database setup adds "coverage risk" was too vague to use, and it first searched the wrong folder for the test file before finding it.
- **Outcome:** Added `monitor.crud.test.js` (16 tests covering validation, defaults, ID handling, list and delete). Fixed the bug by restricting URLs to http and https in `validate.js`, and the full suite now passes (18 tests).
## Activity 2: Reviewing check-endpoint tests against pingService

- **Task:** find branches of `pingService.js` that my check tests don't cover
- **What I asked:** "Review tests/monitor.check.test.js. Are there cases in pingService.js that these tests don't cover?"
- **What Code0 produced:** it read both files and listed gaps: only HTTP 200 and 500 tested, the 399/400 boundary, errors without a `code`, axios config, saved state after failures, response time, and a database save failure.
- **What I verified myself:** I compared each point with the code. Most were correct. One overstated: it said the network-failure test didn't check the saved `CheckResult`, but it already checked status and error. I chose not to test the axios `timeout`/`validateStatus` settings, since that would test implementation details rather than behaviour.
- **Outcome:** added tests for status boundaries (200, 301, 399, 400, 404, 503), the `err.message` fallback, saved monitor state, response time, and a 500 on save failure.