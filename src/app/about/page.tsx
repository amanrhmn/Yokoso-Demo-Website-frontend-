import Image from "next/image";
import Link from "next/link";
import { tour } from "@/data/site";
import { Invite } from "@/components/shared";
export const metadata = { title: "Our Story" };
export default function Page() {
  return (
    <>
      <section className="split story">
        <Image
          width={620}
          height={620}
          src="/images/room1.webp"
          alt="Illustration of round table seating"
        />
        <div>
          <div className="eyebrow">Mirboxtula · Sylhet</div>
          <h1>Our story</h1>
          <p>
            On the second floor of Al-Madani Tower, Yōkoso brings Japanese,
            Chinese and Thai cooking to the same table. Start with a basket of
            dim sum, share a sushi roll or settle in with a bowl of ramen.
          </p>
          <p>
            Window tables make space for two. In the main room, burgundy chairs
            gather around timber tables for shared meals.
          </p>
          <Link className="under" href="/contact">
            Hours and directions ↗
          </Link>
          <div className="actions">
            <Link className="btn" href="/menu">
              Explore Menu
            </Link>
            <Link prefetch={false} href={tour}>
              Explore 3D Tour ↗
            </Link>
          </div>
        </div>
      </section>
      <Invite />
    </>
  );
}
