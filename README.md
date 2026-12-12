# FutureStack

A frontend-only site built with Next.js App Router, React, strict TypeScript, Tailwind CSS and Motion.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Build and preview

```sh
npm run typecheck
npm run build
npm run preview
```

Deploy the generated `out/` directory to a static host. Configure the host to serve `404.html` for unknown paths. The build includes a workaround for the Windows segment prefetch path issue in Next.js 16. The local preview command serves only the generated files.

## Content and integration

The brand introduction plays automatically once per browser tab session. “Watch intro” on the homepage replays it. Pause freezes the motion, and selecting a progress tick holds the completed product scene until Play is pressed. Set `NEXT_PUBLIC_INTRO=off` before starting development or building the static export to disable it. Copy, scene timings and playback speed are in `src/components/intro/config.ts`.

- `src/data/catalog.ts` contains the product, solution and company content.
- `src/data/previews.ts` supplies the illustrative product interfaces.
- `src/lib/inquiries.ts` defines the inquiry contract and its simulated submission adapter. A future Django REST client can implement this contract while retaining the form.
- The contact flow previews an inquiry and allows a local download. Approved Privacy Policy and Terms of Use copy is pending.

## Artwork

The home hero uses an original black-and-white architectural image created with the built-in ImageGen tool. The responsive WebP assets live in `public/images/` and are served through a static `next/image` loader.

<details>
<summary>ImageGen prompt</summary>

> Create a wide 3:2 landscape fine-art black-and-white editorial photograph to serve as a shallow full-width crop beneath the white typography hero of an independent technology company, FutureStack. A distinctly graphic modernist building interior: broad chalk-white concrete stair ascending from lower left to upper right, a diagonal beam of afternoon light, tall pale architectural walls, rigorous framing like an architectural photography magazine. One unposed small human figure in a dark coat ascending, near the middle right (x=63%, y=52%), naturally midstride seen from behind at some distance. Strong but refined geometric composition, pale ivory concrete and neutral white highlights, deep charcoal shadow in small areas, tactile yet very fine analog grain. All main elements must remain readable in the central 55% of the image height when cropped to a wide horizontal banner. Actual documentary photography feel, confident minimalism, generous architectural voids. No branding, lettering, graphics, logo, scenery outside the building, futurism, stock-photo pose, soft-focus blur, or colors.

</details>
