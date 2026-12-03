import { getAllEvents } from "@/app/lib/events";

export type HomeLink = { label: string; href: string };

export async function getHomePageData() {
  return { events: await getAllEvents() };
}

export const ourPeople = {
  accent: "navy" as const,
  heading: "Our people",
  body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc libero urna, viverra quis convallis vel, bibendum et diam. Sed non nunc non mauris accumsan fermentum eu eget tortor. Vivamus ut sodales lorem. Sed euismod tellus eget tortor.",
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
        "Duis quis nulla sed metus consequat viverra at vel dui. Etiam quis sagittis dolor, eros diam pulvinar vitae.",
    },
    {
      title: "Analysts",
      description:
        "Aliquam consectetur velit ac vehicula placerat. Aliquam egestas leo quis odio accumsan, at dapibus elit.",
    },
    {
      title: "Insights fellows",
      description:
        "Ut feugiat tellus eu eleifend faucibus. Phasellus venenatis aliquam velit, quis faucibus elit tempor id fusce.",
    },
  ],
};

export const ourMission = {
  accent: "maroon" as const,
  heading: "Our mission",
  body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nam ut finibus sem. Proin fringilla dolor vitae justo pulvinar, quis iaculis risus ultrices. Orci varius natoque penatibus et magnis dis parturient.",
  links: [
    { label: "Become a client", href: "/clients" },
    { label: "Read our insights articles", href: "/insights" },
  ] satisfies HomeLink[],
  caption: "Selected client engagements.",
};

export const whereWeGo = {
  accent: "brown" as const,
  heading: "Where we go",
  body: "Our analysts, project managers, and executive board members have gone on to build successful careers at leading companies in a wide variety of industries.",
};

export const events = {
  accent: "steel" as const,
  heading: "Events",
  body: "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit.",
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
