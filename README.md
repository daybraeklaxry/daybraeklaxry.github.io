# Xvyuan Liu — Personal Academic Homepage

A clean, lightweight static academic homepage styled after [chuanyangjin.com](https://chuanyangjin.com/) (Google Material 2 palette, `Hanken Grotesk` typography, interactive research summary cards, collapsible news log, expandable paper TL;DRs, and a `Selected / All` publications filter).

Zero build step required — ready to preview locally or push straight to GitHub Pages (`daybraeklaxry.github.io`).

## Replacing Placeholders (Avatar, CV, Life Photos)

1. **Avatar Photo**
   - Currently using your uploaded illustration at `assets/img/avatar.jpg`. Replace that file anytime with a new square photo (`800×800` recommended) — no HTML edits needed.
2. **Curriculum Vitae (CV)**
   - Place your PDF at `assets/files/Xvyuan_Liu_CV.pdf`.
   - In `index.html`, find `<!-- CV LINK -->` inside `.dock`, uncomment the `<a>` tag, and remove the placeholder `<button>`.
3. **Life Gallery Photos**
   - Add photos to `assets/img/life/` and replace `.photo-grid-placeholder` in `life/index.html` with the commented-out `<div class="photo-grid">...</div>` template. The masonry layout and lightbox viewer activate automatically.

## Local Preview

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploying to GitHub Pages

Copy or push the contents of this repository to your `daybraeklaxry/daybraeklaxry.github.io` repository on GitHub (on the `main` branch, root folder) and enable **Settings → Pages → Deploy from a branch (`main` / `/ (root)`)**.
