export type NewsResource = {
  id: string;
  title: string;
  slug: string;
  metadata: {
    year?: number | null;
    summary?: string | null;
    file?: { url: string; imgix_url: string } | null;
    external_link?: string | null;
    tags?: string | null;
  };
};