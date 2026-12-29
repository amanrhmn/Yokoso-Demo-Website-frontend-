import Browse from "@/features/Browse";
import { Suspense } from "react";
export const metadata = { title: "Gallery" };
export default function Page() {
  return (
    <Suspense fallback={<section>Loading…</section>}>
      <Browse />
    </Suspense>
  );
}
