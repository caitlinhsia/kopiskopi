# vendor

Third-party libraries, bundled as single ES modules so the site still needs
no build step. Scenes load them lazily through `lib.js` (`gsapLib()`,
`threeLib()`, `lottieLib()`, `riveLib()`), so a scene that doesn't use one
never downloads it.

| file | library | version | licence |
|---|---|---|---|
| gsap.js | GSAP + MotionPath, SplitText, CustomEase | 3.15.1 | GSAP standard no-charge licence, https://gsap.com/standard-license |
| three.js | three.js | 0.187.0 | MIT (licenses/three.txt) |
| lottie.js | lottie-web (light SVG player) | 5.13.0 | MIT (licenses/lottie-web.txt) |
| rive/ | @rive-app/canvas-lite + wasm | 2.57.1 | MIT |

To update: `npm i gsap three lottie-web @rive-app/canvas-lite esbuild` in a
scratch folder, then re-bundle with esbuild (`--bundle --minify --format=esm`).
