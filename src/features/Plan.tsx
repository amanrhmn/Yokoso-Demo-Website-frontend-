"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { X } from "lucide-react";
import { useBooking, applyVisit, update } from "@/stores/booking";
import { floor, tables } from "@/data/site";
import { valid, pretty, day, url } from "@/domain/visit";
import { getAvailability } from "@/services/demo";
import { Modal } from "@/components/ui";
import { notice } from "@/components/shared";
import VisitForm from "./VisitForm";
import Viewer from "@/scene/Viewer";
export const symbols = {
  Unchecked: "",
  Available: "○",
  Selected: "✓",
  Booked: "×",
  Unavailable: "–",
  "Insufficient capacity": "!",
};
export type Status = keyof typeof symbols;
export type SceneProps = {
  states: Status[];
  pick: (id: string) => void;
  id?: string;
};
export default function Plan() {
  const params = useSearchParams(),
    { view, visit, id, message } = useBooking(),
    [edit, editing] = useState(false),
    [open, inspect] = useState(Boolean(id)),
    [ready, set] = useState(false);
  useEffect(() => {
    const v = {
      date: params.get("date") || "",
      time: params.get("time") || "",
      guests: Number(params.get("guests")),
    };
    const existing = useBooking.getState().visit;
    if (valid(v)) {
      if (!existing || url(existing) !== url(v)) applyVisit(v);
    } else if (params.has("date") || params.has("time") || params.has("guests"))
      update({
        visit: undefined,
        message: "Choose a valid future visit during service hours.",
      });
    if (!ready)
      update({
        view:
          params.get("mode") === "book" &&
          matchMedia("(max-width: 960px)").matches
            ? "2D"
            : "3D",
      });
    set(true);
  }, [params, ready]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (visit && !valid(visit))
        update({
          visit: undefined,
          message: "That time has passed. Choose another visit.",
        });
    }, 15000);
    return () => clearInterval(timer);
  }, [visit]);
  const selected = tables.find((t) => t.id === id),
    current = valid(visit) ? visit : undefined;
  const states: Status[] = tables.map((t) => {
    const s = getAvailability(t, current);
    return s === "Available" && t.id === id ? "Selected" : s;
  });
  const [selection, reveal] = useState(0);
  function pick(value: string) {
    update({ id: value, message: undefined });
    inspect(true);
    reveal((count) => count + 1);
  }
  useLayoutEffect(() => {
    if (
      selection &&
      !document.querySelector(".scene.expanded") &&
      matchMedia("(max-width: 960px)").matches
    )
      document
        .querySelector(".workspace .sheet")
        ?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [selection]);
  const status = states.find((_, i) => tables[i].id === id);
  if (!ready) return <section>Preparing the floor…</section>;
  return (
    <section className="plan">
      <Link href="/" className="under">
        ← Home
      </Link>
      <h1>Choose your table</h1>
      <div className="toolbar">
        <button className="outlineBtn" onClick={() => editing(true)}>
          {current
            ? day(current.date) +
              " · " +
              pretty(current.time) +
              " · " +
              current.guests +
              " guests · Edit"
            : "Choose date and time"}
        </button>
        <div className="filters">
          {(["3D", "2D", "List"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={m === view}
              onClick={() => update({ view: m })}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <small>{notice} All times in Dhaka.</small>
      {message && <p role="alert">{message}</p>}
      <div className="workspace">
        <div>
          {view === "3D" ? (
            <Viewer {...{ states, pick, id }} />
          ) : view === "List" ? (
            <div className="rows">
              {tables.map((t, i) => (
                <button
                  key={t.id}
                  aria-pressed={id === t.id}
                  onClick={() => pick(t.id)}
                >
                  <b>{t.id}</b>
                  <span>
                    {t.zone} · {t.capacity}
                  </span>
                  <span data-availability={states[i]}>
                    {symbols[states[i]]} {states[i]}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <svg
              className="map"
              viewBox="0 0 360 328"
              aria-label="Seating plan"
            >
              <path
                d={`M${150 + floor.entryX * 26} 315H6V8H354V315H${210 + floor.entryX * 26}`}
                stroke="#a88b5c"
                fill="none"
                strokeWidth="3"
              />
              <text x="180" y="24">
                WINDOWS
              </text>
              {tables.map((t, i) => (
                <g
                  role="button"
                  aria-label={t.id + " " + states[i]}
                  aria-pressed={id === t.id}
                  key={t.id}
                  tabIndex={0}
                  transform={
                    "translate(" +
                    (180 + t.x * 26) +
                    " " +
                    (165 + t.z * 25) +
                    ")"
                  }
                  onClick={() => pick(t.id)}
                  onKeyDown={(e) => {
                    if (["Enter", " "].includes(e.key)) {
                      e.preventDefault();
                      pick(t.id);
                    }
                  }}
                >
                  {Array.from({ length: t.capacity }, (_, j) => (
                    <rect
                      key={j}
                      rx="3"
                      width="18"
                      height="8"
                      x={
                        -9 +
                        ((j % (t.capacity / 2)) - (t.capacity / 2 - 1) / 2) * 25
                      }
                      y={j < t.capacity / 2 ? -34 : 26}
                      fill="#806f60"
                    />
                  ))}
                  <rect
                    x="-44"
                    y="-24"
                    width="88"
                    height="48"
                    rx={t.shape === "round" ? 24 : 5}
                    data-availability={states[i]}
                    stroke={id === t.id ? "#80caff" : "transparent"}
                    strokeWidth="3"
                  />
                  <text y="-2">
                    {symbols[states[i]]} {t.id}
                  </text>
                  <text y="14">{t.capacity} seats</text>
                </g>
              ))}
              <text x={180 + floor.entryX * 26} y="319">
                ↑ Entry
              </text>
            </svg>
          )}
          {current ? (
            <div className="legend">
              {Object.entries(symbols)
                .filter(([s]) => s !== "Unchecked")
                .map(([s, icon]) => (
                  <span key={s} data-availability={s}>
                    {icon} {s}
                  </span>
                ))}
            </div>
          ) : (
            <p className="hint">
              Choose a date and time to check availability.
            </p>
          )}
        </div>
        <aside
          aria-live="polite"
          className={"box " + (open && selected ? "sheet" : "")}
        >
          {open && selected && status ? (
            <>
              <button
                className="close"
                aria-label="Dismiss table"
                onClick={() => inspect(false)}
              >
                <X />
              </button>
              <h3>Table {id}</h3>
              <p>
                {selected.zone} · Up to {selected.capacity} guests
                <br />
                {selected.shape === "round"
                  ? "Round timber table"
                  : selected.id === "T07"
                    ? "Bench and two chairs"
                    : selected.capacity === 6
                      ? "Cream group seating"
                      : "Rectangular table"}
              </p>
              {current && (
                <span data-availability={status}>
                  {symbols[status]} {status}
                </span>
              )}
              {!current ? (
                <button className="btn" onClick={() => editing(true)}>
                  Choose date and time
                </button>
              ) : status === "Selected" ? (
                <Link className="btn" href="/reservations/details">
                  Continue reservation
                </Link>
              ) : (
                <p>
                  {status === "Insufficient capacity"
                    ? "Choose a larger table."
                    : "This table cannot be reserved. Choose another."}
                </p>
              )}
            </>
          ) : (
            <>
              <h3>Explore the room</h3>
              <p>
                Choose a table to see its capacity, seating area and
                availability.
              </p>
            </>
          )}
        </aside>
      </div>
      {edit && (
        <Modal
          title="Edit visit"
          kind="visitModal"
          close={() => editing(false)}
        >
          <VisitForm
            done={(v) => {
              editing(false);
              window.history.replaceState(null, "", url(v));
              inspect(true);
            }}
          />
        </Modal>
      )}
    </section>
  );
}
