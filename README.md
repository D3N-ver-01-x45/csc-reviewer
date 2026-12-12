# CSC Reviewer

A visual, step-by-step reviewer for the Philippine Civil Service Exam, made for learners who find walls of text and symbols hard. Independent study aid, **not affiliated with the Civil Service Commission**.

- **Today**: a 4-week plan in short daily bites (about 15 minutes a day).
- **Learn**: Numerical, Analytical, Verbal, Clerical and General Info. 12 topics have animated, drag-to-solve lessons. Questions have 3 levels and step up when they get too easy.
- **Why? replays**: a wrong answer can be replayed as a short animation of the mistake.
- **Agencies**: logo flip cards, a match game, a tappable branches-of-government map, and logo questions.
- **Mistakes**: every missed question, ready to try again.
- **Mock exam**: quick, full Professional (170 items) and Sub-Professional (165 items), with an overall timer, saved progress, 3 passes and 80% to pass.
- **Progress**: readiness meter, streak and badges.
- **Focus tools**: Pomodoro timer, focus mode, and a right-answer chime and confetti (can be muted).

All questions are original and generated with new numbers and wording each time. Progress is saved in your browser (localStorage).

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # checks every question generator
npm run build    # static site in dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Credits

Some verbal, analytical, clerical and General Information items are adapted from [csc-reviewer](https://github.com/agurokeendavid/csc-reviewer) by Keen David Aguro, MIT License (see `src/content/ref/LICENSE`).

Agency logos in `public/logos` are thumbnails from Wikimedia Commons (public domain, except the PhilHealth logo, CC BY-SA 4.0). Sources are listed on the Agencies screen. They are shown for study only; this app is not affiliated with any agency.
