import type { IndustryId } from "./primitives";

export type Industry = {
  readonly id: IndustryId;
  readonly name: string;
  readonly slug: string;
  readonly icon: string | null;
};
