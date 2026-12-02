# Installation and everyday use

Implemented on 2026-11-22 in React. The earlier specification documents describe the requirements; this guide describes the delivered commands and storage layout. Later explicit user instructions still take precedence.

## Start studying

Requires Node.js 22.13+ or 24+ (verified with Node 24.11.0 and npm 11.6.1).

```sh
cd /Users/usuario/Documents/github/chinois
npm install
npm start
```

Open **http://localhost:4173** in the agent browser, preferably the Codex browser, for content and interface review. Keep the terminal running; stop it with Ctrl+C. After installation, future launches need only `npm start`. If another app uses that port, run `PORT=4174 npm start` and open the printed address. `npm install` builds the app automatically; `npm run build` rebuilds it after application source changes. Adding content requires neither rebuilding nor restarting.

Open the document, select a word on its original page, or use **Text companion & learning units**. Explore characters or sentences with the unit selector. Details show concise English meanings, tone-mark pinyin, optional character breakdown, grammar, and IPA alongside pinyin, with compact pronunciation playback and voice-information icons immediately after the transcription. The source PDF remains unchanged, including illustrations and decoration. Page size controls and normal browser zoom work together.

**Add to practice** selects an occurrence. **Practise selection** uses reviewed questions tied to those exact occurrences; some selections have no questions yet and explain this honestly. **Practise page** uses the current physical page; **Practise document** uses the available document bank. Selecting a sentence also includes its explicitly contained learning units, while repeated text elsewhere stays outside that selected scope. Select an answer, then **Check answer**, read the explanation, and continue to results. Mistakes can be retried. **See original context** and **Return to reading** preserve the session. In-app library navigation retains the open document; reloading resets personal session progress.

Lesson 1 is physical page 1 of `new-hsk-1`. It contains 47 entries, 77 occurrences and 12 reviewed questions across all seven categories; listening questions are hidden until local playback has completed successfully. Pages 2–5 remain readable originals marked **Not prepared**. Decorative seals and a tiny illustration label are visible but not confidently transcribed. Sentence-level/mixed-name IPA is omitted where unreviewed; word and character IPA remains available. The page's coverage notes disclose these exceptions.

## Flashcards · 2026-11-30

Open a document and choose **Flashcards** in the top navigation, or **Flashcards for page** beside the reader heading. The compact **Document**, **Study material** and **Cards this session** selectors choose the document, physical page/whole-document scope and up to 10, 20 or 50 cards. Session size stays selected across deck changes. The deck comes from each page’s prepared `flashcards.json`, which references its existing entries and annotations. Meanings and pronunciation stay in `entries.json`. The preparation policy includes reviewed Hanzi characters/words of up to four characters; sentences and images are excluded.

Recall the meaning from the Hanzi front, then click/tap the card (or press Enter/Space) to reveal the meaning, reviewed pinyin and separately labeled IPA. Click again to turn it back without grading. Reduced-motion preferences use a static side swap. **Supporting details** expands the explanation. The **ⓘ** icon opens the full reader-style details without leaving the session: available parts, tone guides, stroke order/history, grammar and original text. Explore linked characters/sentences or start writing practice; **Flashcards** resumes the card. Escape/Close returns to the same revealed card.

Rate recall with **Again — Repeat this session**, **Hard — More practice**, **Good — Regular practice** or **Easy — Less practice**. These choices tell the app which words and characters to bring back more often in future sessions. Again repeats the card in the current session too. New sessions choose cards randomly, favoring difficult and unseen material; all cards remain available without dates or waiting periods. Cards you know well can still appear occasionally. Counts show cards to practise (Again/Hard), unseen cards and the deck total.

Recall ratings persist in this browser on this device under `openhao.flashcards.v1` (payload version 2). Old interval-based progress is read and converted into recall preferences while preserving review/lapse counts. Page and document scopes share progress for identical cards; different meanings, readings, documents and explanation languages stay separate. Unchanged semantic cards survive revisions. Reloading resets the session but retains saved preferences; clearing browser data removes them. Save failures are shown, and practice remains usable in the current deck. **How flashcards work** keeps guidance and storage information in a disclosure. There is no account or synchronization.

### Prepare or curate library flashcards

After authoring/reviewing a requested page and marking it ready in staging, run:

```sh
npm run content:flashcards -- --id DOCUMENT --pages "1,3-4"
npm run content:validate -- --id DOCUMENT
npm run content:publish -- --id DOCUMENT
```

The command writes only missing `pages/pNNNN/flashcards.json` files. It groups reviewed source occurrences by entry and records stable IDs, entry/source references and review status. Inspect/curate the definitions before publication; an explicit empty deck stays empty. For a requested backfill of all currently prepared pages use `--all-pages`. Existing decks are preserved, and a repeat run is a no-op. No original PDF is reprocessed and accepted page files remain unchanged.

Correct a published definition with `content:lookup` / `content:repair` using `DOCUMENT:p0001:flashcard:CARD_ID@rREVISION`; retain its ID, review dependencies, validate and publish. Meanings/pinyin remain entry corrections. Legacy v1 packages still work through compatibility definitions supplied by the content loader; the browser never chooses vocabulary from document text. Local HTTP and GitHub Pages export load the same prepared definitions.

## Offline use and pronunciation

After initial npm installation, all app assets, PDF data, translations and questions are served from this computer. No account, API key, AI session, dictionary service or CDN is used while studying. Keep the installed `node_modules`, `dist`, and `data` directories. Starting the local server and reopening the localhost URL do not need internet. Application/content files persist on disk; browser cache is not their only copy.

Playback uses only local Mandarin voices reported by the browser (`localService` and Mandarin locale); it never falls back to a remote voice. Select **Play pronunciation** to test it. A completed playback enables listening practice for this session. Stop/replay controls prevent overlapping speech; failures keep text study usable. Browser completion is a useful availability signal, not proof of audible, disconnected operation. Install a Mandarin voice through macOS speech/accessibility settings if needed, then reopen the browser. Actual disconnected speech remains a device/browser acceptance check; see the verification report.

Open **Voice settings** under an item's pronunciation to choose a local Mandarin voice, preview the same sample sentence, and select Natural (1×), Slower (0.8×, the existing default), or Slowest (0.7×) playback. The choice applies throughout the app, including practice and flashcards, and is saved in browser storage under `reader.speech.v1`. A storage failure leaves it usable for the session and shows a notice. Mainland, Taiwan and Singapore Mandarin locales are supported; Cantonese and remote voices are excluded. Changing voice stops current playback and requires another completed playback before listening questions become available. An unavailable saved voice falls back visibly to the first local voice without forgetting the saved choice.

On Mac, use **System Settings → Accessibility → Read & Speak → System voice → ⓘ** to preview and download Chinese voices (older macOS calls this Spoken Content). Try Enhanced/Premium variants if offered for Mandarin. After downloading, choose **Refresh voices** in the reader or fully reopen the browser. Only voices exposed by that browser can appear in the selector; installation alone does not guarantee browser availability. See [Apple's voice instructions](https://support.apple.com/guide/mac-help/change-the-voice-your-mac-uses-to-speak-text-mchlp2290/mac).

## Add another page or PDF

Tell the agent, for example: “Prepare physical page 3 of new-hsk-1” or “Prepare physical pages 1–2 of /path/to/another.pdf.” The repository instructions lead it to [the preparation skill](../../skills/prepare-material/SKILL.md). Default learning preferences are saved in `config/learning-profile.json`.

Preparation additionally requires Python 3 and PyMuPDF. Install once:

```sh
npm run setup:extractor
```

Studying already prepared content does not require Python. A working local Tesseract plus appropriate language packs is needed only for OCR. Add `--ocr` to extraction to use local OCR; `CHINOIS_OCR_LANG` defaults to `chi_sim+eng`. This computer's current Tesseract binary has the wrong CPU architecture; the skill reports affected extraction gaps rather than inventing text/coordinates.

Agent command examples:

```sh
npm run content:inspect -- --input "/absolute/path/material.pdf"
npm run content:extract -- --input "/absolute/path/material.pdf" --id "my-document" --pages "1"
npm run content:extract -- --id "my-document" --pages "3-4"
# Agent authors and reviews staged entries, occurrences and questions.
npm run content:diagnose -- --id "my-document" --page 3
npm run content:validate -- --id "my-document"
npm run content:publish -- --id "my-document"
npm run content:list
```

Every command supports `--help`. Missing page scope is an error; full processing requires `--all-pages`. Ready pages skip without changing the revision. Extracted unfinished pages remain staged for authoring/resumption. An agent marks a page ready only after visual extraction review and a separate linguistic/question review. Unknown schema versions, unsafe paths, source/asset hash changes, bad anchors, ambiguous duplicate choices and broken references block publication. Uncertain records stay outside reviewed details and practice.

## Corrections and backups

Use **Copy reference** in item details. If copying fails, select the displayed reference. Question feedback also has a selectable correction reference. Give that exact reference and the desired correction to the agent:

```sh
npm run content:lookup -- --ref "new-hsk-1:p0001:annotation:a-0001@r1"
npm run content:repair -- --ref "new-hsk-1:p0001:entry:e-character-001@r1"
# Edit only that record, review affected questions, then validate and publish.
```

Lookup reports the current revision even for an older copied reference. Repair keeps stable IDs and restricts modifications to the target record and dependent questions. Ordinary item repair cannot alter source text, coordinates or original assets. An extraction correction needs an explicitly scoped migration and remapping of affected references. Never edit a published revision directly.

Back up the complete **data/** directory. `data/pdfs/` contains the immutable original once; `data/library/<id>/revisions/<n>/` contains durable generated content. `current.json` points to the accepted revision. Staging is under `data/staging/` and never appears as usable learning material. Old revisions are retained for recovery and active sessions. These private files are excluded from Git. A new checkout alone does not contain the user's PDFs/lessons; restore `data` from backup or ask the agent to prepare requested pages again.

If publication is interrupted after a revision directory was copied but before the pointer changed, the previous revision remains usable. Inspect the abandoned revision against `current.json` and staging, move the unused revision to a backup location, then rerun publication. A stale-base or lock error needs an agent to inspect concurrent work before retrying. Never force-overwrite a newer accepted revision.

## Implementation choices

React 19 with Vite builds locally installed PDF.js and its worker. PDF.js renders the authoritative PDF at device pixel resolution; normalized genuine character boxes form word/line overlays. The complete original remains available without rendering unrequested pages during preparation. MuPDF emits page-scoped transcript, character geometry, provenance and a diagnostic image. This uses its [documented raw character extraction](https://pymupdf.readthedocs.io/en/latest/app1.html), rather than splitting whole-line boxes.

PDF.js was chosen over pre-rendering every page because all five original pages must remain readable while only requested pages are prepared. The first source is 45,710,226 bytes; a page image would still require retaining the original and would add generated assets for unrequested pages. The first ready package is approximately 1.8 MB plus the 44 MiB original; the frontend build is approximately 1.8 MB. Source fidelity and browser checks are recorded in [verification.md](verification.md).

The server binds to IPv4 loopback and rejects non-local Host headers. Content Security Policy restricts fetches to the local origin. It validates discovered packages and isolates malformed documents. A small atomic current-pointer switch publishes immutable revision directories, retaining previous data. Catalog polling happens every four seconds in the browser; active study stays pinned until **Load updated material** is chosen. No saved personal learning history is written.

Machine-readable v1 schemas are in `schemas/`; additional integrity/reference checks are in the local validator. Original proposal layout is refined by the immutable `revisions/<n>` directory and pointer; manifest-relative runtime paths and page-local anchors keep their specified meanings.

## Development verification

### Stroke order and handwriting

Writing instructions are hidden by default behind the small **Writing help** question-mark icon beside the completion count. Click it (or use Enter/Space when focused) to show or hide the guidance without affecting practice progress.

Select a single character in the reader and expand **Stroke order**, then choose the **Play stroke order** icon. This expandable section contains the character's writing-practice action. Inspector playback uses a compact play/pause icon with an accessible label and tooltip; play becomes available again after completion. Restart remains available on writing-practice boards. Pronunciation in reading and listening questions uses one matching play icon that switches to stop while audio is starting or playing and returns to play when finished. Reader playback is available only for single-character entries; words and sentences retain their existing exploration of constituent parts.

From any character, word, or sentence detail, choose **Practise writing** to start a separate handwriting session. All character boards appear together in source order, at 160px with 16px horizontal gaps, and wrap to additional rows on smaller screens. Repeated characters keep independent progress. Draw with a mouse, finger, or pen; strokes must follow the supplied order and direction. Two missed attempts reveal a hint. Pinyin for the full target appears above the boards; each board displays a reviewed pronunciation from the target's linked character entries, with unavailable or ambiguous readings left explicit rather than guessed.

Each board has a small **play** icon and **restart** icon with accessible labels and 44px targets. Play keeps accepted strokes visible, demonstrates only the remaining strokes, then automatically restores the pre-example drawing state without awarding completion or changing retries. Restart clears accepted strokes but keeps that character's retry count. Written characters remain visible beside unfinished ones. The summary appears automatically when all characters are written or explicitly skipped; **Practise again** restarts the whole exercise. The writing page has no **See original context** action; **Return to reading** returns to the reader, and the **Writing** navigation item resumes every board's progress. Multiple-choice source links and character-only reader playback remain separate. Reloading resets learner progress.

Hanzi Writer 3.7.3 and `hanzi-writer-data` 2.0.1 are npm dependencies. All character data is served locally at `/hanzi-data/<character>.json`; the CDN default is replaced with a local loader. The production server and Vite development server support that route. Restart an already-running production server after this application update, then reload the browser. Later content publication still requires no restart. Missing character data produces retry/skip controls rather than marking an exercise as successfully written. All currently published reviewed learning targets are covered by installed data, verified by an automated check.

The rendering adapter uses Hanzi Writer's renderer override with SVG coordinates and scoped pointer listeners. Pointer capture supports drawing outside the board boundary, and cleanup aborts listeners and cancels quizzes/animations. Character data derives from Make Me a Hanzi / Arphic Technology under the Arphic Public License, retained in `node_modules/hanzi-writer-data/ARPHICPL.TXT`; Hanzi Writer code is MIT-licensed. See the [upstream documentation](https://hanziwriter.org/docs.html).

```sh
npm run setup:extractor
npm test
npm run build
```

Tests create isolated synthetic PDFs and packages in temporary storage, including a second document and a rotated page. The HTTP test starts a temporary loopback server; it requires permission to listen locally in restricted execution environments. Tests do not modify real accepted lesson data. Use the acceptance report for the boundary between automated checks, historical browser observations and outstanding capability limits.

## Visual style references · 2026-11-22

The user's two repository JSON references supersede the earlier Navy/Teal/Beige palette and system-font default for the application interface:

- [Reference 2](design-references/website-style-reference-2.json): spacious editorial sections, restrained hierarchy, fine dividers, minimal containers and no decorative shadows, adapted to the library, PDF reader and practice workflow. Its fonts and colors are excluded.
- [Reference 1](design-references/website-style-reference-1.json): locally bundled Geist and Geist Mono, white canvas, near-black `#0b1015` text, blue `#0562ef` actions, muted text, small 4px control corners, and the `#1a2838` / `#fffbf5` book-cover pairing. The interface uses this reference's light appearance regardless of system theme.

Fonts are supplied through the Fontsource variable-font packages and included in the build; no runtime font service is required. Source PDF artwork and text retain their original appearance. Always prefer the agent browser, such as the Codex browser, for content and interface review. The styling change was verified with a production build and local HTTP availability; the preview was opened in Codex, without an interaction review.

See [current visual design and reference roles](design-references/README.md) for the complete implemented style details.

## TypeScript structure · 2026-11-23

The browser, local server, and content commands now live under `src/client`, `src/server`, and `src/content`, with shared definitions in `src/contracts`. See [TypeScript architecture and development](typescript-architecture.md) for module ownership, state, runtime validation, commands, and checks. The Python extractor remains in `tools/`. Existing npm launch and preparation commands, private library paths, revision publication, and correction references remain compatible.

## Explanation languages · 2026-11-27

The library groups manifests sharing an optional `variantGroup` into one card. Choose EN or FR on the card, then open the document. The preference is saved as `reader.translation-language` in browser storage; unavailable storage falls back to an in-memory preference, and lessons without French open in English. Direct URLs always open the requested document regardless of preference.

Paired lessons also show EN/FR beside their study heading. Reader and Writing switches keep the physical page and annotation. Practice switches keep the current page scope (or whole-document scope), clear the previous session, and return to setup with the selected language's reviewed questions. The interface remains English, while prepared meanings, questions, options, and feedback use the chosen package. Bundled character-history and pronunciation guidance remain English.

Leçon 00 uses English revision 4 and French revision 2 to add the shared group metadata. All existing page files, including translations, remain byte-for-byte unchanged from English revision 3 and French revision 1; earlier revisions remain available. Page 27 retains its reference-only status and is not promoted to ready.

### English and French platform routes

Use `/en/` or `/fr/` and the header's EN/FR buttons to choose the platform language. The matching library shows only documents available in that language. Switching a paired document preserves its page/source reference; otherwise the destination library opens. Library contents are not translated by this interface change. The URL supersedes the former saved explanation-language fallback. See [localization maintenance](localization.md) for translation catalogs, route behavior, and validation.
