// swap this for a real data source once the backend exists

export const INDUSTRIES = [
  "Education",
  "Environment",
  "Food & Hunger",
  "Healthcare",
  "Arts & Culture",
  "Housing",
  "Economic Dev.",
  "Youth Services",
  "Animal Welfare",
  "Technology",
  "Human Rights",
  "Other",
] as const;

export const CLIENT_STATUSES = ["active", "completed", "pending"] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export type Client = {
  id: number;
  name: string;
  industry: Industry;
  contact: string;
  project: string;
  /** 0–100 */
  progress: number;
  status: ClientStatus;
};

export type ClientDraft = Omit<Client, "id">;

export const EMPTY_CLIENT: ClientDraft = {
  name: "",
  industry: "Education",
  contact: "",
  project: "",
  progress: 0,
  status: "active",
};

// for local testing
export const initialClients: Client[] = [
  {
    id: 1,
    name: "Edu4All Foundation",
    industry: "Education",
    contact: "Maria Gomez",
    project: "Program Evaluation",
    progress: 70,
    status: "active",
  },
  {
    id: 2,
    name: "Green Future NGO",
    industry: "Environment",
    contact: "Tom Singh",
    project: "Grant Strategy",
    progress: 40,
    status: "active",
  },
  {
    id: 3,
    name: "City Food Bank",
    industry: "Food & Hunger",
    contact: "Lisa Park",
    project: "Ops Efficiency",
    progress: 100,
    status: "completed",
  },
];
