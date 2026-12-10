# Current implementation requirements

Status: developer handoff specification, updated 2026-11-20 with the user's learning preferences and incremental page preparation decisions. Application and skill implementation have not started.

## 1. Authority

The [original requirements](requirements.md) remain an unchanged historical baseline. This document records the user's subsequent decisions and overrides that baseline wherever they differ. The [content contract](content-contract.md), [agent workflow](agent-workflow.md), and [delivery plan](delivery-plan.md) define the proposed implementation contract for these decisions. Technical details in those documents are design proposals, not claims that the user selected a library or framework.

Order of precedence: later explicit user instructions, this document, the original requirements, implementation/design guidance. Record future scope changes here or in a linked dated decision; do not silently merge contradictory requirements.

### Product description

A personal, offline study library for someone starting Chinese from zero. The user runs a local npm application and studies original PDF pages in the local browser. Selecting a character, word, or phrase reveals concise English explanations, Mandarin pronunciation aids, and available speech. Multiple-choice practice develops character recognition, basic meanings, pronunciation awareness, and comprehension using prepared source material.

An agent administers the library through repository tools and a reusable skill. The user specifies which PDF pages to prepare; the agent extracts those pages, writes and reviews learning content, validates it, and publishes the additions. Previously prepared pages and corrections remain intact. The application discovers the new content, and the user can study it later without the agent or internet.

### Confirmed learning profile and working defaults

| Area                      | Decision                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Learner                   | Complete beginner, Chinese level zero; prioritize recognizing characters, basic meanings, and pronunciation                                                                        |
| Explanations/translations | English                                                                                                                                                                            |
| Interface                 | English as the implementation default; the user explicitly selected English for learning explanations, without requesting a separate interface language                            |
| Pronunciation             | Mandarin pinyin with tone marks, separate phonetic transcription, and browser speech when available offline                                                                        |
| Secondary transcription   | IPA is the proposed implementation default for the separately requested phonetic transcription; label its system and explain it briefly rather than assuming the learner knows IPA |
| Explanation depth         | Short meaning first, expandable character/word breakdown and relevant grammar; few examples                                                                                        |
| Additional examples       | Allowed, but original document content takes priority; default to no supplemental example unless useful, at most one per item unless requested                                     |
| Preparation scope         | User-selected physical PDF pages, added incrementally; no automatic whole-document preparation                                                                                     |
| Review                    | Agent review plus validation and automatic local publication of usable results; concise exception report, minimal back-and-forth                                                   |
| Corrections               | Stable, copyable item IDs resolvable by repository tools and the agent                                                                                                             |
| Review browser            | Always prefer the agent browser, such as the Codex browser, for content and interface review; record the review environment and any unavailable capabilities                       |
| Storage                   | One directory for original PDFs; structured generated content per document and page                                                                                                |
| Reference lesson          | Lesson 1 of the selected PDF is the agreed first reference for teaching quality and interface behavior                                                                             |

Defaults above guide implementation without another setup questionnaire. Do not treat the proposed IPA notation or English interface default as a verbatim user selection. Store these defaults in repository configuration that the agent can read; changing configuration must not silently regenerate previously reviewed material.

### Visual design and review update · 2026-11-22

Use the [current visual design and reference roles](design-references/README.md). Reference 2 guides minimal structure and spacing; reference 1 supplies fonts, colors and finishing details. These decisions override conflicting older visual defaults. Always prefer the agent browser, such as the Codex browser, for content and interface review. Record capability limits honestly.

### English/French lesson variants · 2026-11-27

Issue #11 adds a saved explanation-language preference (EN/FR), with English fallback when French is unavailable. The interface stays English. Optional `variantGroup` metadata links parallel v1 packages into one library card. Switching in Reader or Writing retains the physical page and annotation; switching in Practice retains the page scope and reloads the selected language's question bank in setup. Leçon 00 is the pilot using its existing French translation. Stable category IDs remain unchanged; French practice displays “Chinese → French” and “French → Chinese.” This overrides the earlier English-only teaching scope for paired materials.

### Flashcards and saved recall preferences · 2026-11-30

Issue [#8](https://github.com/Sebls/OpenHao/issues/8) authorizes a separate Flashcards mode with persistent repetition preferences. The user's later design decision replaces date/interval-based spaced repetition with recall-based practice priority: show no dates or waiting periods and keep every card available. This supersedes both the earlier no-personal-progress baseline and the initial timed scheduler. Images remain excluded.

- Practise a physical page or all prepared pages in a document. Card membership is prepared library content in page-level `flashcards.json`, with stable IDs and entry/source-annotation references. Meanings/pronunciation remain in `entries.json`; the browser only resolves/presents supplied cards. The preparation policy selects reviewed character/word entries of one to four Hanzi; exclude sentences, grammar, non-Hanzi forms, missing meanings and unprepared pages. Preserve explicitly empty decks. Add missing definitions through staging/new immutable revisions; retain v1 compatibility in the shared content loader.
- A two-sided card flips on click/tap or Enter/Space and can turn back without grading. Honor reduced motion with a static swap. The front shows Hanzi; the back shows meaning in the document's explanation language, reviewed pinyin and separately labeled IPA. Explicit local pronunciation playback remains available.
- After reveal, an information icon on the card opens the full reader's learning details in a modal. Reuse explanations, parts, tone guides, stroke order/history, source context and writing actions. Escape/Close restores focus to the icon without advancing the card. Do not show the removed standalone See original context button.
- Compact document, page-scope and card-count selectors support sessions up to 10, 20 or 50 cards. Preserve session size across deck changes. Keep detailed guidance in a disclosure.
- Recall choices remain Again, Hard, Good and Easy, with descriptions Repeat this session, More practice, Regular practice and Less practice. Explain that these ratings guide which words/characters return in future sessions. Again also appends a retry in the current session.
- Select cards randomly without replacement, weighted toward those needing practice. Current weights are Again 8, Hard 5, unseen 4, Good 2 and Easy 1. Shuffle the selected cards before presenting them. These are selection preferences, not scheduled dates; all cards always remain eligible, including cards just rated Easy.
- Store last recall rating, review count and lapse count separately from prepared content in browser storage under the existing `openhao.flashcards.v1` key, with payload version 2. Read and migrate valid version 1 history without losing counts; infer recall preference from its old interval/ease and discard calendar eligibility. Never mutate published content.
- Page/document scopes share progress for identical semantic cards. Identity includes document, explanation language, unit kind, Hanzi, meaning and reviewed pronunciations. Distinct readings/meanings remain separate, unchanged cards survive revisions, and corrected meanings/readings start fresh.
- Handle unavailable/full browser storage explicitly, ignore malformed records safely, and persist successful writes across reloads. Active sessions reset on reload. Clearing browser data removes recall preferences. No account or synchronization is required.

### Flashcard Hanzi appearance · 2026-12-10

Settings → Flashcards includes a Hanzi font choice: Site default (initial value), System default, and Stroke-order style. Apply the choice to Hanzi on both sides of the card and save it separately from recall ratings in this browser. Stroke-order style reuses the locally bundled character paths used by stroke diagrams; unavailable characters fall back to the site font. While stroke data loads, reserve blank glyph space and reveal the complete form only after every character request settles; never flash the site font during loading. Keep meaning, pinyin, and IPA in the existing interface typography.

### Flashcard overview and session scores · 2026-12-10

The deck setup includes a responsive matrix of small Hanzi cards for the selected document/page scope. Each card opens the existing learning-details modal and has a recall bar below it. Order cards by highest saved rating first, preserving source order for ties and putting unrated cards last with a New label. Honor the selected Hanzi font and its blank loading state. Show a short meaning to distinguish cards with the same written form.

Scores express self-rated recall: Again 0%, Hard 33%, Good 67%, Easy 100%. The deck matrix uses each card’s latest saved rating. Reuse the same matrix after a session ends, showing only graded cards and scores averaged across that session’s attempts (including retries), independently of saved history. Group retries by semantic card ID, show the number of reviews, and omit ungraded cards when ending early. Show an explicit empty state if nothing was graded. Keep session ratings in memory; preserve existing saved-recall storage and weighted practice selection.

## 2. Product and deployment

### Writing practice update · 2026-11-23

Reader stroke-order refinement: the single-character Stroke order section opens by default. Remember an explicit collapse or expansion as a local interface preference across character selections and reloads, independently of practice progress. Below the animation, show a static, horizontally scrollable single row of cumulative stroke diagrams with numbered corner badges and the newest stroke highlighted. Reuse the local stroke paths and require no animation for these diagrams.

Stroke diagram layout refinement: provide two small icon buttons beside “Stroke by stroke” to switch between the scrolling row and a four-column grid. Indicate the active layout and remember the choice locally. Use slightly smaller diagrams (72px maximum; grid cells shrink to fit four columns in the details panel).

Exercise layout refinement: display all character writing boards together in source order, wrapping to rows as necessary. Keep separate progress for every occurrence, including repeated characters; completed boards remain visible. Do not paginate by character or require Next character / Finish writing steps. Use compact boards and close spacing to fit more characters per row, reviewed pinyin below each board, and discreet play/restart icons. Play demonstrates the remaining strokes from the current accepted state and automatically restores that state afterward. Remove See original context from writing exercises; retain Return to reading. This supersedes the earlier writing-specific source-return action.

The user authorized Hanzi Writer stroke-order animation and handwriting exercises. This extends R18/R22 and the earlier multiple-choice-only scope without changing the prepared question contract. In the reader, offer on-demand stroke-order playback **only while inspecting a single character**; do not offer reader animations for words or sentences. Writing exercises are separate and support a character, word, or sentence from a reviewed learning unit, practising each Han character in order (including repeated characters). Preserve the full source form/context while excluding punctuation and Latin text from drawing targets. Use local character data, explicit playback, stroke-order/direction checking, hints, retry feedback, results, source return, and in-memory continuity. Personal progress persistence remains deferred.

- Personal use with private access in a browser.
- The intended product is an agent-administered local study library: install repository dependencies with an npm setup command, launch with `npm start`, and open the computer's localhost browser URL. The local process serves all prepared materials from disk. See the [local library workflow](local-library-workflow.md) for the proposed command and discovery contract.
- The agent adds and updates learning material through repository-local tools and a documented skill. After validation/publication, the running application detects new or revised material without code edits, rebuilds, or a server restart. The browser lists the resulting library; no manual content administration UI is required.
- The installed/prepared reader must work without an internet connection: opening the content, navigating pages, consulting annotations, and completing exercises.
- Internet is permitted during agent-led content preparation. The reader must not require an agent session, LLM endpoint, API key, remote dictionary, remote translation, analytics, CDN, or remotely hosted asset at runtime.
- No application-integrated LLM API calls in this version. The AI agent runs a reusable skill outside the reader when the user adds a PDF or enriches existing material.
- No accounts, cloud synchronization, public sharing, or multi-user backend are required. Use a local server bound to loopback by default. PWA installation and browser-cache-based content delivery are not required.
- PDFs, coordinates, agent-prepared explanations, exercises, and reports persist in the local library across application restarts. This content persistence is required and distinct from optional learner progress.
- Except for the flashcard recall-preference override above, no personal progress persistence is required in this version. Session scores, current page, practice selection, and answers may exist in memory. Preserve them during ordinary in-app navigation; persistence after reload or closing is not required. Offline storage of application/content assets is separate from learner progress.

## 3. First source document

User-selected input:

`/Users/usuario/Downloads/📙1.1 Leçons 1–5 _ textes en grands caractères_New HSK 1.pdf`

Read-only inspection on 2026-11-19 established:

| Property              | Observation                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF title             | New HSK 1                                                                                                                                                 |
| Size                  | 45,710,226 bytes                                                                                                                                          |
| SHA-256               | `f87ec075d921793e9943559d9e5129e6bc2c4ea9b453283c6ca6f97d8ce7d75b`                                                                                        |
| Physical pages        | 5; these are the reader's page numbers                                                                                                                    |
| Page geometry         | Approximately 595.5 × 842.25 PDF points on all five pages; reported rotation 0                                                                            |
| Embedded text         | Text extraction returned Chinese/Latin text from all five pages                                                                                           |
| Structure             | Five lesson headings, with subsections 1.1–1.3 through 5.1–5.3 visible in extracted text                                                                  |
| Layout                | Page 1 was visually inspected: large Chinese dialogue text, illustrations, decorative background, small captions/header/footer, and printed audio symbols |
| Extraction limitation | Poppler's word boxes sometimes contain a complete Chinese dialogue line; these are not linguistic word boundaries or character boxes                      |
| Review limitation     | Embedded-text extraction is not proof that all visible text was recovered; illustration text and decorative lettering need visual/OCR review              |

The printed references such as “New HSK 1, pp 1–4” refer to the learning material, not extra pages in this five-page file. Printed audio symbols do not establish that recordings are present or available. No source PDF or generated dataset was added to the repository during this documentation update.

## 4. Source fidelity and reader

R1. Preserve the original PDF bytes as the authoritative source. Never replace its wording, punctuation, spacing, illustrations, or page layout with an AI reconstruction.

R2. Display faithful original pages with an aligned interactive overlay. A PDF renderer or verified page images are both candidates; select the implementation after a fidelity/size prototype. Extracted text is a linked data representation, not a replacement for the visible pages.

R3. Support click/tap and keyboard access to characters, words, expressions, and sentences. Hover provides a compact preview on suitable devices. Explicit selection opens persistent details until dismissed or replaced.

R4. Multiple linguistic units can share or overlap source regions. Default to the word at the selected position where available, then offer character/phrase/sentence exploration within the same detail view. Do not stack competing popovers. Document any adjustment made after prototype testing.

R5. Keep the active source location and current in-memory practice work when switching views. Preserve alignment under responsive resizing and zoom. Narrow screens may require page zoom/panning; never reflow or crop away the authoritative page to imitate a mobile text layout.

R6. Provide an accessible text companion linked to the page and equivalent annotation controls. It supplements the original layout, supports copy/assistive reading, and must identify any unresolved transcription uncertainty. Original-page fidelity alone does not provide accessibility.

## 5. Extraction and content preparation

R7. Prepare a reusable, agent-executable ingestion skill for subsequent PDFs and page additions. For each requested physical page, extract all discoverable text, retain exact source anchors and coordinates, produce a simple UTF-8 plain-text export, and produce structured coordinate data. The skill must use deterministic local extraction/validation tools and permit agent-authored enrichment; it must not depend on reader-side LLM calls. Full-document preparation is an explicit option, not the default.

R8. Prefer embedded text when reliable. Inspect every newly prepared page for missing or defective text, including text inside images. Use local OCR when needed and available; record OCR/transcription provenance and uncertainty. Reuse valid review evidence for unchanged prepared pages. Never claim complete extraction from the embedded text layer alone.

R9. Character-level geometry is required to support character and word overlays. Do not fabricate it by dividing a line's width evenly. Preserve original geometry, reading order, Unicode text, and explicit mappings to the plain-text export as defined in the content contract.

R10. Keep extraction, semantic segmentation, linguistic enrichment, exercises, validation reports, and original assets separate. An agent may add translations, contextual pronunciation, meanings, character breakdowns, grammar, and examples without rewriting the source or moving its anchors.

R11. New PDFs must enter through the same package format and workflow. Runtime components must not contain document-specific text matching or coordinates.

## 6. Annotation and content quality

R12. An AI agent authors annotations through the skill. Agent generation is a separate preparation step; it is not evidence of linguistic correctness. The workflow must validate structure and references, require an agent review pass, and expose unresolved linguistic or extraction issues for review.

R13. Meanings and pronunciation are contextual. Distinguish repeated occurrences and polyphonic characters. Character meanings do not automatically equal a word's meaning. Missing optional grammar/examples should be omitted rather than invented.

R14. Define coverage for the requested pages: extract all discoverable text there, distinguishing learning passages from headers, footers, labels, and decorations. Target annotations for learning characters, vocabulary, expressions, and sentences on those pages. Each learning unit needs usable meaning/pronunciation or a recorded exception. Track unprepared pages explicitly; they do not block publishing prepared pages. Completing all five lessons is not required for the first usable release.

R15. Use English explanations/translations for a complete beginner learning Mandarin. Preserve the source script exactly. Give contextual word meanings and natural sentence translations, short constituent breakdowns, and only relevant grammar in plain English. Explain necessary terminology. Prioritize the original dialogue; label any generated supplemental example and keep it sparse. Do not invent character etymologies or present a rough English sound analogy as an accurate transcription.

## 7. Pronunciation

R16. Recorded audio is not available. Browser-generated speech is acceptable. Use explicit playback, replay, visible playback/error states, and one active utterance at a time; selection alone must not speak.

R16a. Provide Mandarin pinyin with tone marks as the primary written aid. Model phonetic transcription separately, with an explicitly named system; use reviewed IPA as the implementation default for that secondary aid. Keep pronunciation guidance concise and expandable. Do not duplicate pinyin into an unlabeled “phonetic” field, fabricate missing transcriptions, or make IPA knowledge necessary to study. Contextual tone/pronunciation notes must remain distinct from source text.

R17. Offline speech requires a suitable local voice on the target device/browser. Check local voice availability and test with networking disabled. Never silently choose a remote voice. If none works, explain that offline pronunciation is unavailable and retain readable phonetic information. If spoken audio on that device is mandatory, resolve local voice installation or another local audio option before acceptance.

Voice selection update · 2026-12-02: The user authorized a simple voice-selection component. Provide a local Mandarin voice selector, explicit preview, refresh after voice installation, and natural/slower speed choices. Save these interface preferences separately from learning content; retain session operation with a notice if storage is unavailable. The selected voice applies across the reader and exercises. Switching voice cancels playback and resets its listening-availability check. Include Taiwan/Singapore Mandarin options alongside mainland Mandarin, identifying each voice's locale; keep remote and Cantonese voices excluded.

The browser API distinguishes local and remote speech voices through `SpeechSynthesisVoice.localService`; this flag does not replace testing actual offline playback. Reference: [MDN localService documentation](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService), checked 2026-11-19.

## 8. Practice

R18. Support single-answer multiple-choice exercises in the first version, including questions prepared by the agent in the specified content format. Include Chinese-to-English meaning, English-to-Chinese recognition, character identification, sentence comprehension, choosing a missing word, grammar comprehension, and listening comprehension when local speech works. These are categories within one multiple-choice engine, not separate grading engines. Question text is data, never executable instructions or application code. No microphone, handwriting input, or automatic assessment of the learner's spoken pronunciation is required.

R19. Also support creating a session from reader selections using eligible prepared questions and/or validated deterministic templates over enriched entries. Document-wide/section-wide practice can draw from the same bank. No live AI generation is needed.

R20. Each question must have exactly one defensible correct option, distinct plausible alternatives, an explanation, and source references. Do not generate filler choices when material is insufficient. Account for synonymous answers and multiple valid contextual meanings during review.

R21. Show feedback, session results, explanations, mistake review and retry, and a return to the original passage. These are in-memory session behaviors, not saved learning history. Audio-dependent questions are unavailable when local speech is unavailable; text questions remain usable.

R22. Additional question formats may be representable in future format versions; implementing open-ended AI grading, speech recognition, or other exercise engines is outside this version.

R23. Opening the app shows a library of all validated published documents and their prepared learning content. The agent performs ingestion/enrichment/publication; the reader does not require a manual import, an active agent, or regenerated explanations to study existing material.

R24. Derive the document catalog from local package manifests on startup and refresh it when published material changes. Exclude incomplete/staged content. Preserve active reading/practice when a new document or revision appears; never combine mismatched package revisions.

R25. Repository instructions must tell a new agent exactly which commands to run, which extracted files to read, which annotation/question files to generate, and how to validate/publish. Stable tools and file formats must make administration independent of earlier chat history.

R26. Page preparation is incremental and idempotent. Physical PDF page numbers are one-based and distinct from printed textbook references. Preparing pages 2–3 after page 1 must not re-extract, re-enrich, renumber, or overwrite page 1. Repeating an already prepared page request skips it and reports the result; an explicit repair/reprepare instruction is required to change it. Coordinate anchors use page-local offsets and page extraction revisions.

R27. Keep original PDFs in one local directory, with generated output organized by document and physical page. Record per-page states for not prepared, extracted, needs review, and ready, with question availability separate. The browser may show the complete unchanged PDF while clearly marking which pages have learning content. Practice includes only reviewed prepared content.

R28. Give source occurrences, explanations, and questions stable IDs. Provide a quiet “Copy reference” action including document ID, physical page, item ID, and content revision; show a selectable text fallback if copying fails. Repository lookup tools must locate the exact record from this reference. Repairs preserve its ID and unrelated reviewed content, and revalidate dependent questions.

R29. Use stored preferences and routine agent judgment to minimize questions. On a request to prepare pages, complete extraction, enrichment, agent review, validation, and local publication of usable pages without asking for separate approvals at each stage. Quarantine uncertain items/questions and report them briefly; do not require the learner to approve every record. Only unresolved choices that prevent correct work need a question. Partial coverage must be honest and uncertain content must not enter exercises.

## 9. Scope reconciliation

| Original baseline                                        | Current decision                                                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Preserve reading/learning progress across reopening      | Flashcard recall preferences persist locally; other session continuity remains in memory                                   |
| Automatic content extraction/annotation listed as future | Agent-led preparation skill is now part of the planned system; automatic in-app ingestion remains out of scope             |
| Rendering strategy undecided                             | Faithful original pages plus overlay required; renderer implementation remains undecided                                   |
| Different audio sources possible                         | Browser speech using local voices is the initial option; recordings unavailable                                            |
| Framework/storage unspecified                            | Still unspecified; offline/private requirements constrain selection                                                        |
| Delivery mechanism previously open                       | npm-based setup/start and local disk library served on localhost; exact framework remains open                             |
| Additional documents described mainly as extensibility   | Multi-document library discovery is initial scope; use the first PDF as initial content                                    |
| Additional exercise formats later                        | Still later; initial agent question bank uses multiple-choice format                                                       |
| Whole-document coverage previously expected              | User-selected pages prepared incrementally; Lesson 1 is the initial reference, not an obligation to prepare all five pages |
| Learning profile previously open                         | English explanations, level zero, Mandarin tone-mark pinyin and secondary phonetic transcription                           |
| Browser review                                           | Prefer the agent browser, such as the Codex browser                                                                        |

## 10. Decisions remaining before relevant implementation

1. Prefer reviewing content and interface changes in the agent browser, such as the Codex browser. Record available local Mandarin voices and review limitations without requiring a separate installed-browser review. Mobile remains responsive design work, not a separate offline installation requirement for initial acceptance.
2. Select the supported Node.js version and dependency setup, including extraction/OCR prerequisites. Local npm launch and agent publication are already selected.
3. Select faithful PDF rendering versus verified page assets based on the prototype's fidelity, clarity, size, accessibility, and offline cost.
4. Confirm actual review/coverage evidence for Lesson 1 and subsequently requested pages. No whole-document completion gate or routine human sign-off is required.

These choices do not require starting application implementation during this documentation task.

### Platform localization update · 2026-11-27

The platform now supports English and French through `/en/` and `/fr/` routes, including under a configured deployment base path. Two simple EN/FR buttons in the header switch the entire site language. The URL determines the interface language and document availability; it supersedes the earlier English-only interface and saved explanation-language preference with English fallback. Each library lists only packages whose `translationLanguage` matches its site language, grouping matching variants without falling back to another language. A document available in both languages appears on both sites. Direct links cannot display a mismatched-language document.

This change covers platform labels, help, accessibility text, state messages, practice category labels, and existing presentation-only document names. It does not translate or republish library documents, questions, explanations, source PDFs, character-history records, or authored metadata. Switching paired variants retains the page/source reference and reloads the appropriate material (practice returns to setup); if no counterpart exists, switching opens the destination language's library. See [localization maintenance](localization.md).

### Study navigation simplification · 2026-12-01

The reader heading has one contextual practice action: start this page, resume unfinished practice (without replacing it), or return to a question/results after source consultation. Practice and Flashcards remain stable header destinations; the session-specific Writing tab is removed. Their first entry uses the current reader page, and subsequent navigation retains each mode's scope and session. Both setup views offer the same labeled page/whole-document selector, explicitly identifying unprepared pages. Scope remains visible during study and in summaries.

Writing returns to the reader selection or flashcard that opened it. Direct writing links fall back to their own source item. Read and Return to reading retain the selected annotation, and reopening the current document from the library retains its in-memory reader location. Practice and writing use one contextual return control in the document heading. Source consultation provides an explicit Back to practice path with the answer/results preserved.

End session shows a summary in both fixed/infinite practice and flashcards, counting only checked answers or rated cards. Ending a flashcard session does not rate its open card or erase saved recall preferences. Flashcards expose one Learning details entry instead of separate supporting-details and information controls.

New-user pitch and stroke guides start collapsed while existing saved expansion preferences remain respected. Character history and constituent exploration start collapsed; pronunciation, meaning and writing remain directly accessible. Identical-looking learning units keep distinct source occurrences, labeled with occurrence numbers. Library preparation counts are labeled Learning content to distinguish availability from learner progress. The clickable-regions toggle has a visible label. PDF navigation and zoom controls retain their existing behavior. All new labels support English and French; no published content or saved-progress format changes are introduced.

### Preview feedback and Markdown copying · 2026-12-01

The flashcard detail trigger uses the compact information icon again, retaining its accessible name and tooltip. Flashcard information previews support consultation only: omit the writing-practice action, including after exploring constituent or related items. Writing remains available from reader details.

Replace the learning-details Copy reference button with a copy icon labeled Copy information as Markdown. Copy the selected item's available textual information, including reviewed pronunciations, pronunciation notes, explanation, tone labels, constituent meanings, grammar, character-history text/form labels/source links, and the original source passage. Include collapsed sections without requiring expansion. Retain the stable source reference as metadata at the end of the Markdown to support precise follow-up corrections. Escape authored Markdown punctuation; preserve Chinese Unicode, pinyin and IPA. Omit absent information and graphical animations/diagrams. Show concise success feedback, or selectable multiline Markdown if clipboard access fails. This applies to the shared reader and information-preview details; English and French labels are supported. Copying is local and does not send anything to an LLM.

Copy-feedback refinement · 2026-12-01: Successful Markdown copying shows a floating toast above the copy icon, without changing layout. It fades and disappears after 2.5 seconds; copying again restarts the display. Respect reduced motion, announce the message as status without moving focus, and keep failed-copy instructions and selectable Markdown available until resolved.

### Shared voice preferences · 2026-12-09

The navigation Settings button owns voice selection, speed, and flashcard autoplay in both UI languages. Save these preferences in browser storage and apply them to every pronunciation player, across documents and study activities. Automatic voice selection prefers local mainland Mandarin (`zh-CN`/`zh-Hans`), then Singapore Mandarin, then other local Mandarin voices; retain an explicit saved voice when available. Missing saved voices fall back without deleting the preference. Deduplicate device voices by URI. New preferences default to 70% speed; offer 50–150% in 10% steps and preserve existing saved choices. Flashcards automatically pronounce the Hanzi when each new card appears, including retries, with a saved manual-play option. Flipping or revisiting the current card does not replay it. Explicit reader playback remains unchanged. This supersedes older guidance against automatic speech for flashcards.

### Settings navigation and header controls · 2026-12-09

Settings opens a wider dialog with a left navigation sidebar and separate Voice and Flashcards sections. On compact screens the section navigation moves above the content. The header uses language and settings icons, with settings last at the far right. Their labels expand inline to the left from the icon on hover or keyboard focus, without a separate label box. Expansion pushes neighboring header icons left; reduced-motion mode removes the transition. The language icon opens a site-styled list of English and French buttons with the current language marked, using the existing locale navigation behavior. Retain accessible labels and touch targets even while visual labels are hidden.

### Reader pronunciation autoplay · 2026-12-09

Settings includes a separate Reader section with saved automatic/manual pronunciation, independent of Flashcards. Reader autoplay defaults to enabled and uses the same local Mandarin voice and speed as every other player. Opening a new selected character, word, or phrase pronounces its speech target (or form); passive hover previews do not speak. Re-rendering or changing preferences does not replay the current selection. Closing and reopening an item can pronounce it again. This supersedes older guidance requiring manual pronunciation for reader selections.

### Stroke order for every selected Hanzi form · 2026-12-09

Offer the expandable stroke-order viewer whenever the selected form contains Hanzi, regardless of whether its linguistic entry is labeled character, word, or sentence. Single-Hanzi word entries must have the same stroke viewer as character entries, without rewriting content kinds or creating duplicate learning records. For multi-Hanzi forms, show a horizontally scrollable strip preserving source order and repeated occurrences. Selecting a character displays its existing stroke animation and progression below the strip while retaining the selected word/phrase and its meaning. Reuse local stroke data, missing-data recovery, saved expansion preference, and writing-practice action.

### Reader controls, replay and Chinese typography · 2026-12-10

Reader page navigation uses compact chevrons and a quiet page selector, following the PDF zoom toolbar. Keep accessible page labels, unavailable-page states, and a visible but understated clickable-regions toggle. Clicking the current selected learning unit again explicitly replays pronunciation, including in manual mode; new selections continue to honor reader autoplay.

Site-language switching also recognizes legacy English/French packages with identical source PDF checksums when neither has an explicit variant group. Preserve page and annotation while loading the translated material. Explicit groups take precedence; ambiguous or missing counterparts return to the destination library.

Settings section navigation uses consistent SVG icons for general preferences, audio, an open book and flashcards. Voice and speed changes apply immediately. Discover device voices on startup, `voiceschanged`, window focus and returning to a visible page; no manual Refresh voices button is required.

Settings → General adds a separately saved Chinese font preference and a live preview for local Kaiti SC, Songti SC and Heiti SC families. All three remain available. Selecting a font changes only its preview; Save configuration applies it site-wide and stores the preference. Keep Site default until the user saves a choice. Preserve Latin typography, the OpenHao logo's 好, PDF source lettering and stroke diagrams. The existing flashcard system/stroke-style overrides remain independent; Site default inherits the general choice. Local font aliases cover Chinese Unicode ranges only and use available system fallbacks, without remote font requests or copying system font files. The saved site font remains unchanged until an explicit save.

Chinese typography refinement · 2026-12-10: General settings also previews and saves Chinese size (80%, 90%, 100%, 110%, 125%, 150% relative to each text role) and weight (Site default, Regular 400, Bold 700). All three preferences share the explicit Save configuration action and synchronize across tabs. Migrate the former plain font-name preference without losing the selected family; missing or invalid size/weight values retain 100% and inherited weight. Apply size and weight to Hanzi text runs, preserving mixed Latin labels, pinyin, IPA, the OpenHao logo, original PDF canvases and stroke paths. System-font bold synthesis is allowed only for an explicitly chosen text weight; default retains the original synthesis policy.
