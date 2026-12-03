import { getAllClients } from "@/app/lib/clients";

export type Step = { month: string; title: string; subtitle: string };

export async function getClientsPageData() {
  return getAllClients();
}

export const testimonial = {
  quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor",
  clientName: "Client Name",
};

export const workWithGrc = {
  heading: "Work with GRC",
  body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  ctaLabel: "Get in touch",
  ctaHref: "mailto:grcbrown@brown.edu",
};

export const pastClients = Array.from({ length: 8 }, (_, i) => ({
  name: `Past client ${i + 1}`,
}));

export const processSteps: { fall: Step[]; spring: Step[] } = {
  fall: [
    { month: "September", title: "Introductory meeting", subtitle: "With project lead and team" },
    { month: "September", title: "Research kickoff", subtitle: "Scoping and literature review" },
    { month: "October", title: "Data collection", subtitle: "Interviews and analysis" },
    { month: "October", title: "Midterm check-in", subtitle: "With client" },
    { month: "November", title: "Drafting recommendations", subtitle: "Internal review" },
    { month: "December", title: "Final presentation of recommendations", subtitle: "To client" },
  ],
  spring: [
    { month: "February", title: "Introductory meeting", subtitle: "With project lead and team" },
    { month: "February", title: "Research kickoff", subtitle: "Scoping and literature review" },
    { month: "March", title: "Data collection", subtitle: "Interviews and analysis" },
    { month: "March", title: "Midterm check-in", subtitle: "With client" },
    { month: "April", title: "Drafting recommendations", subtitle: "Internal review" },
    { month: "May", title: "Final presentation of recommendations", subtitle: "To client" },
  ],
};

export const sampleProjectsHref = "#";

export const expertise: { title: string; bullets: string[] }[] = [
  {
    title: "Global Health",
    bullets: ["21st century diseases", "Digital healthcare", "Healthcare finance & management"],
  },
  {
    title: "Environment",
    bullets: ["Renewable energy", "Climate change", "Biodiversity & nature", "Waste management"],
  },
  {
    title: "Education",
    bullets: [
      "Youth education",
      "Women empowerment",
      "Role of social media, IoT, and AI/ML in education",
    ],
  },
  {
    title: "Development",
    bullets: [
      "Food and agriculture",
      "Infrastructure/transport",
      "Development economics",
      "Sharing economy",
    ],
  },
];
