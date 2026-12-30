import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";
import "./polish.css";
import Nav from "@/components/Nav";
import { Contact } from "@/components/shared";
export const metadata = {
  icons: { icon: "/images/logo.png" },
  title: {
    default: "Yōkoso | Pan-Asian Dining in Sylhet",
    template: "%s | Yōkoso",
  },
  description:
    "Explore the dining room and sample menu at Yōkoso in Mirboxtula, Sylhet.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <footer>
          <Contact />
          <small>
            Yōkoso · Interactive concept by Ultra Bulb IT · AI-generated imagery
            and illustrative seating. Hours and prices subject to confirmation.
          </small>
        </footer>
      </body>
    </html>
  );
}
