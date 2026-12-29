"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock3,
  UsersRound,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { useBooking, applyVisit } from "@/stores/booking";
import {
  slots,
  pretty,
  nextVisit,
  valid,
  url,
  type Visit,
  day,
} from "@/domain/visit";
import { site } from "@/data/site";
import { notice } from "@/components/shared";
import { Button } from "@/components/ui";
export default function VisitForm({ done }: { done?: (v: Visit) => void }) {
  const router = useRouter(),
    [v, set] = useState<Visit>(),
    [error, warn] = useState("");
  useEffect(() => {
    function refresh() {
      const current = useBooking.getState().visit;
      set((old) => {
        const guests = old?.guests || current?.guests || 2;
        return valid(old)
          ? old
          : valid(current)
            ? current
            : { ...nextVisit(), guests };
      });
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, []);
  function change(p: Partial<Visit>) {
    if (!v) return;
    const next = { ...v, ...p };
    if (p.date && !slots(next.date).includes(next.time))
      next.time = slots(next.date)[0] || "";
    set(next);
    warn("");
    if (!done && valid(next)) applyVisit(next);
  }
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid(v))
          return warn("Choose a future service time for 1–6 guests.");
        applyVisit(v);
        if (done) done(v);
        else router.push(url(v));
      }}
    >
      <h2>{done ? "Your visit" : "Reserve a Table"}</h2>
      {v ? (
        <>
          <label>
            <CalendarDays />
            Date<strong>{v.date ? day(v.date) : "Choose date"}</strong>
            <ChevronDown />
            <input
              aria-label="Date"
              type="date"
              min={nextVisit().date}
              value={v.date}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
              onChange={(e) => change({ date: e.target.value })}
            />
          </label>
          <label>
            <Clock3 />
            Time<strong>{v.time ? pretty(v.time) : "No service"}</strong>
            <ChevronDown />
            <select
              aria-label="Time"
              value={v.time}
              onChange={(e) => change({ time: e.target.value })}
            >
              {slots(v.date).map((t) => (
                <option key={t} value={t}>
                  {pretty(t)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <UsersRound />
            Guests
            <strong>
              {v.guests > 6 ? "7+" : v.guests}{" "}
              {v.guests === 1 ? "Guest" : "Guests"}
            </strong>
            <ChevronDown />
            <select
              aria-label="Guests"
              value={v.guests}
              onChange={(e) => change({ guests: +e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n === 7 ? "7+" : n}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <p role="status">Checking service times…</p>
      )}
      {v && v.guests > 6 && (
        <p>
          Up to six guests online.{" "}
          <a href={"tel:" + site.phone}>Call for larger groups</a>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <Button disabled={!v}>
        {done ? "Check availability" : "Find a Table"}
        <ArrowRight size={19} />
      </Button>
      <small>{notice}</small>
    </form>
  );
}
