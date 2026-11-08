import AccentLine from "../../components/AccentLine";
import ArrowLinks from "./ArrowLinks";
import LogoMosaic from "./LogoMosaic";
import { ourMission } from "../data";
import { latoLightItalic } from "../fonts";

export default function OurMission() {
  return (
    <section className="bg-[#f5f5f5] py-24">
      <div className="mx-auto grid w-[min(100%-32px,1240px)] items-start gap-12 lg:grid-cols-[680fr_500fr] lg:gap-15">
        <div className="lg:order-2">
          <AccentLine color={ourMission.accent} />
          <h2>{ourMission.heading}</h2>
          <p className="max-w-[470px]">{ourMission.body}</p>
          <ArrowLinks links={ourMission.links} />
        </div>
        <div className="lg:order-1 lg:mt-1">
          <LogoMosaic />
          <p
            className={`${latoLightItalic.className} mt-5 text-sm leading-[1.5] tracking-[0.03em] text-[#5a5a5a]`}
          >
            {ourMission.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
