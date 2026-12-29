# Axiomyra website

The company website of Axiomyra, designed as a metro map: six service areas are six lines, 22 departments are 22 stations. It has a 3D opening and five working demos.

**Live site:** https://www.axiomyra.workers.dev

![Axiomyra](website/media/share.jpg)

## Demos you can try

| Demo | What it shows |
|---|---|
| [Clinic booking assistant](https://www.axiomyra.workers.dev/work#assistant) | A chat that answers questions and books a visit. It follows a script, with no live AI behind it. |
| [3D product page](https://www.axiomyra.workers.dev/work#shop) | A lamp you can turn, recolour and switch on |
| [Land change map](https://www.axiomyra.workers.dev/work#land) | Two surveys compared with a slider, with land types counted pixel by pixel |
| [Spot the fake email](https://www.axiomyra.workers.dev/work#phishing) | A short security exercise for staff |
| [Ring Runner](https://www.axiomyra.workers.dev/work#game) | A one-button browser game |

The demos use sample businesses and sample data. They are not client projects.

## Open source projects

The site also shows ten free projects: [The key to 2027](https://github.com/axiomyra/key-to-2027), [Midnight Balls](https://github.com/axiomyra/midnight-balls), [Double Drop](https://github.com/axiomyra/double-drop), [Pause Cat](https://github.com/axiomyra/pause-cat), [Flood Lab](https://github.com/axiomyra/flood-lab), [Login Guard](https://github.com/axiomyra/login-guard), [Route Planner](https://github.com/axiomyra/route-planner), [Ask Docs](https://github.com/axiomyra/ask-docs), [Green Watch](https://github.com/axiomyra/green-watch) and [Neural Playground](https://github.com/axiomyra/neural-playground).

## Channel news

The home page shows our public YouTube numbers with the time they were read. `news.js` reads them, and a GitHub Action runs it about once an hour. If a read fails, the last numbers and their date stay.

## How it is built

- Plain HTML, CSS and JavaScript, with no framework
- [Three.js](https://threejs.org) for the 3D opening and the lamp
- Canvas for the map and the game
- Animations are reduced for visitors who ask their device for less motion
- The contact form opens the visitor's own email app, so the site stores no messages

## Files

| Folder | Contents |
|---|---|
| `website/` | The finished site, ready to host anywhere |
| `website-source/build.js` | Writes the five HTML pages |
| `website-source/media.js` | Makes the web copies of the project videos |
| `website-source/shots.js` | Takes the project pictures and the sharing picture |
| `website-source/news.js` | Reads the YouTube numbers |
| `website-source/serve.js` | Opens the site on your own computer |

## Run it on your computer

You need [Node.js](https://nodejs.org). There is nothing else to install.

```
node website-source/build.js
node website-source/serve.js
```

Then open http://localhost:4173.

## Contact

axiomyra@gmail.com · [LinkedIn](https://www.linkedin.com/company/axiomyra) · [Instagram](https://www.instagram.com/axiomyra/) · [YouTube](https://www.youtube.com/@axiomyra) · [X](https://x.com/axiomyra)

© 2026 Axiomyra. All rights reserved. The code is public to read. Please ask before reusing it, the name or the logo.
