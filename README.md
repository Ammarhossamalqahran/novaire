# NOVAIRE — real estate landing page

A static site. No build step, no server, no dependencies to install.

## How to open it

Double-click `index.html`. It opens in any browser and works offline, because the fonts and images are inside the folder.

To look at it at a real screen size, open the browser's developer tools and switch to a phone width. It is built to work down to 320px wide.

If you want to serve it over a local address instead of a file path, run this inside the folder and open the address it prints:

    python3 -m http.server 8000

## What is in the folder

    index.html            the page
    assets/styles.css     all styling, colours and breakpoints
    assets/app.js         scroll reveals, parallax, counters, menu, form check
    assets/fonts/         Playfair Display and Inter, stored locally
    assets/img/           the photos
    screenshots/          how it actually looks (desktop and mobile)

## Colours

    cream    #f3f2ea   page background
    sand     #e9e8dd   alternating sections
    ink      #14150f   dark sections and text
    gold     #b39a62   accents and numbers

## Things to know

- The building photos are AI-generated placeholders. Swap them for real renders by replacing the files in `assets/img/` and keeping the same names.
- Playfair Display and Inter stand in for the original fonts. Both are open licence, loaded from the folder so nothing is fetched from the internet.
- The contact form has no backend. It checks the fields and then says so. Point it at a real endpoint when there is one.
- The four "Why Novaire" items show a short description on hover. Those lines are written copy, not from the reference.
- The hero background is the dusk building render `assets/img/hero.jpg`, given a slow Ken Burns drift in CSS (24s, scale 1.06 to 1.14 with a small pan, alternating so the loop has no seam). The pause button at the bottom right of the hero stops and starts that drift. With reduced motion the drift never runs and the button is not shown.

© 2026 NOVAIRE
