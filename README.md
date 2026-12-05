# Arabic Quest — رحلة العربية

A gamified, fully static web app for learning Arabic. HTML5 + CSS3 + vanilla JavaScript (ES modules). All learning content lives in JSON; progress is saved in LocalStorage. No backend, Node.js, npm or paid services needed.

## Main features
Landing page · onboarding with optional placement test · dashboard (XP, streak, daily challenge, resume) · 6-world learning path with unlock logic and quizzes · data-driven lesson engine · 6 mini-games · vocabulary library with flashcard review · simulated AI tutor · achievements · profile, settings, export/import/reset.

## Run it (do NOT open index.html via file:// — JSON is loaded with fetch)
- **Windows:** double-click `start.bat` (uses Python if installed; otherwise falls back to `start.ps1`, a built-in PowerShell server, no install needed).
- **macOS / Linux:** `sh start.sh` (or `python3 start.py`, or `python3 -m http.server 8000` then open http://localhost:8000).

## Folder structure
```
index.html        landing page          pages/   app pages (onboarding, dashboard, learning-path, lesson, games, vocabulary, ai-tutor, achievements, profile)
css/style.css     design system         js/      storage, progress, app (shell) + one module per page; lesson-engine, game-engine, tutor-engine
data/*.json       ALL content           assets/  icons, images, audio (speech uses the browser's text-to-speech)
```

## Editing content
- **Add vocabulary:** append an object to `data/vocabulary.json` (fields: id, arabic, english, transliteration, partOfSpeech, exampleArabic, exampleEnglish, category, difficulty, level, lessonId, image (optional https URL), emoji, audio).
- **Add a lesson:** (1) add its words to `vocabulary.json`; (2) add ≥8 questions to `questions.json` with the new `lessonId` (`correctAnswer` must exactly match one option); (3) add a lesson to `lessons.json` with `worldId`, a unique `order`, `vocabIds`, `prerequisites` (usually the previous lesson id), `examples`, `explanation`; (4) add its id to the world's `lessonIds` in `worlds.json`. No JavaScript changes are needed.
- Games, achievements (`metric`: xp, lessons, worlds, streak, words, perfect, games, favs), daily challenges (`metric`: lessons, words, xp, games, perfect, reviews) and tutor rules (`tutor-rules.json`) are edited the same way.

## Deploy
Upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, Apache/Nginx). Paths are relative, so it also works in a sub-folder.

## Known limitations
- Progress is stored only in the browser (no accounts or cloud sync). Use Profile → Export to back up.
- The AI Tutor is **simulated** (rule-based, `data/tutor-rules.json`). A real AI needs your own backend/serverless endpoint called from `js/tutor-engine.js` `reply()`; never put API keys in frontend files.
- Pronunciation uses the browser's speech synthesis; Arabic voices vary by device. No recorded audio files are included.
- Vocabulary uses emoji illustrations (no external photos), so it works offline; `image` URLs can be added per word.
- Question types shipped in JSON: multiple-choice and sentence-completion; matching, letter-ordering, picture and listening exercises are provided through the Games Center. Dark theme is not included.
