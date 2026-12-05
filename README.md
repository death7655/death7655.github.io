# Perspective: live a book

Open `index.html` (or serve the folder: `python3 -m http.server 8000`, then visit http://localhost:8000).
**Play the demo** works offline. **Live a book** needs a story model and, optionally, a picture source.

## Story model (pick one in Settings)
- **Cloud:** Anthropic, OpenAI, OpenRouter, Gemini. Paste an API key. Model names are editable.
- **Local:** Ollama or LM Studio, or any OpenAI-compatible server (llama.cpp, vLLM, ...). No key needed.
  - Ollama must allow browser requests: `OLLAMA_ORIGINS="*" ollama serve` (then `ollama pull llama3.1`).
  - LM Studio: enable the local server and turn on CORS.
  - Small models may struggle with the JSON format; use a 7B+ instruct model.

## Pictures
- **Storybook vector art (default):** built-in, instant, works offline and with any model. The story model only writes small art-direction JSON (setting, time of day, weather, props, who is speaking, how they look) and the browser draws scenes and character portraits from it.
- **SVG by the story model:** works with any model, no extra setup. Stylised illustrations.
- **Pollinations:** free, no key. The scene description is sent to pollinations.ai.
- **OpenAI-compatible images API:** set base URL, model (e.g. gpt-image-1) and key.
- **Local Stable Diffusion:** run AUTOMATIC1111 with `--api --cors-allow-origins=*`, base URL http://127.0.0.1:7860.

## Sound
Ambient drones are generated in the browser from each scene's mood. No audio files.

## Privacy
Keys are kept in sessionStorage (cleared when the tab closes) and sent only to the URLs you set.
Book text is sent only to your chosen story model.

## Build a routine (no AI needed)
**Build a routine** is a questionnaire dashboard: last class time, how you get home (bus, bike, cycle, walk, auto, or living on campus), weather, company, stops, the hardest part, your evening and one line on your mind. A live animated preview and timeline update as you answer. **Create the story** turns it into a branching evening anyone can play, then shows what the person believed versus what was true.
Share with the link (works when the app is hosted, e.g. `python3 -m http.server`) or the story code (paste it into "Open it" on any copy of the app).

## Visuals (Person A)
- `gallery.html` renders every kind x mode x time x weather combination (162 scenes) with filters, a crowd toggle, a freeze-motion switch and a new-seed button. Open it in a browser next to `style.css` and `commute.js`.
- New scenes: `ride` mode `train`, kind `mess` (mess hall) and kind `study` (library). They are also selectable in the routine builder (Train as a way home; Mess hall and Library as stops).
- Figures now have arms, legs, a neck, ears, eyes, a mouth and three hair styles. Bus and train passengers are drawn per window, with handrails and standing riders when crowded.
- Motion: slower, eased bob, swing and spin cycles; GPU hints on the scrolling layers. All animation is off under `prefers-reduced-motion`.
- Preview: chip taps repaint once per animation frame, and each scene is cached by mode, time, weather and crowd.
