# StudyOrbit

Find classmates who study the same subjects at the same times, and form a study group.

Made for Cosmo Hacks 2026. Theme: Tech for Student & Community Life.


## go to link to try it out
https://chungfung0816.github.io/studyorbit/

## The problem

Students who want to study together often don't know who else is taking the same subject and is free at the same time.

## What it does

1. Pick your subjects and the times you are free.
2. Classmates who fit appear as planets around you. The closer the planet, the more free time you share.
3. Type what you are stuck on, in your own words. An AI model finds the closest study topics and the classmates who can help.
4. Swap invite links with a friend, and you appear in each other's orbits as real people.
5. Join a study group that fits, or start your own.

## Run it

Download the files and open `index.html` in a browser. There is nothing to install. The AI needs an internet connection the first time, to download the model.

## How matching works

A classmate matches only if you share at least one subject **and** at least one free time.

    score = shared subjects x 2 + shared times

The list of matches is sorted by score. The orbit distance uses shared times only: 4 or more is the inner ring, 2 or 3 is the middle ring, and 1 is the outer ring. See `findMatches` and `drawOrbit` in `script.js`.

## How invite links work

There is no server or database. Your display name, subjects and free times are written in the link, after the `#`:

    index.html#friend=Sam&tag=k3x9qa&subjects=0,1&times=2,4

The page shows what the link contains before you copy it. Anyone who has the link can read those details. The tag is random, and lets a newer link from the same person replace the old one. Each person sends their own link, because a link only works one way. To try it alone, use the practice link in step 2 of the page. See `invite.js`.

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
| `invite.js` | Makes and reads invite links |
| `ai.js` | The AI: loads the model and ranks topics |
| `evaluate.html`, `evaluate.js` | Tests how accurate the AI is |
| `script.js` | Matching, drawing the page, and clicks |

## What is not real yet

The built-in classmates and groups are sample data. Friends added by link are real, but their details only change when they send a new link, and groups you start are not shared with them. A shared database would fix both.

## Tools and AI use

Built with HTML, CSS, JavaScript and Transformers.js. The font is Outfit, from Google Fonts.

Claude (an AI assistant by Anthropic) suggested the idea and the name, and wrote the first version of the code, the AI feature, the invite links, the test questions and this README.
