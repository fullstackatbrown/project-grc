export type Step = { month: string; title: string; subtitle: string };

export const testimonial = {
  quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor",
  clientName: "Client Name",
};

export const workWithGrc = {
  heading: "Work with GRC",
  body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
  ctaLabel: "Get in touch",
  ctaHref: "/contact",
};

export const pastClients = Array.from({ length: 8 }, (_, i) => ({
  name: `Past client ${i + 1}`,
}));

export const processSteps: { fall: Step[]; spring: Step[] } = {
  fall: [
    { month: "September", title: "Introductory Meeting", subtitle: "with Project Lead & Team" },
    { month: "September", title: "Research Kickoff", subtitle: "Scoping and literature review" },
    { month: "October", title: "Data Collection", subtitle: "Interviews and analysis" },
    { month: "October", title: "Midterm Check-in", subtitle: "with Client" },
    { month: "November", title: "Drafting Recommendations", subtitle: "Internal review" },
    { month: "December", title: "Final Presentation of Recommendations", subtitle: "to Client" },
  ],
  spring: [
    { month: "February", title: "Introductory Meeting", subtitle: "with Project Lead & Team" },
    { month: "February", title: "Project Scoping", subtitle: "Aligning on deliverables" },
    { month: "March", title: "Fieldwork", subtitle: "Research and synthesis" },
    { month: "March", title: "Midterm Check-in", subtitle: "with Client" },
    { month: "April", title: "Report Writing", subtitle: "Peer review" },
    { month: "May", title: "Final Presentation of Recommendations", subtitle: "to Client" },
  ],
};

export const expertise: { title: string; bullets: string[]; sampleHref: string }[] = [
  {
    title: "Global Health",
    bullets: ["21st century diseases", "Digital healthcare", "Healthcare finance & management"],
    sampleHref: "#",
  },
  {
    title: "Environment",
    bullets: ["Renewable energy", "Climate change", "Biodiversity & nature", "Waste management"],
    sampleHref: "#",
  },
  {
    title: "Education",
    bullets: [
      "Youth education",
      "Women empowerment",
      "Role of social media, IoT, and AI/ML in education",
    ],
    sampleHref: "#",
  },
  {
    title: "Development",
    bullets: [
      "Food and agriculture",
      "Infrastructure/transport",
      "Development economics",
      "Sharing economy",
    ],
    sampleHref: "#",
  },
];
