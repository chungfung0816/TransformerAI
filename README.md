# StudyOrbit

Find classmates who study the same subjects at the same times, and form a study group.

Made for Cosmo Hacks 2026. Theme: Tech for Student & Community Life.

## The problem

Students who want to study together often don't know who else is taking the same subject and is free at the same time.

## What it does

1. Pick your subjects and the times you are free.
2. Classmates who fit appear as planets around you. The closer the planet, the more free time you share.
3. Type what you are stuck on, in your own words. An AI model finds the closest study topics and the classmates who can help.
4. Join a study group that fits, or start your own.

## Run it

Download the files and open `index.html` in a browser. There is nothing to install. The AI needs an internet connection the first time, to download the model.

## How matching works

A classmate matches only if you share at least one subject **and** at least one free time.

    score = shared subjects x 2 + shared times

The list of matches is sorted by score. The orbit distance uses shared times only: 4 or more is the inner ring, 2 or 3 is the middle ring, and 1 is the outer ring. See `findMatches` and `drawOrbit` in `script.js`.

## How the AI works

The model is [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2), a small open language model (Apache 2.0 license). It runs inside the browser with [Transformers.js](https://huggingface.co/docs/transformers.js), so there is no server and no API key, and questions stay on the student's device.

1. The model turns each topic in `data.js` into an embedding: a list of 384 numbers that captures its meaning.
2. It turns the student's question into an embedding the same way.
3. The code compares them using cosine similarity. The closest topics win.

So "My function keeps calling itself and never stops" finds **Recursion**, even though the two share no words. If the best score is below 0.2, the page says the AI is not sure. The student always sees three topics and picks the right one.

### How well it works

`evaluate.html` runs 72 test questions with known answers, and compares the AI with plain word matching.

| | Right topic first | Right topic in top three |
| --- | --- | --- |
| AI | 65 of 72 (90%) | 68 of 72 (94%) |
| Word matching | 16 of 72 (22%) | 19 of 72 (26%) |

These questions were written for this project by the same AI assistant that wrote the topics, so real students' questions may score lower. Open `evaluate.html` to run the test yourself and see the ones it gets wrong.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | The page's structure |
| `style.css` | Colours and layout |
| `data.js` | Sample classmates, groups and study topics |
| `ai.js` | The AI: loads the model and ranks topics |
| `evaluate.html`, `evaluate.js` | Tests how accurate the AI is |
| `script.js` | Matching, drawing the page, and clicks |

## What is not real yet

The classmates and groups are sample data. Your choices are saved only in your own browser, so two students cannot see each other yet. The next step would be accounts and a shared database.

## Tools and AI use

Built with HTML, CSS, JavaScript and Transformers.js. The font is Outfit, from Google Fonts.

Claude (an AI assistant by Anthropic) suggested the idea and the name, and wrote the first version of the code, the AI feature, the test questions and this README.
