"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h2>We couldn’t load this page.</h2>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
