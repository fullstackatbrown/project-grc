import PageHeader from "../components/PageHeader";
import OurExpertise from "./components/OurExpertise";
import OurProcess from "./components/OurProcess";
import PastClients from "./components/PastClients";
import WorkWithGrc from "./components/WorkWithGrc";

export default function ClientsPage() {
  return (
    <main>
      <PageHeader headerTitle="Our Clients" />
      <WorkWithGrc />
      <PastClients />
      <OurProcess />
      <OurExpertise />
    </main>
  );
}
