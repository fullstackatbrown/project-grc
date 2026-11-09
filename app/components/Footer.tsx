import Image from "next/image";

export default function Footer() {
    return (
        <footer className="bg-linear-160 from-[#17396b] to-[#39b0bd] text-white p-10">
            <section className="max-w-5xl mx-auto">
                <h3>About GRC at Brown</h3>
                <h3>Subscribe to our Newsletter</h3>

                <div className="newsletter-signup">
                    <input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                    />
                    {/* Connect the newsletter service before enabling subscriptions. */}
                    <button
                        type="button"
                        disabled
                        title="Newsletter signup coming soon"
                    >
                        Subscribe
                    </button>
                </div>

                <p className="footer-contact">
                    Have Questions?
                    <br />
                    Contact us:{" "}
                    <a href="mailto:grcbrown@brown.edu">grcbrown@brown.edu</a>
                </p>

                <div
                    className="footer-social-links"
                    aria-label="Social media links"
                >
                    <a
                        href="https://www.instagram.com/grcbrownu/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GRC Brown on Instagram (opens in a new tab)"
                    >
                        <Image
                            src="/brand/instagram.png"
                            alt=""
                            width={32}
                            height={32}
                        />
                    </a>

                    {/* Fix when client gives link. */}
                    <button
                        type="button"
                        disabled
                        aria-label="LinkedIn link not yet configured"
                        title="LinkedIn link not yet configured"
                    >
                        <Image
                            src="/brand/linkedin.png"
                            alt=""
                            width={32}
                            height={32}
                        />
                    </button>
                </div>

                <address className="footer-address">
                    69 Brown Street, Providence, RI 02912
                </address>

                <p className="text-sm max-w-4xl leading-6">
                    The content of UCS recognized student group websites is
                    generated independently from Brown University. The
                    statements, views, opinions, and information contained in
                    the publication are personal to those of the authors and
                    student group and do not necessarily reflect those of Brown
                    University. The publication is not reviewed, approved, or
                    endorsed by Brown University or its faculty or staff.
                </p>

                <p className="text-sm">
                    Developed by <a>Full Stack at Brown</a>.
                </p>

                <p className="text-sm">
                    &copy; GRC Group 2026. All rights reserved.
                </p>
            </section>
        </footer>
    );
}
