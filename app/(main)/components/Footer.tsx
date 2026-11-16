export default function Footer() {
    const date = new Date();

    return (
        <footer className="bg-linear-160 from-[#17396b] via-[#165281] to-[#39b0bd] text-white">
            <div className="flex flex-col gap-5 my-10 mx-10 md:mx-25 xl:max-w-5xl xl:mx-auto">
                <h3>About</h3>

                <p className="text-[16px] leading-6">
                    Founded in Fall of 2020, GRC Brown is an innovative,
                    student-run consulting group and think tank at Brown
                    University. We offer advisory and analytics solutions
                    covering a wide range of disciplines, including business
                    development, revenue enhancement, and new market expansion.
                </p>

                <h3>Contact us</h3>

                <p className="text-[16px] leading-6 max-w-3xl">
                    For inquiries, please email us at{" "}
                    <a
                        href="mailto:grcbrown@brown.edu"
                        target="_blank"
                        className="font-semibold"
                    >
                        grcbrown@brown.edu
                    </a>
                    . You can also find us on Instagram:{" "}
                    <a
                        href="https://www.instagram.com/grcbrownu"
                        target="_blank"
                        className="font-semibold"
                    >
                        @grcbrownu
                    </a>
                    .
                </p>

                {/* <h3>Subscribe to our newsletter</h3>

                <div>
                    <input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="bg-white"
                    />
                    <button
                        type="button"
                        disabled
                        title="Newsletter signup coming soon"
                    >
                        Subscribe
                    </button>
                </div> */}

                <hr className="border-t border-white/30" />

                <p className="text-sm leading-6">
                    The content of UCS recognized student group websites is
                    generated independently from Brown University. The
                    statements, views, opinions, and information contained in
                    the publication are personal to those of the authors and
                    student group and do not necessarily reflect those of Brown
                    University. The publication is not reviewed, approved, or
                    endorsed by Brown University or its faculty or staff.
                </p>

                <p className="text-sm">
                    &copy; GRC Brown {date.getFullYear()}. All rights reserved.
                    Developed by{" "}
                    <a
                        href="https://www.fullstackatbrown.com/"
                        target="_blank"
                        className="font-semibold"
                    >
                        Full Stack at Brown
                    </a>
                    .
                </p>
            </div>
        </footer>
    );
}
