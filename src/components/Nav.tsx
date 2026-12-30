"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  House,
  BookOpen,
  Box,
  CalendarDays,
  MapPin,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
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
  const link = (i: number, mode: "header" | "mobile" | "panel" = "header") => {
    const Icon = icons[i];
    return (
      <Link
        key={i}
        prefetch={false}
        onClick={() => set(false)}
        href={links[i]}
        aria-current={path === links[i].split("?")[0] ? "page" : undefined}
      >
        {mode === "mobile" && <Icon size={20} />}
        {names[i]}
        {mode === "panel" && (
          <ArrowUpRight aria-hidden size={19} strokeWidth={1.5} />
        )}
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
          <Dialog.Root open={open} onOpenChange={set}>
            <Dialog.Trigger aria-label="Open navigation">
              <Menu size={28} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="shade" />
              <Dialog.Content
                className="siteMenu"
                aria-describedby={undefined}
                onOpenAutoFocus={(event) => {
                  event.preventDefault();
                  (event.target as HTMLElement).focus({ preventScroll: true });
                }}
              >
                <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                <div className="siteMenuTop">
                  <Link
                    href="/"
                    className="logo"
                    aria-label="Yōkoso home"
                    onClick={() => set(false)}
                  >
                    <span />
                    <span />
                  </Link>
                  <Dialog.Close aria-label="Close navigation">
                    <X size={24} strokeWidth={1.5} />
                  </Dialog.Close>
                </div>
                <nav aria-label="Explore Yōkoso">
                  {[0, 1, 2, 6, 5, 4].map((i) => link(i, "panel"))}
                </nav>
                <div className="siteMenuBooking">
                  <Link
                    href="/reservations"
                    className="btn"
                    onClick={() => set(false)}
                  >
                    <CalendarDays size={19} /> Reserve a Table
                  </Link>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>
      <nav className="mobile">{icons.map((_, i) => link(i, "mobile"))}</nav>
    </>
  );
}
