This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Navbar integration

Members opens a dropdown with Current Members (`/members`) and Apply (`/apply`). Click or tap to open it, or use Enter/Space and Tab with a keyboard. Escape, clicking outside, or moving focus away closes it.

Navigation links live in `app/lib/navigation.ts`: Homepage (`/`), Clients (`/clients`), News (`/insights`), Members (`/members`), and Contact Us (`mailto:grcbrown@brown.edu`). News links to the team's existing Insights page. The navbar follows the updated Figma design with 20px Lato Light text and blue text and an underline on hover only.

`app/[section]/page.tsx` provides temporary destination screens while those pages are being built. Each team's explicit route (for example, `app/clients/page.tsx`) takes priority over that fallback. Unknown paths still show a 404. Instagram opens GRC Brown's profile in a new tab. The LinkedIn button is disabled until its official profile URL is confirmed.

## Getting Started

### Industries dashboard preview

Visit `/dashboard/industries` to view the frontend skeleton, based on the Industries panel in the [GRC dashboard reference](https://brownugrc.com/). It uses Tailwind utilities and the shared dashboard layout, with the same title styling as Members. Sector icons and client counts come from the shared local fixtures; there are no API calls or saved changes.

`IndustriesPanel` accepts the shared dashboard `Client` and `Industry` types through props. It uses `industryMix` from `app/lib/dashboard/derive.ts` to count clients by `industryId` and shows sectors with at least one client. Missing icons use a globe; an empty result shows the reference's empty message. Replace the fixtures passed in `app/dashboard/industries/page.tsx` when the dashboard API is ready.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
