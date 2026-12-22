# Gradient Ascent

Learn AI by climbing a mountain. Nineteen floating islands lead from school maths to the open questions of artificial intelligence. Each has a 3D lab to play with and short lessons to learn, and every lesson you learn grows a tree.

**Live at https://gradient-ascent.timb.dev**

[![The map: floating clay islands around a mountain, with a robot standing on the classical AI island](docs/map.webp)](https://gradient-ascent.timb.dev)

## What's inside

- **19 labs.** Bend space with a matrix, race three optimisers, train a small network live, prune a game tree, teach a robot with rewards. Each has a mission and a hint.
- **133 lessons.** A formula, a short explanation, an animated 3D illustration and a quiz question.
- **Seven bosses**, one at the end of each part, who ask what you have learned.
- **Spaced review.** Lessons come back after 1, 3, 7, 16, 35 and 90 days.
- **Build quests, books and courses**, because the game is a guide and the real learning happens in projects.

| | |
| --- | --- |
| ![A lab: three balls racing down a loss surface](docs/lab.webp) | ![A lesson on transformers, with every token linked to every other](docs/lesson.webp) |
| A lab: race three optimisers | A lesson: transformers |

It works on phones and with a keyboard. There is no account, and your progress stays in your own browser.

## Run it

It is a static site. Any web server will do:

```bash
npm start
```

Then open http://localhost:8080. The page loads [three.js](https://threejs.org) from cdnjs and its typefaces from Google Fonts, so it needs an internet connection the first time.

## How it is made

Plain JavaScript, CSS and three.js. No framework, no models or textures: everything in the scene is made in code.

| Path | Contents |
| --- | --- |
| `site/index.html`, `site/css/style.css` | The page and its styles |
| `site/js/data1.js`, `data2.js` | The curriculum: every lesson, question, project and book |
| `site/js/labs.js` | The 19 labs |
| `site/js/figs.js` | The 133 lesson illustrations |
| `site/js/world.js`, `kit.js` | The mountain, the camera and shared 3D tools |
| `site/js/game.js` | Screens, progress, review and bosses |
| `site/learn/` | A plain page for every subject, made by `npm run build` |
| `tools/build-pages.js` | Writes those pages, `sitemap.xml`, `robots.txt`, `llms.txt` and `llms-full.txt` |
| `test/all.js` | Checks the lessons, labs, links and generated pages |

After changing a lesson or a lab, rebuild the plain pages and run the checks:

```bash
npm run build
```

```bash
npm test
```

`#island-7` in the address opens an island, `#lesson-12.2` a lesson and `#boss-3` a boss.

## Search engines and assistants

The game is one page, so every subject also has a [plain page](https://gradient-ascent.timb.dev/learn/) with its full text and structured data. There is a [sitemap](https://gradient-ascent.timb.dev/sitemap.xml), an [llms.txt](https://gradient-ascent.timb.dev/llms.txt), and [every lesson in one text file](https://gradient-ascent.timb.dev/llms-full.txt).

## Analytics

The live site uses Google Analytics to count visits and which islands and lessons are opened, with advertising features off. It runs only on `gradient-ascent.timb.dev`. To use your own property, change the host name and measurement ID in `site/analytics.js`, or delete the file and its script tags to go without.
