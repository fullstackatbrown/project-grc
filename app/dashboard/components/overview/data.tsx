import type { BudgetSummary, ClientEngagement, Milestone, RecentEvent } from "./types";

// Placeholder data until connected to your backend/database
export const FISCAL_TERM = "Spring 2026";
export const TOTAL_MEMBERS = 80;
export const TREASURY_BALANCE = 14200;
export const INDUSTRY_COUNT = 5;

export const recentEvents: RecentEvent[] = [
    { id: 1, title: "Case Interview Prep Session", date: "2026-04-18", attended: 7},
    { id: 2, title: "Mid-Semester Client Check-In", date: "2026-04-12", attended: 6},
    { id: 3, title: "Excel & Financial Modeling Lab", date: "2026-04-05", attended: 8},
    { id: 4, title: "Executive Board General Meeting", date: "2026-03-29", attended: 5},
];

export const activeClients: ClientEngagement[] = [
    { id: 1, name: "Harbor Health Partners", industry: "Healthcare", status: "Active" },
    { id: 2, name: "Verdant Grid Solutions", industry: "Clean Energy", status: "Active" },
    { id: 3, name: "CivicBridge Foundation", industry: "Nonprofit", status: "Active" },
    { id: 4, name: "Lumina Learning Labs", industry: "EdTech", status: "Active" },
];

export const upcomingMilestones: Milestone[] = [
    {
        id: 1,
        title: "Deliver Midpoint Slide Deck — Harbor Health",
        owner: "Member Four",
        dueDate: "2026-05-03",
        status: "Due Soon",
    },
    {
        id: 2,
        title: "Complete Market Sizing Model — Verdant Grid",
        owner: "Member Five",
        dueDate: "2026-05-08",
        status: "Upcoming",
    },
    {
        id: 3,
        title: "Finalize Fall Recruitment Timeline",
        owner: "Member Two",
        dueDate: "2026-05-12",
        status: "Upcoming",
    },
    {
        id: 4,
        title: "Submit Spring Semester Financial Audit",
        owner: "Member One",
        dueDate: "2026-05-18",
        status: "Upcoming",
    },
];

export const budgetSnapshot: BudgetSummary = {
    fiscalTerm: FISCAL_TERM,
    totalAllocated: 8500,
    categories: [
        { id: "events", label: "Events & Catering", spent: 2150, allocated: 3000, color: "#1B3A6B" },
        { id: "travel", label: "Client Travel & Site Visits", spent: 1420, allocated: 2500, color: "#2BB5C0" },
        { id: "software", label: "Software & Research Tools", spent: 980, allocated: 1500, color: "#5B7DB1" },
        { id: "recruiting", label: "Marketing & Recruiting", spent: 640, allocated: 1500, color: "#8E9AAF" },
    ],
};
