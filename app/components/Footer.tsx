import Image from "next/image";

export default function Footer() {
  return (
    <footer className="site-footer">
      <section className="footer-newsletter" aria-labelledby="newsletter-heading">
        <h2 id="newsletter-heading">NEWSLETTER</h2>

        <label htmlFor="newsletter-email">SUBSCRIBE TO OUR NEWSLETTER</label>
        <div className="newsletter-signup">
          <input
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
          />
          {/* Connect the newsletter service before enabling subscriptions. */}
          <button type="button" disabled title="Newsletter signup coming soon">
            Subscribe
          </button>
        </div>
      </section>

      <p className="footer-contact">
        Have Questions?
        <br />
        Contact us:{" "}
        <a href="mailto:grcbrown@brown.edu">grcbrown@brown.edu</a>
      </p>

      <div className="footer-social-links" aria-label="Social media links">
        <a
          href="https://www.instagram.com/grcbrownu/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GRC Brown on Instagram (opens in a new tab)"
        >
          <Image src="/brand/instagram.png" alt="" width={32} height={32} />
        </a>

        {/* Fix when client gives link. */}
        <button
          type="button"
          disabled
          aria-label="LinkedIn link not yet configured"
          title="LinkedIn link not yet configured"
        >
          <Image src="/brand/linkedin.png" alt="" width={32} height={32} />
        </button>
      </div>

      <address className="footer-address">
        69 Brown Street, Providence, RI 02912
      </address>

      <p className="footer-copyright">
        GRC Group 2026 © All rights reserved
      </p>

      <p className="footer-disclaimer">
        The content of GRC Brown recognized student group websites is generated
        independently from Brown University. The statements, views, opinions,
        and information contained in the publication are personal to those of
        the authors and student group and do not necessarily reflect those of
        Brown University. The publication is not reviewed, approved, or endorsed
        by Brown University or its faculty or staff.
      </p>
    </footer>
  );
}
