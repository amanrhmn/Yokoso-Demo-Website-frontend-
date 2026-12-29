import { tables, floor, type Table } from "../data/site";
import { valid, contact, type Visit, type Guest } from "../domain/visit";
export const getScene = () => ({ floor, tables });
export const resolveMesh = (name: string) =>
  tables.find((t) => t.mesh === name)?.id;
const key = "yokosoLocks";
let memory: string[] = [];
export function locks(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "[]");
  } catch {
    return memory;
  }
}
function save(ids: string[]) {
  memory = ids;
  try {
    sessionStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* restricted browser storage */
  }
}
export function resetDemo() {
  save([]);
}
export function getAvailability(t: Table, v?: Visit, ids = locks()) {
  if (!v) return "Unchecked";
  if (!t.active) return "Unavailable";
  if (ids.includes(t.id) || t.id === "T02" || t.id === "T05") return "Booked";
  if (v.guests > t.capacity) return "Insufficient capacity";
  return "Available";
}
export function createReservation(id: string, v: Visit, g: Guest) {
  const table = tables.find((t) => t.id === id);
  if (
    !table ||
    !valid(v) ||
    !contact.safeParse(g).success ||
    getAvailability(table, v) !== "Available"
  )
    return;
  save([...locks(), id]);
  return "DEMO-" + Date.now().toString(36).toUpperCase();
}
