import PageHeader from "../components/PageHeader";
import OurExpertise from "./components/OurExpertise";
import OurProcess from "./components/OurProcess";
import PastClients from "./components/PastClients";
import WorkWithGrc from "./components/WorkWithGrc";
import { getClientsPageData } from "./data";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await getClientsPageData();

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
