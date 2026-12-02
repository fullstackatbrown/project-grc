export const CLIENT_STATUSES = ["active", "completed", "pending"] as const;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export type Client = {
  id: string;
  name: string;
  industry: string;
  contact: string;
  project: string;
  /** 0–100 */
  progress: number;
  status: ClientStatus;
};

export type ClientDraft = Omit<Client, "id">;

export const EMPTY_CLIENT: ClientDraft = {
  name: "",
  industry: "",
  contact: "",
  project: "",
  progress: 0,
  status: "active",
};
