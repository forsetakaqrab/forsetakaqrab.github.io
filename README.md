# فرصتك أقرب (forsatak-aqrab)

Static demo site for the Sohag jobs platform: a worker registers his file, a facility posts what it needs, and the site matches them by trade and distance.

- Live: https://forsetakaqrab.github.io/
- Worker walk-through: https://forsetakaqrab.github.io/#trial
- Owner panel: https://forsetakaqrab.github.io/#demo (code 2026)

## Shared registrations

Every registration (a worker's file, a facility's request) is also written to the project's Supabase database (`cloud.js`, table `public.registrations`), so a registration made on any phone is kept, the owner panel reads the same rows, and the same national ID or mobile number is refused the second time with «الرقم ده مسجل قبل كده».

- The endpoint and the public key live at the top of `cloud.js`.
- If the database cannot be reached the page keeps saving on the device and queues the record for the next visit, so the demo never breaks.
