import { create } from "zustand";
import { tables } from "../data/site";
import { getAvailability } from "../services/demo";
import { type Guest, type Visit } from "../domain/visit";
type State = {
  visit?: Visit;
  id?: string;
  guest?: Guest;
  refCode?: string;
  message?: string;
  view: "3D" | "2D" | "List";
};
export const useBooking = create<State>(() => ({ view: "3D" }));
export const update = useBooking.setState;
export function restart() {
  update({ view: "3D" }, true);
}
export function applyVisit(visit: Visit) {
  const { id, refCode } = useBooking.getState(),
    t = tables.find((t) => t.id === id);
  const reason = t && getAvailability(t, visit);
  const invalid = reason && reason !== "Available";
  update({
    visit,
    ...(refCode ? { guest: undefined } : {}),
    id: invalid ? undefined : id,
    message: invalid ? id + " cleared — " + reason : undefined,
    refCode: undefined,
  });
}
