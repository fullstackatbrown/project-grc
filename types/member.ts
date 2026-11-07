//member.ts: defines the Member type used in the project
export type Member = {
  id: string;
  title: string;
  slug: string;
  metadata: {
    role: string;
    bio?: string | null;
    year?: number | null;
    headshot?: {
      url: string;
      imgix_url: string;
    } | null;
    linkedin?: string | null;
  };
};