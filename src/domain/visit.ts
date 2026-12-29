import { z } from "zod";
import { site } from "../data/site";
export type Visit = { date: string; time: string; guests: number };
export const contact = z.object({
  name: z.string().trim().min(1, "Enter your full name"),
  phone: z
    .string()
    .trim()
    .refine(
      (s) =>
        /^\+?[\d ().-]+$/.test(s) && /^\d{7,15}$/.test(s.replace(/\D/g, "")),
      "Enter 7–15 digits with an optional leading +",
    ),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  requests: z.string(),
});
export type Guest = z.infer<typeof contact>;
export function clock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: site.zone,
    dateStyle: "short",
    timeStyle: "short",
    hourCycle: "h23",
  }).format(now);
  return { date: parts.slice(0, 10), time: parts.slice(-5) };
}
export const hh = (m: number) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
export const pretty = (t: string) =>
  (+t.slice(0, 2) % 12 || 12) +
  t.slice(2) +
  (+t.slice(0, 2) >= 12 ? " PM" : " AM");
export const day = (date: string) =>
  new Date(date + "T12:00Z").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export function slots(date: string, now = clock()) {
  if (!z.iso.date().safeParse(date).success || date < now.date) return [];
  const list = [];
  for (
    let m = new Date(date).getUTCDay() === 5 ? site.friday : site.open;
    m < site.close;
    m += 30
  )
    if (date > now.date || hh(m) > now.time) list.push(hh(m));
  return list;
}
export function nextVisit(now = clock()): Visit {
  const date = slots(now.date, now).length
    ? now.date
    : new Date(Date.parse(now.date) + 86400000).toISOString().slice(0, 10);
  return { date, time: slots(date, now)[0], guests: 2 };
}
export function valid(v?: Visit, now = clock()): v is Visit {
  return (
    !!v &&
    Number.isInteger(v.guests) &&
    v.guests >= 1 &&
    v.guests <= 6 &&
    slots(v.date, now).includes(v.time)
  );
}
export const url = (v: Visit) =>
  "/floor-plan?mode=book&" +
  new URLSearchParams({ ...v, guests: String(v.guests) });
