# Vaughn Torreno: Portfolio

A cinematic, monochrome portfolio built with Next.js, TypeScript, Tailwind CSS, GSAP and Motion.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Editing content

Everything you need to change is in `src/content/site.ts`.

| To change | Edit |
| --- | --- |
| Projects | `projects`: see "Adding a project" below |
| Contact links | `socials`: set `href` and `handle`. A row becomes a link once `href` is set |
| Resume | Add the PDF to `public`, then set `site.resume` to `"/Torreno_Vaughn_Resume.pdf"` |
| Bio and experience | `about` and `experience` |

## Adding a project

Add an entry to the top of `projects`, with its images in `public/projects`. They are shown in full colour.

- `slug` must be unique. It gives the case study a link you can share: `/projects?project=slug`.
- `featured: true` also shows it on the home page. Four featured projects fill the layout.
- `imagePosition`, such as `"28% 50%"`, picks which part of the card image stays in view when it is cropped.
- `category` groups it in the catalog. The filters build themselves from the categories in use.
- `gallery` holds the carousel images, each with an optional `caption`. Use `fit: "contain"` for app screenshots: the original file is shown whole, never cropped or compressed. Use `fit: "page"` for tall full-page designs: they fill the width and scroll.
- `caseStudy` is a list of sections, in any number. Each has a heading, then a `body`, a list of `points`, or both.
- `href` and `repository` add "Visit Project" and "View Code" buttons.

The catalog shows 12 projects at a time; change `BATCH` in `sections/Catalog.tsx`.

## Structure

```
src/
  app/                  layout, page, theme tokens (globals.css), projects/ (catalog page)
  content/site.ts       all copy, links and projects
  lib/gsap.ts           GSAP plugin registration
  lib/gallery.ts        case study images: which file to fetch, and fetching the first ahead
  lib/project-url.ts    opens and closes case studies through the URL
  components/
    hero/               Hero, WebGL renderer (scene.ts), GLSL (shaders.ts)
    sections/           Projects, Catalog, About, Contact
    ui/                 Navigation, ProjectCard, ProjectDialog, Carousel, Backdrop, buttons, icons
```

## How the hero works

A single WebGL canvas renders the gate. GSAP animates four values in `SceneState`, and the renderer reads
them each frame. It reports the position of the doors back to the page, so each half of the HTML name
moves with its door. Rendering stops when the hero leaves the screen, and resolution drops automatically
on slower GPUs.

`HORIZON` in `scene.ts` and `--horizon` in `globals.css` must match.

## Reduced motion

Visitors who turn animations off in their system settings still get every animation, including the hero's
scroll sequence, except its response to the mouse, the parallax and smooth scrolling between sections.

## Copyright

© 2026 Vaughn Torreno. This code is public for viewing only. Please don't reuse the design, code, writing or
images without permission.

The fonts in `src/fonts` are the exception: they are under the [SIL Open Font License](src/fonts/OFL.txt).
