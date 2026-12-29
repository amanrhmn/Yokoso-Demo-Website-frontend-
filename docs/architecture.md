# Architecture
Next.js server pages compose client islands for the header, visit form, catalog, floor and checkout. Tailwind and shared CSS use local font files. No database, server actions, analytics, payment or outbound booking service is configured.

src/data/site.ts supplies floor and venue records. src/domain/visit.ts owns time and guest validation. src/services/demo.ts exports the scene, mesh mapping, eligibility, creation and reset functions. The Zustand store holds one draft across client navigation. The renderer consumes derived statuses and emits IDs. The lazy boundary imports Three, Fiber and Drei only inside the 3D view. Camera controls live with that canvas.

For live use replace the provider with authenticated server-side inventory operations, atomic holds with expiration, an overlap constraint, idempotent confirmation and restricted staff roles. Confirm dining duration, closures, cancellation, privacy and deposits first.
