# THE ETERNAL GARDEN

*Where every flower blooms forever.*

A photorealistic, interactive 3D nocturnal flower garden built with **Three.js**, **WebGL**, **HTML5**, **CSS3**, and **JavaScript ES modules**, designed for smooth mobile browser performance and zero-backend static hosting on GitHub Pages.

## Features

- **9 Individually Modeled Botanical Species**: Red Roses, White & Pink Lilies, Tulips, Sunflowers, Orchids, Cherry Blossoms, Lavender, Peonies, and Jasmine — each constructed with custom curved petal geometries and procedural canvas textures.
- **Luxury Midnight Atmosphere**: Deep obsidian surroundings, ruby-red atmospheric rim light, glowing moonlight with volumetric halo, drifting ground mist, star-filled sky dome, silhouetted trees, fireflies, floating pollen, and falling petals.
- **Continuous Botanical Animation**: Wind sway, subtle petal breathing, leaf movement, bud-to-bloom growth animations, and infinite looping motion.
- **Full Interactivity**: Touch-and-drag orbit, pinch-to-zoom, desktop mouse orbit/zoom, optional Free-Explore mode (virtual joystick on mobile / WASD on desktop), tap empty ground to plant any selected species, tap any flower to inspect its botanical details, Bloom All, Auto-Animate toggle, Camera Reset, Reset Garden, and Low/Medium/High quality presets.
- **Optional Procedural Audio**: Night breeze, subtle crickets, ethereal pentatonic chimes, and gentle nocturnal ambient pads via the Web Audio API (no audio files required; starts only after user interaction).

## File Structure

```text
the-eternal-garden/
├── index.html      # Main HTML layout and luxury UI overlay
├── style.css       # Dark fantasy glassmorphism, serif typography & responsive layout
├── main.js         # Three.js WebGL engine, terrain, particles, lighting & interaction
├── flowers.js      # Procedural textures & 9 custom 3D botanical flower builders
├── audio.js        # Web Audio API nocturnal soundscape & chime synthesizer
└── README.md       # Testing and GitHub Pages deployment guide
```

## Local & Mobile Testing

Because the project uses JavaScript ES modules, serve it over a local HTTP server instead of opening `index.html` with `file://`.

1. Start a local Python server inside the project folder:
   ```bash
   python3 -m http.server 8000
   ```
2. Open `http://localhost:8000` on your desktop browser.
3. To test on an Android phone on the same Wi-Fi network:
   - Find your computer's local IP address (e.g., `192.168.1.42`).
   - Visit `http://192.168.1.42:8000` in Chrome on your phone.
   - Select **Low** or **Medium** quality if your phone has limited GPU power.

## Publishing to GitHub Pages

1. Create a new public repository on GitHub (e.g., `the-eternal-garden`).
2. Upload all files (`index.html`, `style.css`, `main.js`, `flowers.js`, `audio.js`, `README.md`) to the root of the `main` branch using GitHub's web uploader or Git CLI:
   ```bash
   git init
   git add .
   git commit -m "Initial release: The Eternal Garden"
   git branch -M main
   git remote add origin https://github.com/<your-username>/the-eternal-garden.git
   git push -u origin main
   ```
3. In your repository, go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select **main** and **/ (root)**, then click **Save**.
5. Wait ~1–2 minutes and open `https://<your-username>.github.io/the-eternal-garden/` on any desktop or mobile browser.
