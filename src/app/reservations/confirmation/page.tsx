import Checkout from "@/features/Checkout";
export const metadata = { title: "Reservation confirmation" };
export default function Page() {
  return <Checkout step="confirmation" />;
}
