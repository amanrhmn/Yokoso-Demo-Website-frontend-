"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBooking, update, restart } from "@/stores/booking";
import { tables } from "@/data/site";
import { contact, valid, pretty, day, url, type Guest } from "@/domain/visit";
import { getAvailability, createReservation, resetDemo } from "@/services/demo";
import { notice } from "@/components/shared";
export default function Checkout({ step }: { step: string }) {
  const router = useRouter(),
    { visit, guest, refCode, id } = useBooking(),
    table = tables.find((t) => t.id === id),
    [ready, set] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Guest>({ resolver: zodResolver(contact), defaultValues: guest });
  const finish = step === "confirmation";
  useEffect(() => {
    if (refCode && guest && table && visit) {
      if (!finish) router.replace("/reservations/confirmation");
      else set(true);
    } else if (!valid(visit)) router.replace("/reservations");
    else if (!table || getAvailability(table, visit) !== "Available")
      router.replace(url(visit));
    else if (step !== "details" && !guest)
      router.replace("/reservations/details");
    else if (finish) router.replace("/reservations/review");
    else set(true);
  }, [step, visit, guest, table, refCode, finish, router]);
  if (!ready || !visit || !table)
    return <section>Checking your visit…</section>;
  function submit() {
    if (!guest || !visit || !id || useBooking.getState().refCode) return;
    const ref = createReservation(id, visit, guest);
    if (ref) {
      update({ refCode: ref });
      router.replace("/reservations/confirmation");
    } else {
      update({
        id: undefined,
        message: "Your visit is no longer available. Choose again.",
      });
      router.replace("/floor-plan?mode=book");
    }
  }
  return (
    <section className="backdrop">
      <div className="box checkout">
        <div className="eyebrow">Reservation · {finish ? "Demo" : step}</div>
        <div
          className="progressDots"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={finish ? 3 : step === "review" ? 2 : 1}
          aria-label="Booking progress"
        >
          {["Details", "Review", "Confirmation"].map((s, i) => (
            <span
              key={s}
              className={
                i <= (finish ? 2 : step === "review" ? 1 : 0) ? "done" : ""
              }
            />
          ))}
        </div>
        <h2>
          {finish
            ? "Demo complete"
            : step === "review"
              ? "Review your visit"
              : "Your details"}
        </h2>
        <small>{notice}</small>
        {finish && (
          <p role="status">
            This is a preview. Your reservation has not been sent to Yōkoso.
            <br />
            <strong>{refCode}</strong>
          </p>
        )}
        <p>
          {day(visit.date)} · {pretty(visit.time)} Dhaka
          <br />
          {visit.guests} {visit.guests === 1 ? "guest" : "guests"} · {id} ·{" "}
          {table.zone}
        </p>
        {!finish && (
          <Link className="under" href={url(visit)}>
            Edit visit or table
          </Link>
        )}
        {step === "details" ? (
          <form
            noValidate
            onSubmit={handleSubmit((data) => {
              update({ guest: data });
              router.push("/reservations/review");
            })}
          >
            {(["name", "phone", "email", "requests"] as const).map((k, i) => (
              <label key={k}>
                {
                  [
                    "Full name",
                    "Phone number",
                    "Email (optional)",
                    "Special requests (optional)",
                  ][i]
                }
                {k === "requests" ? (
                  <textarea {...register(k)} />
                ) : (
                  <input
                    autoComplete={k}
                    type={["text", "tel", "email"][i]}
                    {...register(k)}
                    aria-invalid={!!errors[k]}
                  />
                )}
                {errors[k] && <span role="alert">{errors[k]?.message}</span>}
              </label>
            ))}
            <button className="btn">Review reservation</button>
          </form>
        ) : (
          guest && (
            <>
              <h3>{guest.name}</h3>
              {finish ? (
                <div className="actions">
                  {["Start another demo", "Reset demo"].map((text, i) => (
                    <button
                      className={i ? "under" : "btn"}
                      key={text}
                      onClick={() => {
                        if (i) resetDemo();
                        restart();
                        router.replace("/reservations");
                      }}
                    >
                      {text}
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <p>
                    {guest.phone}
                    <br />
                    {guest.email}
                    <br />
                    {guest.requests || "No special requests"}
                  </p>
                  <div className="actions">
                    <Link className="under" href="/reservations/details">
                      Edit details
                    </Link>
                    <button
                      className="btn"
                      disabled={!!refCode}
                      onClick={submit}
                    >
                      Create demo reservation
                    </button>
                  </div>
                </>
              )}
            </>
          )
        )}
      </div>
    </section>
  );
}
