"use client";
import { useEffect, useState, useRef } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { categories, dishes, gallery } from "@/data/menu";
import { Modal } from "@/components/ui";
export default function Browse({ food = false }: { food?: boolean }) {
  const swipe = useRef<[number, number] | null>(null);
  const params = useSearchParams(),
    [cat, set] = useState(params.get("category") || "All"),
    [q, search] = useState(""),
    [index, show] = useState(-1),
    deep = useRef(false),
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
  useEffect(() => {
    if (deep.current) return;
    deep.current = true;
    const name = params.get("item");
    if (name) {
      const i = results.findIndex((d) => d.caption === name);
      if (i >= 0) {
        trigger.current = document.querySelectorAll<HTMLButtonElement>(
          ".browse .gridCards button",
        )[i];
        show(i);
      }
    }
    document
      .querySelector(".browse .rail [aria-pressed=true]")
      ?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: "instant",
      });
  }, [params, results]);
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
    <section className="browse">
      <div className="eyebrow">Yōkoso · Sylhet</div>
      <h1>{food ? "The menu" : "Gallery"}</h1>
      <p>
        {food
          ? "Sample prices in BDT · AI-generated dish previews."
          : "AI-generated previews of the space and cuisine."}
      </p>
      <div className="browseBar">
        {food && (
          <div className="searchBox">
            <Search size={18} />
            <input
              type="search"
              value={q}
              aria-label="Search dishes"
              placeholder="Search dishes"
              onChange={(e) => {
                search(e.target.value);
                const bar = e.target.closest(".browseBar");
                if (bar && bar.getBoundingClientRect().top <= 0)
                  window.scrollTo({
                    top: (bar as HTMLElement).offsetTop,
                    behavior: "instant",
                  });
              }}
            />
          </div>
        )}
        <div className="filters rail" aria-label="Categories">
          {[
            "All",
            ...(food
              ? categories
              : ["Interiors", "Food", "Dining experience", "Details"]),
          ].map((c) => (
            <button
              key={c}
              aria-pressed={cat === c}
              onClick={(e) => {
                set(c);
                e.currentTarget.scrollIntoView({
                  inline: "center",
                  block: "nearest",
                });
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="resultLine" aria-live="polite">
          {results.length}{" "}
          {food
            ? results.length === 1
              ? "dish"
              : "dishes"
            : results.length === 1
              ? "image"
              : "images"}
          <button
            className="under"
            onClick={() => {
              search("");
              set("All");
              document.querySelector(".browse .rail")?.scrollTo(0, 0);
              window.scrollTo(0, 0);
            }}
          >
            Clear filters
          </button>
        </div>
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
            <div className="cardHeading">
              <h3>{d.caption}</h3>
              {"price" in d ? <b>৳{d.price}</b> : <ArrowUpRight size={20} />}
            </div>
            {"price" in d && (
              <>
                <p>{d.description}</p>
                <strong>
                  {d.status}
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
            if (params.has("item")) {
              const u = new URL(location.href);
              u.searchParams.delete("item");
              window.history.replaceState(null, "", u);
            }
            requestAnimationFrame(() => trigger.current?.focus());
          }}
        >
          <Image
            src={current.image}
            onTouchStart={(e) => {
              swipe.current =
                !food && e.touches.length === 1
                  ? [e.touches[0].clientX, e.touches[0].clientY]
                  : null;
            }}
            onTouchEnd={(e) => {
              const p = swipe.current;
              swipe.current = null;
              if (!p || !e.changedTouches.length) return;
              const dx = e.changedTouches[0].clientX - p[0],
                dy = e.changedTouches[0].clientY - p[1];
              if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
                move(dx < 0 ? 1 : -1);
            }}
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
              <span>
                {index + 1} / {results.length}
              </span>
              <button onClick={() => move(1)}>Next →</button>
            </div>
          )}
        </Modal>
      )}
    </section>
  );
}
