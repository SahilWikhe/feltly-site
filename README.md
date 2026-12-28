# Feltly site

The website for the Feltly app, at https://sahilwikhe.github.io/feltly-site/. Plain HTML, CSS and JavaScript with no build step: push to `main` and GitHub Pages publishes it.

- `index.html`: the page, including the support section (`#support`, the App Store support address) and all text.
- `privacy.html`: the privacy policy. The app links to it, so keep its address.
- `site.css`: the look. The colors come from the app and sit at the top. Each `.slot` rule says how big, round and colored the shape is in that scene.
- `site.js`: the one shape that springs from slot to slot, the chips, the sample hand, and the bet you can try. With Reduce Motion on, every scene stands still.

To rename the app, replace the word "Feltly" in these files (not in web addresses) and make new `icon.png` and `share.png` files.
