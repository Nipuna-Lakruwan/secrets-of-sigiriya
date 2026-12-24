# Secrets of Sigiriya · සීගිරිය

**[▶ Play in your browser](https://nipuna-lakruwan.github.io/secrets-of-sigiriya/)**

[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Content: CC BY-SA 4.0](https://img.shields.io/badge/content-CC%20BY--SA%204.0-lightgrey.svg)](LICENSE-CONTENT.md)
[![Contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code%20of%20conduct-Contributor%20Covenant-ff69b4.svg)](CODE_OF_CONDUCT.md)

A 3D adventure game that runs in a web browser, set at Sigiriya (Lion Rock), Sri Lanka, on the last night of King Kashyapa, 495 CE.

You are a young messenger with a clay cup of water from the Kala Wewa reservoir, the last thing the king's father left him. Carry it up the rock, past guards, through paintings and across steps that exist only in a reflection, and reach the king before sunrise.

![Sigiriya at sunrise](docs/rock.jpg)

There are no downloaded models, textures or sound files. The rock, the lion, the people, the frescoes and the music are all made by the code when the game starts.

## Play

Open **https://nipuna-lakruwan.github.io/secrets-of-sigiriya/** in Chrome, Edge, Firefox or Safari.

To run it on your own computer:

1. Download or clone this repository.
2. Open a terminal in the folder and run `python -m http.server 8000`.
3. Open `http://localhost:8000`.

You need a browser with WebGL 2, and an internet connection for three.js and the fonts. Loading takes a few seconds to about 15 seconds, depending on the computer.

### Controls

| Action | Keyboard and mouse | Phone |
|---|---|---|
| Walk | W A S D or arrow keys | Left thumb |
| Run | Hold Shift | Push the left thumb further |
| Creep | Hold C | Push the left thumb gently |
| Look | Mouse, or Z and X | Right thumb |
| Jump | Space | Jump button |
| Use something, become a painting, step out | E or Enter | On-screen button |
| Field notes | N | Book icon |
| Pause | P or Escape | Pause icon |
| Sound on or off | M | Pause menu |

## The climb

The seven chapters follow the real order of the site, from the west gate to the summit.

### 1. The water gardens

![The water gardens at night](docs/gardens.jpg)

Each sluice wheel raises some fountain stones and lowers others. Get all four up, cross the first pool, then follow the moving wave of stones over the second.

### 2. The boulder gardens

![A guard with a torch among the boulders](docs/boulders.jpg)

Guards patrol with torches. They see you from further away when you run and from closer when you creep, and boulders block their view. Find the old monk under the Cobra Hood rock. He teaches you the main trick of the game.

![The monk in the Cobra Hood cave](docs/cave.jpg)

### 3. The mirror wall

![Steps that show in the mirror wall](docs/mirror.jpg)

The walkway has fallen, but the polished wall still reflects it as it used to be. Watch the reflection to see where the steps are, then jump to them. The king walks there too, in the past.

### 4. The painted women

![Inside the frescoes](docs/frescoes.jpg)

Become a painting and move through the plaster from one woman to the next. Your colour fades while you are in the wall and dripping water washes it away faster. Lotus flowers bring it back. Each woman tells you a different theory about who she is.

![The frescoes](docs/women.jpg)

### 5. The sealed chamber

![The ghost of Dhatusena](docs/chamber.jpg)

Three drums turn three stone rings. Line up their gaps so that water reaches the centre, and meet the king who was walled up. This room is invented.

### 6. The lion gate

![The lion gate at dawn](docs/lion.jpg)

Giant honeybees nest on the rock. Running and jumping disturb them. Light the three smoke bowls to calm them, then walk up between the paws and into the lion.

### 7. The palace in the sky

![King Kashyapa on his throne](docs/palace.jpg)

![The summit, with the great pond](docs/summit.jpg)

Light the five palace lamps as the sun comes up, bring the king his cup, and choose the line you will leave on the mirror wall. The ending uses your line.

Along the way there are 8 hidden verses and 13 field notes to find. Progress is saved in your browser, and any chapter you have reached can be replayed from the title screen.

## How accurate is it?

The field notes in the game label each entry as established, disputed, chronicle, unsolved or invented.

| Based on the real site | Changed or invented |
|---|---|
| The order of the climb: water gardens, boulder gardens, mirror wall, frescoes, lion gate, summit | The rock is about half its real size, and distances are shorter |
| An oval summit in steps, with a 27 by 21 m pond | The exact outline and the plan of the palace walls |
| Two lion paws with three claws each, in plastered brick | The lion's head. It fell long ago and nobody knows how it looked |
| Women painted from the waist up, rising out of clouds, holding flowers | These paintings are new drawings, not copies |
| Kashyapa, Dhatusena, Moggallana and the story of the Kala Wewa, as told in the chronicle | The messenger, the monk, the sealed chamber, and all the dialogue and verses |

![The messenger](docs/hero.jpg)

## How it works

### Two ways of moving

- **On foot** the messenger has real speeds in metres per second: a walk of 1.9, a run of 3.9 and a creep of 1. Movement runs in fixed steps of 1/120 second, so it plays the same on slow and fast computers. The floor height comes from a function for the terrain plus simple boxes, cylinders and stairs.
- **In a painting** the same character becomes flat and moves across a wall in two dimensions. Each wall is a set of plaster patches, and you can only go where patches overlap.

### The mirror wall

The wall is a true reflection: the scene is drawn a second time from a mirrored camera. The old steps, the lamps and the king's ghost sit on a layer that only the mirrored camera can see. The steps are solid all along, so you can stand on something you only see in the reflection.

### People and the lion

Bodies, faces, hands, clothes and the lion are described as smooth mathematical shapes blended together (signed distance fields). `sculpt.js` turns those shapes into a mesh. People then get a skeleton. The walk is worked out from the speed, so the feet stay planted instead of sliding, and the skirt follows the knees.

### Picture

Stone, brick and plaster are one shader that builds its detail from noise. After the scene is drawn, further steps add contact shadows, sun rays, height fog, glow and colour grading. The sky, light and fog move from night to sunrise as you climb.

### Speed

The game picks light, medium or high graphics from the graphics chip, and you can change this in the pause menu. If the frame rate drops, it lowers the resolution slightly by itself.

### Sound

Drums, flute, wind, water, bees and footsteps are synthesised with the Web Audio API.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page, menus, styles and loader |
| `engine.js` | Renderer, stone shader, sky, reflections, picture effects, collisions, particles |
| `sculpt.js` | Turns blended shapes into meshes; skin, cloth and hair materials |
| `people.js` | Characters, walking, and the painted frescoes |
| `world.js` | The whole site: gardens, boulders, terraces, mirror wall, chamber, lion, summit, plants |
| `story.js` | Chapters, field notes and verses |
| `sound.js` | Music and sound effects |
| `game.js` | Player, camera, guards, bees, puzzles, dialogue, saving and menus |
| `build.py` | Packs everything into one page |
| `single/index.html` | The packed page, made by `build.py` |
| `docs/` | Screenshots used here |

The files are plain JavaScript and load in the order above. There is nothing to install and no build step while you work: edit a file and reload the page. To refresh the single page version, run:

    python build.py

## Take part

Bug reports, history corrections, better Sinhala and code are all welcome.

- [How to contribute](CONTRIBUTING.md)
- [Report a bug, a mistake or an idea](../../issues/new/choose)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Report a security problem privately](SECURITY.md)
- [See what has changed](CHANGELOG.md)

## Sources

- [Wikipedia: Sigiriya](https://en.wikipedia.org/wiki/Sigiriya) and [Kashyapa I](https://en.wikipedia.org/wiki/Kashyapa_I)
- [Central Cultural Fund: Sigiriya](https://ccf.gov.lk/heritage-sites/sigiriya-rock-fortress/)
- [The National Trust Sri Lanka: Sigiriya (PDF)](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf)
- [Was Sigiriya a palace or a monastery?](https://lankanstays.com/blog/was-sigiriya-a-palace-or-a-monastery)
- [The boulder garden](https://www.lakpura.com/pages/boulder-garden)
- [Sigiriya Sky Palace](https://trishansoz.com/sigiriya/sigiriya-sky-palace.html), on the summit
- [Mongabay: the bees at Sigiriya](https://news.mongabay.com/2022/05/a-whiz-and-a-buzz-bee-attacks-at-sri-lanka-rock-fortress-point-to-need-for-toilets/)

## Licence and credits

- **Code:** [MIT License](LICENSE). You may use, change and share it if you keep the licence notice.
- **Words and screenshots:** [CC BY-SA 4.0](LICENSE-CONTENT.md). You may use, change and share them if you give credit and use the same licence.

The Code of Conduct is the [Contributor Covenant](https://www.contributor-covenant.org) 2.1.

Built with [three.js](https://threejs.org/) r160 (MIT License). The fonts, reading and people behind the game are listed in [CREDITS.md](CREDITS.md).
