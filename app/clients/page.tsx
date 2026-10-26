import ClientsHero from "./components/ClientsHero";
import OurExpertise from "./components/OurExpertise";
import OurProcess from "./components/OurProcess";
import PastClients from "./components/PastClients";
import Testimonial from "./components/Testimonial";
import WorkWithGrc from "./components/WorkWithGrc";

export default function ClientsPage() {
  return (
    <main>
      <ClientsHero title="Our Clients">
        <Testimonial />
      </ClientsHero>
      <WorkWithGrc />
      <PastClients />
      <OurProcess />
      <OurExpertise />
    </main>
  );
}
