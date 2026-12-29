import { Contact, Invite } from "@/components/shared";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <>
      <section className="light">
        <h1>Contact & directions</h1>
        <Contact />
      </section>
      <Invite />
    </>
  );
}
