# Keerthivasan R, "Motion" portfolio

React + Vite + React Three Fiber (Three.js) + Lenis + Framer Motion. Everything in the 3D scene is built in code: every card is drawn on a canvas at load time.

A light, editorial site where one deck of printed cards tells the story across eight sections. As you scroll, the camera
travels through them: the cards drift in a loose cloud, the camera cranes up and orbits a ring of skill cards, tracks
sideways along a carousel that holds on each "How I work" step, dollies forward through a stream of six project cards,
rises over a tilted wall of milestones, spirals up a helix to the two credentials, and settles on the final deck.

Interactions: move the pointer to push the drifting cards, drag to spin the skill ring, hover any card for a label,
click a project card for its case study, click a milestone for the full timeline, and click the final deck to fan it out
and copy the email. The nav buttons fly the camera straight to a section: the copy steps aside, the cards and camera
glide across in one eased move, and the section's copy lands centred on screen.

Skill pictures: every skill has a drawn icon. To use your own picture instead (an official logo, say), put the file in
`public/skills/` and map it in `skillImages` in `src/data.js`, for example `'React.js': '/skills/react.svg'`.

## Run

```
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

## Customize

- `src/data.js`: all your content (name, about, skills, projects, experience, credentials, contact, chatbot facts)
- `src/experience/`: the 3D scene (`Scene.jsx` per-frame logic and interactions, `layouts.js` every formation of the deck and the camera path, `cards.js` and `panels.js` the card drawings, `shaders/` the card material)
- `src/lib/timeline.js`: when each beat, camera stop and change of formation happens as you scroll
- `src/lib/story.js`: scroll-to-story mapping and the nav travel
- `src/lib/icons.js`: the drawn skill icons
- CV button: put a PDF in `public/` and set `bio.resume` in `src/data.js`
- `src/index.css`: colours and fonts (variables at the top)
- `src/components/`: one file per section

## Checks

```
npm run check   # self-check of the 3D story logic
npm run build
```

Add `?debug` to the URL to enable `window.__setProgress(0..1)`, which jumps the story to any moment for screenshots.

## Chatbot

The chat button (bottom right) answers questions about you using the facts in `src/data.js`.

- **Works with no setup:** built-in answers for experience, skills, projects, contact, location and more.
- **AI mode (optional):** for free-form questions, copy `.env.example` to `.env` and add your `ANTHROPIC_API_KEY`, then restart `npm run dev`. The key stays on the server and is never sent to the browser.

## Deploy with the AI chatbot

```
npm run build
npm start        # serves the site and /api/chat on port 3000
```

Set `ANTHROPIC_API_KEY` as an environment variable (or in `.env`) on your host. If you deploy only the `dist/` folder to static hosting, the chatbot still works with its built-in answers.
