export type GRCEvent = {
  id: string;
  title: string;
  slug: string;
  metadata: {
    image?: { url: string; imgix_url: string } | null;
  };
};