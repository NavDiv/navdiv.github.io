# Navid Divana

A static Astro portfolio with four case studies and a browser-based PrepDeck beatgrid demo.

## Run locally

Use Node.js 24 and npm.

```sh
npm install
npm run dev
npm run build
npm run preview
```

Project copy and media selections live in `src/site.mjs`. The shared media component accepts images, videos with captions, galleries and interactive HTML. Assets and browser scripts live in `public`.

The PrepDeck example uses generated audio and runs entirely in the browser. The accounting example uses fictional data. The Divana Music image is a screenshot of the live website.

GitHub Actions builds and publishes the `main` branch to GitHub Pages. The Astro config also supports a GitHub Pages project subpath through `PORTFOLIO_BASE`.
