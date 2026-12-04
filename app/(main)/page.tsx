import Events from "./home/components/Events";
import HomeHero from "./home/components/HomeHero";
import OurMission from "./home/components/OurMission";
import OurPeople from "./home/components/OurPeople";
import WhereWeGo from "./home/components/WhereWeGo";
import { getHomePageData } from "./home/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { events } = await getHomePageData();

  return (
    <main>
      <HomeHero />
      <OurPeople />
      <OurMission />
      <WhereWeGo />
      <Events events={events} />
    </main>
  );
}
