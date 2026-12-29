import Checkout from "@/features/Checkout";
export const metadata = { title: "Reservation details" };
export default function Page() {
  return <Checkout step="details" />;
}
