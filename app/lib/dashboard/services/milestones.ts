import type { Milestone } from "@/types/dashboard";
import { clubToday } from "../clock";
import { expectKnownKeys, expectValid, mergePatch } from "../inputs/fields";
import { MILESTONE_FIELDS, MILESTONE_READ_ONLY, parseMilestone } from "../inputs/milestone";
import type { MilestoneFilter } from "../repository";
import type { ServiceContext } from "./context";
import { findOrThrow, orNotFound } from "./refs";

/** Soonest target first, then by title (the order of the legacy milestone tracker). */
const byTargetThenTitle = (a: Milestone, b: Milestone) =>
  a.target.localeCompare(b.target) || a.title.localeCompare(b.title);

export function createMilestoneService({ repo }: ServiceContext) {
  return {
    async list(filter: MilestoneFilter = {}): Promise<Milestone[]> {
      return (await repo.milestones.list(filter)).sort(byTargetThenTitle);
    },

    async get(id: string): Promise<Milestone> {
      return findOrThrow(repo.milestones, id, "Milestone");
    },

    async create(body: unknown): Promise<Milestone> {
      const fields = expectKnownKeys(body, MILESTONE_FIELDS, MILESTONE_READ_ONLY);
      return repo.milestones.create(expectValid(parseMilestone(fields, undefined, clubToday())));
    },

    /** "Mark Done" is `{"status":{"kind":"completed"}}`: completedOn becomes today, and stays put if sent again. */
    async update(id: string, body: unknown): Promise<Milestone> {
      const current = await findOrThrow(repo.milestones, id, "Milestone");
      const patch = expectKnownKeys(body, MILESTONE_FIELDS, MILESTONE_READ_ONLY);
      const draft = expectValid(parseMilestone(mergePatch(current, patch), current, clubToday()));
      return orNotFound(await repo.milestones.update(current.id, draft), "Milestone", id);
    },

    async remove(id: string): Promise<void> {
      const milestone = await findOrThrow(repo.milestones, id, "Milestone");
      await repo.milestones.delete(milestone.id);
    },
  };
}
