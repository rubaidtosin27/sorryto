# "I'm Sorry" — asset guide

The site works right out of the box: any placeholder image/audio that isn't
found simply falls back to a soft glyph (🤍 💧 🐼 🎈 🌱 🥺 🤗) or silence, so
nothing ever looks broken. Drop your own files into these paths and they'll
be picked up automatically — no code changes needed.

## Character images (one per page)
```
images/page1-character.png   – page 1, "give me a minute"
images/page2-character.png   – page 2, "I know I hurt you"
images/page3-character.png   – page 3, "you mean so much"
images/page4-character.png   – page 4, "memories"
images/page5-character.png   – page 5, "I learned"
images/page6-character.png   – page 6, "one more chance"
images/page7-character.png   – page 7, "no matter your answer"
```
Square PNGs with transparent backgrounds, roughly 400×400px, look best in
the circular frame.

**A note on the characters in the brief:** Baymax, Winnie the Pooh and
Stitch are Disney characters, so I didn't generate art of them myself —
that's their copyright, not something I can produce or hand out. The
placeholders above are wired up and ready; if you own art, screenshots, or
licensed images of characters you'd like to use personally, just drop them
into these exact filenames. Alternatively, a cute plush photo, a couple's
own drawing, or a commissioned illustration would slot in just as well.

## Memory photos (page 4)
```
images/memory1.jpg
images/memory2.jpg
images/memory3.jpg
```
These render inside the polaroid frames. Any aspect ratio works — they're
cropped to fill.

## Background music
```
audio/soft-piano.mp3
```
Keep it soft/instrumental and under ~3MB for a fast load. It loops
automatically and only starts after the visitor's first tap (browsers
block autoplay with sound otherwise).

## Files
- `index.html` — structure & content (edit the story text directly in here)
- `style.css` — all visual design, colors, glassmorphism, animation
- `script.js` — navigation, particles, audio, confetti, image-fallback logic
