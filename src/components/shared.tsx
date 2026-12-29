import Link from "next/link";
import { site } from "@/data/site";
import { hh, pretty } from "@/domain/visit";
export const notice =
  "Interactive demonstration — table availability is simulated.";
export function Contact() {
  return (
    <div className="contact">
      <div>
        <h3>Visit Yōkoso</h3>
        <p>{site.address}</p>
        <a href={site.Directions}>Google Maps directions ↗</a>
      </div>
      <div>
        <h3>Opening hours</h3>
        <p>
          Sat – Thu　{pretty(hh(site.open))} – {pretty(hh(site.close))}
          <br />
          Friday　{pretty(hh(site.friday))} – {pretty(hh(site.close))}
        </p>
      </div>
      <div>
        <h3>Get in touch</h3>
        <a href={"tel:" + site.phone.replaceAll(" ", "")}>{site.phone}</a>
        <div className="flex gap-5">
          <a href={site.Facebook}>Facebook ↗</a>
          <a href={site.Instagram}>Instagram ↗</a>
        </div>
      </div>
    </div>
  );
}
export function Invite() {
  return (
    <div className="invite">
      <h2>
        Join us <em>at Yōkoso.</em>
      </h2>
      <Link className="btn" href="/reservations">
        Reserve a Table
      </Link>
    </div>
  );
}
