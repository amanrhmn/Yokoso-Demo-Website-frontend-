import Browse from "@/features/Browse";
import { Suspense } from "react";
export const metadata = { title: "Menu" };
export default function Page() {
  return (
    <Suspense fallback={<section>Loading…</section>}>
      <Browse food />
    </Suspense>
  );
}
