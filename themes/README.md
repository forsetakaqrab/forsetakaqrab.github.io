# فرصتك أقرب (forsatak-aqrab)

Static demo site for the Sohag jobs platform: a worker registers his file, a facility posts what it needs, and the site matches them by trade and distance.

- Live: https://aonyadel1-gif.github.io/forsatak-aqrab/
- Worker walk-through: https://aonyadel1-gif.github.io/forsatak-aqrab/#trial
- Owner panel: https://aonyadel1-gif.github.io/forsatak-aqrab/#demo (code 2026)

## Shared registrations

`backend.js` sends every registration to a Google Sheet on the owner's account through an Apps Script web app, so a registration made on any phone is kept, the owner panel shows what every phone sent, and the same national ID or mobile number is refused the second time with «الرقم ده مسجل قبل كده».

- `backend.js` holds `ENDPOINT` and `SHARED_KEY`. Both must match the deployed script.
- The script itself lives in the Sheet: open the Sheet, Extensions > Apps Script. It is deployed as a web app (execute as me, access anyone) and that deployment URL is the `ENDPOINT`.
- If the endpoint cannot be reached the page keeps saving on the device and queues the record for the next visit, so the demo never breaks.
