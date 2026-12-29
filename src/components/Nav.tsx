"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { House, BookOpen, Box, CalendarDays, MapPin, Menu } from "lucide-react";
import { Modal } from "./ui";
import { tour } from "@/data/site";
const links = [
  "/",
  "/menu",
  tour,
  "/reservations",
  "/contact",
  "/about",
  "/gallery",
];
const names = [
  "Home",
  "Menu",
  "3D Tour",
  "Reservation",
  "Contact",
  "Our Story",
  "Gallery",
];
const icons = [House, BookOpen, Box, CalendarDays, MapPin];
export default function Nav() {
  const [open, set] = useState(false),
    path = usePathname();
  const link = (i: number, mobile = false) => {
    const Icon = icons[i];
    return (
      <Link
        key={i}
        prefetch={false}
        onClick={() => set(false)}
        href={links[i]}
        aria-current={path === links[i].split("?")[0] ? "page" : undefined}
      >
        {mobile && <Icon size={20} />}
        {names[i]}
      </Link>
    );
  };
  return (
    <>
      <header className={path === "/" ? "over" : ""}>
        <Link href="/" aria-label="Yōkoso home" className="logo">
          <span />
          <span />
        </Link>
        <nav>{[0, 1, 2, 6, 5, 4].map((i) => link(i))}</nav>
        <div className="flex items-center gap-5">
          <Link className="outlineBtn" href="/reservations">
            Reserve a Table
          </Link>
          <button
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => set(true)}
          >
            <Menu size={28} />
          </button>
        </div>
      </header>
      <nav className="mobile">{icons.map((_, i) => link(i, true))}</nav>
      {open && (
        <Modal title="Navigation" close={() => set(false)} kind="drawer">
          {links.map((_, i) => link(i))}
        </Modal>
      )}
    </>
  );
}
