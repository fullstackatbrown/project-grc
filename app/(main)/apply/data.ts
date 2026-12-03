import type { Accent } from "../components/AccentLine";

export const APPLICATION_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfk9eXBnBSgxh62oKQs2_lX92V4CXZx5SoRkFKLxZLNFkf1Mg/viewform";

export const SMALL_DESCRIPTION =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
export const BIG_DESCRIPTION =
  "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit.";

export const WHY_GRC: Accent[] = ["steel", "navy", "maroon"];
export const WHAT_WE_LOOK_FOR: Accent[] = ["steel", "maroon", "navy", "brown"];

export const RECRUITMENT_STEPS = {
  fall: [
    { month: "September 10", title: "Student Activities Fair", subtitle: "Find us there" },
    { month: "September 12–14", title: "Information sessions", subtitle: "Learn more about GRC" },
    { month: "September 11–18", title: "Written application", subtitle: "Google Form on this website" },
    { month: "September 14–18", title: "Volunteer events", subtitle: "Highly encouraged" },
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
