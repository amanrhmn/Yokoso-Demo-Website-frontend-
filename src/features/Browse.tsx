"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { categories, dishes, gallery } from "@/data/menu";
import { Modal } from "@/components/ui";
export default function Browse({ food = false }: { food?: boolean }) {
  const params = useSearchParams(),
    [cat, set] = useState(params.get("category") || "All"),
    [q, search] = useState(""),
    [index, show] = useState(-1),
    trigger = useRef<HTMLButtonElement | null>(null);
  const items: (
    (typeof gallery)[number] | ((typeof dishes)[number] & { caption: string })
  )[] = food ? dishes.map((d) => ({ ...d, caption: d.name })) : gallery;
  const results = items.filter(
    (i) =>
      (cat === "All" || cat === i.category) &&
      i.caption.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const current = results[index];
  const move = (n: number) =>
    show((i) => (i + n + results.length) % results.length);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    if (!food && index >= 0) window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, food, results.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section>
      <div className="eyebrow">Yōkoso · Sylhet</div>
      <h1>{food ? "The menu" : "Gallery"}</h1>
      <p>
        {food
          ? "Sample dishes and BDT prices are provisional. Images illustrate menu categories."
          : "AI-generated previews of the space and cuisine."}
      </p>
      {food && (
        <input
          type="search"
          value={q}
          aria-label="Search dishes"
          placeholder="Search dishes"
          onChange={(e) => search(e.target.value)}
        />
      )}
      <div className="filters">
        {[
          "All",
          ...(food
            ? categories
            : ["Interiors", "Food", "Dining experience", "Details"]),
        ].map((c) => (
          <button key={c} aria-pressed={cat === c} onClick={() => set(c)}>
            {c}
          </button>
        ))}
      </div>
      <div
        className="flex items-center justify-between mb-6"
        aria-live="polite"
      >
        {results.length} {food ? "dishes" : "images"}
        <button
          className="under"
          onClick={() => {
            search("");
            set("All");
          }}
        >
          Clear filters
        </button>
      </div>
      {!results.length && (
        <p>No matches. Try another category or clear the filters.</p>
      )}
      <div className="gridCards">
        {results.map((d, i) => (
          <motion.button
            initial={false}
            animate={{ opacity: 1 }}
            key={d.caption}
            onClick={(e) => {
              trigger.current = e.currentTarget;
              show(i);
            }}
          >
            <Image
              src={d.image}
              width={520}
              height={520}
              alt={"alt" in d ? d.alt : ""}
            />
            <h3>{d.caption}</h3>
            {"price" in d && (
              <>
                <p>{d.description}</p>
                <strong>
                  ৳{d.price} · {d.status}
                  {d.featured ? " · Featured" : ""}
                </strong>
              </>
            )}
          </motion.button>
        ))}
      </div>
      {current && (
        <Modal
          kind={food ? "dish" : "lightbox"}
          title={current.caption}
          close={() => {
            show(-1);
            requestAnimationFrame(() => trigger.current?.focus());
          }}
        >
          <Image
            src={current.image}
            alt={"alt" in current ? current.alt : current.caption}
            width={800}
            height={800}
          />
          <h3>{current.caption}</h3>
          {"price" in current ? (
            <>
              <p>
                {current.category} · ৳{current.price} · {current.status}
                {current.featured ? " · Featured" : ""}
              </p>
              {current.description}
            </>
          ) : (
            <div className="actions">
              <button onClick={() => move(-1)}>← Previous</button>
              <button onClick={() => move(1)}>Next →</button>
            </div>
          )}
        </Modal>
      )}
    </section>
  );
}
