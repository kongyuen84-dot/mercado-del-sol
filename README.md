# ☀ Mercado del Sol

A cozy **16-bit pixel-art Spanish street-market tapas & café game** where authentic Spanish orders directly drive every stall action—no flashcards, no multiple-choice quizzes.

## ✨ Highlights

- **Game-First Spanish Immersion**: Patrons walk up to your stall on *La Plaza del Sol* and order in natural Spanish—quantities (`un / una / dos / tres`), foods & drinks (`café`, `agua`, `zumo`, `churro`, `pan`, `tortilla`, `gazpacho`, `chorizo`, `queso`, `jamón`), thermal cooking states (`frío` vs `caliente / tostado / asado`), modifiers (`con` / `sin`, `picante` / `dulce`), sizes (`pequeño` / `grande`), and serving style (`para aquí` ceramic plate vs `para llevar` paper bag).
- **Trilingual Learner Support (`EN` | `粵語` | `ES`)**: Switch live anytime between **English**, **Hong Kong Cantonese (廣東話)**, and **Español** immersion. Patrons always speak authentic Spanish, while helper cues, `¿Perdón?` bell translations, feedback, and the *Cuaderno del Mercado* phrasebook adapt instantly to your chosen language.
- **Tactile Cooking & Stall Progression**: Sizzle tapas on **La Plancha** (with live burn risk and one-tap discard recovery), chill drinks at the **Nevera** cooler, ring the brass **`¿Perdón?`** bell to slow a patron and reveal clues, trigger **¡Fiesta Fever!** streaks, collect stall upgrades (*Plancha Turbo*, *Bandeja Grande*, *Nevera Exprés*, *Guitarra de Fiesta*), and advance across **5 themed days + Endless Fiesta**.
- **Handcrafted 16-Bit Pixel Art & Procedural Audio**: 59 custom offscreen-baked pixel sprites, stepped pixel VFX, native Web Speech Spanish pronunciation, and procedural WebAudio SFX + Andalusian guitar plaza groove—with zero external dependencies.

## 🎮 Controls

- **Mouse / Touch**: Click ingredients, condiments, Plancha, Cooler, or drag/click the tray to serve any patron. Tap the brass **`¿Perdón?`** bell for a slower repeat + clue.
- **Keyboard Shortcuts**:
  - `1`–`0`: Add ingredients
  - `P`: Place on **Plancha** (hot / toasted / grilled)
  - `F`: Place in **Nevera** (cold / chilled)
  - `T`: Toggle **Para aquí** (plate) / **Para llevar** (bag)
  - `Q` / `W` / `E`: Serve patron slot 1 / 2 / 3
  - `B`: Ring **`¿Perdón?`** clarify bell
  - `Backspace`: Clear tray
  - `C`: Open *Cuaderno del Mercado* phrase notebook
  - `V` / `M`: Toggle Spanish voice / plaza music
  - `Esc` / `?`: Pause & Controls

## 🚀 Run Locally

Because the game uses standard browser ES modules (`<script type="module">`), serve the repo root with any static HTTP server:

```bash
# Node.js
npx serve .

# or Python 3
python -m http.server 8080
```

Then open `http://localhost:8080/` (or `./game/index.html`) in your browser.
