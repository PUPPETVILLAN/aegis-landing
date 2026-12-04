# Aegis landing page

A static, consent-first security-awareness product concept. No build step and no external assets.

## Local preview

```sh
python3 -m http.server 8099
```

Then open <http://127.0.0.1:8099/>.

## Motion system

- **Scroll film** — the opening is a 300vh native scroll timeline with a sticky 100vh stage. Three statements (Trust / Train / Prove) crossfade and re-stage as you scroll, while the core rotates and grows. No wheel hijacking.
- **Living core** — a lightweight 2D canvas projects a 3D particle sphere. Depth-sorted points, wireframe latitude/longitude lines, orbit rings, pointer parallax, and scroll progress are all rendered by `core-visual.js`. No WebGL, no library.
- **Platform scenes** — the platform section is a second sticky scroll scene. Four scenes (Scope, Simulate, Coach, Prove) change the readout, the floating product fragments, and the core's rotation. Tabs jump directly to a scene; mobile uses tab-driven scenes without stickiness.
- **Craft** — the technique notes are paired with an editorial quote and a slow principle marquee instead of a draggable card stack.
- **Feature tilt** — cards follow the pointer with a subtle rotation and a moving light glare.
- **Demo flip** — the report-phishing demo card flips in on the Y axis.
- **Scroll reveals** — content enters with staggered motion via `IntersectionObserver`.

## Techniques used

- A small perspective projector in `core-visual.js`: Fibonacci sphere points, latitude/longitude wireframe loops, depth sorting, and per-point alpha/size.
- CSS `perspective`, `translateZ`, `transform-style: preserve-3d`, and layered transforms for the floating fragments.
- `requestAnimationFrame` + lerp for pointer motion; one queued scroll frame updates the nav, film, and platform scenes.
- Scroll position mapped to film phase and platform scene index, with active-state tabs and a progress rail.
- `prefers-reduced-motion`, `prefers-contrast`, keyboard focus, and print styles are handled. The film becomes a single static stage and the canvas renders one frame when motion is reduced.
