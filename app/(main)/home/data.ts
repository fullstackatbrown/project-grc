import { getAllEvents } from "@/app/lib/events";

export type HomeLink = { label: string; href: string };

export async function getHomePageData() {
  return { events: await getAllEvents() };
}

export const ourPeople = {
  accent: "navy" as const,
  heading: "Our people",
  body: "GRC Brown represents students from diverse academic backgrounds, who share a passion for problem-solving and social impact. We bring together analytical thinking, creativity, and collaboration to tackle complex challenges and deliver impactful solutions.",
  links: [
    { label: "More about us", href: "/members" },
    { label: "Join our team", href: "/apply" },
  ] satisfies HomeLink[],
  photo: {
    src: "/home/team.png",
    width: 1201,
    height: 800,
    alt: "GRC members in business attire posed together on the steps of a campus building",
  },
  roles: [
    {
      title: "Executive board",
      description:
        "Oversees club operations, supports members professional development, and works to expand GRC’s reach and partnerships.",
    },
    {
      title: "Analysts",
      description:
        "Work directly with clients to help solve their biggest challenges and make meaningful recommendations.",
    },
    {
      title: "Insights analysts",
      description:
        "Explore pressing global issues through meticulous research, producing articles that offer informed perspectives, highlight emerging trends, and foster meaningful discussions on business, policy, and social impact.",
    },
  ],
};

export const ourMission = {
  accent: "maroon" as const,
  heading: "Our mission",
  body: "To leverage research, strategic thinking, and varied interests to drive social impact. We partner with mission-driven organizations to maximize their growth, and solve their most pressing problems. We empower our members to become leaders who are conscientious and care about the world around them.",
  links: [
    { label: "Become a client", href: "/clients" },
    { label: "Read our insights articles", href: "/insights" },
  ] satisfies HomeLink[],
  caption: "Selected client engagements.",
};

export const whereWeGo = {
  accent: "brown" as const,
  heading: "Where we go",
  body: "Our members go on to build successful careers across industries, from consulting and finance to technology, public policy, and beyond. GRC equips its members with the skills, experiences, and professional network to thrive in their chosen career paths.",
};

export const events = {
  accent: "steel" as const,
  heading: "Events",
  body: "We are proud to host many professional development workshops, guest speakers, and volunteering events, all to help our members grow and thrive.",
};

export type MosaicTile = { span: 1 | 2 | 3; color: string };

export const mosaicTiles: MosaicTile[] = [
  { span: 2, color: "#A7D098" },
  { span: 3, color: "#6F9EB2" },
  { span: 2, color: "#C26565" },

  { span: 1, color: "#726767" },
  { span: 2, color: "#3438B5" },
  { span: 3, color: "#78A2CD" },
  { span: 1, color: "#E0D259" },

  { span: 2, color: "#D58B8B" },
  { span: 1, color: "#8A38F5" },
  { span: 2, color: "#737373" },
  { span: 2, color: "#000000" },

  { span: 2, color: "#B3AAAA" },
  { span: 3, color: "#C26565" },
  { span: 1, color: "#711A35" },
  { span: 1, color: "#D9D9D9" },
];
