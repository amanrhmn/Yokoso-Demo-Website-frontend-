import { Suspense } from "react";
import Plan from "@/features/Plan";
export const metadata = { title: "Dining floor" };
export default function Page() {
  return (
    <Suspense fallback={<section>Loading floor…</section>}>
      <Plan />
    </Suspense>
  );
}
