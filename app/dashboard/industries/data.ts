import { getServices } from "@/app/lib/dashboard/services";

export async function getIndustriesPageData() {
  const services = getServices();
  const [clients, industries] = await Promise.all([services.clients.list(), services.industries.list()]);
  return { clients, industries };
}
