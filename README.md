# CSC Reviewer

A visual, step-by-step reviewer for the Philippine Civil Service Exam, made for learners who find walls of text and symbols hard. Independent study aid, **not affiliated with the Civil Service Commission**.

- **Today**: a 4-week plan in short daily bites (about 15 minutes a day).
- **Learn**: Numerical, Analytical, Verbal, Clerical and General Info. Work problems have an animated lesson.
- **Mistakes**: every missed question, ready to try again.
- **Mock exam**: 1 minute per item, 3 passes (easy ones, flagged, blanks), weighted score, 80% to pass.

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
