This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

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

The homepage uses Georgia and the system monospace font. The rest of the site uses system fonts.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

[![advertisement](https://ads.servead.net/i/50909f53-1c2d-4046-9f77-45d47349433c.svg)](https://ads.servead.net/c/50909f53-1c2d-4046-9f77-45d47349433c)

## Visitor demo

`/demo` is an English, in-browser walkthrough. The text router uses fixed fixtures, never a gateway account. It has no server-side conversation or microphone endpoint.

Use `npm run dev` or `npm run build` so the speech runtime is copied into the generated public directory. The microphone chooser offers browser transcription and optional local Whisper transcription on supported devices. Browser recognition can use the browser vendor's service. Local mode fetches the pinned English model from Hugging Face after explicit selection, then waits for a separate tap before requesting audio. Neither path requires a project API key. Speech output uses browser speech synthesis.

Run `npm test` with Node 22.13+ for dialogue and catalog coverage. For a browser smoke test, ask for Stripe earnings, compare weeks, add a calendar and reset. Verify that microphone cancellation discards pending speech and that declining microphone access still allows text entry.
