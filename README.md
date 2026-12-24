# Secrets of Sigiriya

A 3D adventure game for the browser, set on the last night of King Kashyapa at Sigiriya (Lion Rock), Sri Lanka, 495 CE. You carry a cup of water up the rock and must reach the king before sunrise.

## Play

Serve this folder and open it in a browser with WebGL 2:

    python -m http.server 8000

Then go to `http://localhost:8000`. An internet connection is needed for three.js and the fonts.

| Action | Keyboard and mouse | Phone |
|---|---|---|
| Walk, look | W A S D, mouse | Left thumb, right thumb |
| Jump | Space | Jump button |
| Use, or enter a painting | E | On-screen button |
| Creep | Shift | Push the stick gently |
| Field notes, pause | N, P | Icons at the top |

## Files

| File | What it holds |
|---|---|
| `engine.js` | Renderer, stone material, sky, reflections, post effects, collisions |
| `people.js` | Characters, animation and the painted frescoes |
| `world.js` | The site: gardens, boulders, mirror wall, lion gate, summit |
| `story.js` | Chapters, verses and field notes |
| `sound.js` | Synthesised music and sound |
| `game.js` | Player, camera, chapters, menus |
| `build.py` | Packs everything into `single/index.html` |

## History and invention

The field notes in the game mark each entry as established, disputed, chronicle, unsolved or invented. The messenger, the monk, the sealed chamber and all the verses and dialogue were written for this game.
