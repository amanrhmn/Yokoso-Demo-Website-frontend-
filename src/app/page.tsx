import Link from "next/link";
import Image from "next/image";
import {
  Box,
  ArrowUpRight,
  ChevronDown,
  Fish,
  Utensils,
  Soup,
  UsersRound,
  Rotate3D,
} from "lucide-react";
import { tour, floor } from "@/data/site";
import { dishes, categories, gallery } from "@/data/menu";
import VisitForm from "@/features/VisitForm";
import { Invite } from "@/components/shared";
export default function Home() {
  return (
    <>
      <div className="hero">
        <Image
          fill
          priority
          src="/images/hero.webp"
          alt=""
          sizes="(max-width:960px) 1650px, 100vw"
          quality={75}
        />
        <div className="intro">
          <div className="eyebrow">Pan-Asian Dining · Sylhet</div>
          <h1>
            A taste of Asia,
            <br />
            <em>in Sylhet.</em>
          </h1>
          <p>Sushi, ramen and dim sum in Mirboxtula.</p>
          <div className="actions">
            <Link prefetch={false} href={tour} className="btn">
              <Box /> Explore 3D Tour
            </Link>
            <Link className="under" href="/menu">
              Explore Menu <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <VisitForm />
        <a className="scroll" href="#highlights">
          Scroll to explore
          <ChevronDown size={20} />
        </a>
      </div>
      <div id="highlights">
        {[Fish, Utensils, Soup, UsersRound].map((Icon, i) => (
          <Link
            key={i}
            href={
              i === 3
                ? "/reservations"
                : "/menu?category=" + ["Sushi", "Dim%20Sum", "Ramen"][i]
            }
          >
            <span>
              <Icon />
              {["Sushi", "Dim Sum", "Ramen", "Group Dining"][i]}
            </span>
          </Link>
        ))}
      </div>
      <section className="split light">
        <Link prefetch={false} href={tour} className="poster">
          <Image
            src={floor.preview}
            width={1200}
            height={850}
            alt="Explore the dining room in 3D"
          />
          <span>
            <Rotate3D />
            360°
          </span>
        </Link>
        <div>
          <div className="eyebrow">Explore our space</div>
          <h2>
            Step inside <em>Yōkoso.</em>
          </h2>
          <p>
            Explore the window seats and round tables, then see the room from
            your seat before you choose.
          </p>
          <Link prefetch={false} className="btn" href={tour}>
            <Box />
            Start 3D Tour
          </Link>
        </div>
      </section>
      <section>
        <div className="eyebrow">Gallery</div>
        <h2>In the dining room</h2>
        <div className="gridCards">
          {gallery.slice(0, 3).map((g) => (
            <Link
              href={
                "/gallery?category=Interiors&item=" +
                encodeURIComponent(g.caption)
              }
              key={g.caption}
            >
              <Image width={600} height={600} src={g.image} alt="" />
              <h3>{g.caption}</h3>
            </Link>
          ))}
        </div>
        <Link className="under" href="/gallery">
          View gallery ↗
        </Link>
      </section>
      <section className="light featured">
        <div className="eyebrow">From the kitchen</div>
        <h2>Featured dishes</h2>
        <div className="gridCards">
          {dishes.slice(0, 6).map((d) => (
            <Link
              key={d.id}
              href={
                "/menu?category=" +
                encodeURIComponent(d.category) +
                "&item=" +
                encodeURIComponent(d.name)
              }
            >
              <Image width={400} height={400} src={d.image} alt={d.alt} />
              <h3>{d.name}</h3>
              <span className="dishMeta">
                {d.category} · ৳{d.price}
              </span>
            </Link>
          ))}
        </div>
        <div className="filters rail">
          {categories.map((c) => (
            <Link key={c} href={"/menu?category=" + c}>
              {c}
            </Link>
          ))}
        </div>
        <Link href="/menu" className="btn">
          Full menu ↗
        </Link>
      </section>
      <section className="split">
        <Image
          src="/images/room3.webp"
          alt="Chopsticks and ceramics"
          width={620}
          height={620}
        />
        <div>
          <div className="eyebrow">Our story</div>
          <h2>Asia at one table</h2>
          <p>
            At Yōkoso in Mirboxtula, Japanese, Chinese and Thai influences come
            together over shared plates.
          </p>
          <Link href="/about" className="under">
            Our Story ↗
          </Link>
        </div>
      </section>
      <Invite />
    </>
  );
}
