import type { Accent } from "../components/AccentLine";

export const APPLICATION_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfk9eXBnBSgxh62oKQs2_lX92V4CXZx5SoRkFKLxZLNFkf1Mg/viewform";

export const APPLICATION_INFO =
  "We look forward to learning more about you! Check back in January for our Spring 2027 application.";

export const WHY_GRC = [
  {
    title: "Real-World Impact",
    description:
      "See your recommendations come to fruition as you work with mission-driven organizations to create meaningful, lasting social impact.",
    accent: "steel",
  },
  {
    title: "Professional Development",
    description:
      "Gain access to a diverse alumni network who will support your growth in your chosen industry.",
    accent: "navy",
  },
  {
    title: "Collaborative Community",
    description:
      "Join a community of diverse individuals who have a shared passion for social impact and collaboration.",
    accent: "maroon",
  },
] satisfies { title: string; description: string; accent: Accent }[];

export const WHAT_WE_LOOK_FOR = [
  {
    title: "Passion for Social Impact",
    description:
      "We want members who are engaged in the world around them, and look for ways to make it better.",
    accent: "steel",
  },
  {
    title: "Intellectual Curiosity",
    description:
      " willingness to ask thoughtful questions, explore unfamiliar topics, and approach complex problems with an open mind.",
    accent: "maroon",
  },
  {
    title: "Collaboration",
    description:
      "Ability to work well in a team and collaborate effectively with other people.",
    accent: "navy",
  },
  {
    title: "Commitment to Growth",
    description:
      "Failure is part of the job, so we look for people who want to better themselves and are willing to take on feedback.",
    accent: "brown",
  },
] satisfies { title: string; description: string; accent: Accent }[];

export const RECRUITMENT_STEPS = {
  fall: [
    { month: "Early September", title: "Student Activities Fair", subtitle: "Find us there" },
    { month: "Mid September", title: "Information sessions", subtitle: "Learn more about GRC" },
    { month: "Mid September", title: "Written application", subtitle: "Google Form on this website" },
    { month: "Mid September", title: "Volunteer events", subtitle: "Highly encouraged" },
    { month: "Late September", title: "Interviews", subtitle: "Business attire recommended" },
    { month: "Late September", title: "Final decisions sent", subtitle: "" },
  ],
  spring: [
    { month: "Late January", title: "Application opens", subtitle: "" },
    { month: "Late January", title: "Information sessions", subtitle: "Learn more about GRC" },
    { month: "Late January", title: "Written application", subtitle: "Google Form on this website" },
    { month: "January", title: "Volunteer events", subtitle: "Highly encouraged" },
    { month: "January", title: "Interviews", subtitle: "Business attire recommended" },
    { month: "February", title: "Final decisions sent", subtitle: "" },
  ],
};

export const FAQS = [
  { question: "What is the application deadline?", answer: "The application deadline is typically in late September for the fall semester and late January for the spring semester." },
  { question: "Do I need past experience?", answer: "Past experience is not required. Students from all backgrounds are welcome to apply!" },
  { question: "What does the application entail?", answer: "The application consists of a resume section as well as a few short essays. Insight Fellows will also be required to submit a writing piece." },
  { question: "How long does the application process take?", answer: "The application process typically takes 2-3 weeks from submission to final decision." },
];
