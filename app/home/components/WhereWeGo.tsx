import AccentLine from "../../components/AccentLine";
import LogoMosaic from "./LogoMosaic";
import { whereWeGo } from "../data";

export default function WhereWeGo() {
  return (
    <section className="py-24">
      <div className="mx-auto grid w-[min(100%-32px,1240px)] items-start gap-12 lg:grid-cols-[500fr_680fr] lg:gap-15">
        <div>
          <AccentLine color={whereWeGo.accent} />
          <h2>{whereWeGo.heading}</h2>
          <p className="max-w-[450px]">{whereWeGo.body}</p>
        </div>
        <LogoMosaic className="lg:mt-1" />
      </div>
    </section>
  );
}
