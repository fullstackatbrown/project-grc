import Events from "./home/components/Events";
import HomeHero from "./home/components/HomeHero";
import OurMission from "./home/components/OurMission";
import OurPeople from "./home/components/OurPeople";
import WhereWeGo from "./home/components/WhereWeGo";
import { getAllEvents } from "../lib/events";

export default async function Home() {
  const events = await getAllEvents();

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
