import { it, expect } from "vitest";
import { clock, slots, nextVisit, valid } from "../src/domain/visit";
import {
  createReservation,
  resetDemo,
  getAvailability,
  resolveMesh,
} from "../src/services/demo";
import { tables } from "../src/data/site";
it("Dhaka midnight, Friday, past slots and closing", () => {
  const now = clock(new Date("2027-01-14T18:00:00Z"));
  expect(now.date).toBe("2027-01-15");
  expect(slots(now.date, now)[0]).toBe("14:00");
  expect(slots(now.date, now).at(-1)).toBe("22:30");
  expect(nextVisit({ ...now, time: "22:30" }).date).toBe("2027-01-16");
  expect(valid({ ...now, time: "13:30", guests: 2 }, now)).toBe(false);
  expect(slots(now.date, { ...now, time: "19:00" })[0]).toBe("19:30");
});
it("mesh mapping, eligibility and session reset", () => {
  const v = { date: "2099-01-15", time: "19:00", guests: 4 },
    g = { name: "Test", phone: "1234567", email: "", requests: "" };
  expect(resolveMesh("table_T04")).toBe("T04");
  expect(getAvailability(tables[0], v)).toBe("Insufficient capacity");
  expect(getAvailability(tables[6], v)).toBe("Unavailable");
  expect(createReservation("T04", v, g)).toBeTruthy();
  expect(createReservation("T04", v, g)).toBeUndefined();
  resetDemo();
  expect(getAvailability(tables[3], v)).toBe("Available");
});
