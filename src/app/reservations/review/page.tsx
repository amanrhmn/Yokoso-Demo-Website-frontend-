import Checkout from "@/features/Checkout";
export const metadata = { title: "Reservation review" };
export default function Page() {
  return <Checkout step="review" />;
}
