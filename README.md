# Aegis landing page

A static, consent-first security-awareness product concept. No build step, no external assets.

## Local preview

```sh
python3 -m http.server 8099
```

Then open <http://127.0.0.1:8099/>.

## Notes

- CSS 3D transforms (`perspective`, `translateZ`, `preserve-3d`) power the card stack, hero depth, tab transitions, and demo card flips.
- Pointer tilt and stack drag use `requestAnimationFrame`; release velocity carries into a short glide.
- Scroll reveals use `IntersectionObserver`, not scroll-jacking.
- `prefers-reduced-motion`, `prefers-contrast`, keyboard focus, and print styles are handled.
