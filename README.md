# Aegis landing page

A static, consent-first security-awareness product concept. No build step, no external assets.

## Local preview

```sh
python3 -m http.server 8099
```

Then open <http://127.0.0.1:8099/>.

## Motion system

- **Cinematic loop** — the platform section is a sticky scroll scene. Four scenes (Scope, Simulate, Coach, Prove) move through a 3D deck as you scroll; tabs jump directly to a scene.
- **Card stack** — the Craft notes section has a draggable 3D stack. Release velocity carries into a short glide.
- **Hero depth** — the dashboard tilts toward the pointer using `perspective`, `rotateX/Y`, and layered `translateZ`.
- **Feature tilt** — cards follow the pointer with a subtle rotation and a moving light glare.
- **Demo flip** — the report-phishing demo card flips in on the Y axis.
- **Scroll reveals** — content enters with staggered motion via `IntersectionObserver`; no scroll-jacking.

## Techniques used

- CSS `perspective`, `translateZ`, `transform-style: preserve-3d`, and layered transforms instead of WebGL.
- `requestAnimationFrame` + lerp for pointer motion, with release inertia on the stack.
- Scroll progress mapped to scene position for the cinema deck, with active-card focus to keep text crisp.
- `prefers-reduced-motion`, `prefers-contrast`, keyboard focus, and print styles are handled.
