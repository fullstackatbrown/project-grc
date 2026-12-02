import { getAllClients } from "@/app/lib/clients";
import PageHeader from "../components/PageHeader";
import OurExpertise from "./components/OurExpertise";
import OurProcess from "./components/OurProcess";
import PastClients from "./components/PastClients";
import WorkWithGrc from "./components/WorkWithGrc";

export default async function ClientsPage() {
  const clients = await getAllClients();

  return (
    <main>
      <PageHeader headerTitle="Our clients" />
      <WorkWithGrc />
      <PastClients clients={clients} />
      <OurProcess />
      <OurExpertise />
    </main>
  );
}
