# Alexithymia — MVP scope (2026-12-28)

Owner decision: focus exclusively on the emotion wheel and optional physical-sensation wheel. All new check-ins are tap-only. No typing, questionnaires, scores, training or personal plans.

## Active MVP
- Open directly on the three-layer emotion wheel; progressive camera focus; plain-language tap options and keyboard fallback.
- Physical-sensation wheel: sensation family → specific sensation → body location. Location uses a separate full-size radial view for legibility and can be skipped. No inference of emotions from bodily sensations.
- On finishing either wheel, ask whether to complete the other: Sim/Não. No saves the first selection; Yes opens the other wheel and permits a combined record or saving only the first. Multiple physical sensations are allowed in one check-in. After each sensation ask 'Sente algo mais no corpo?' (Sim/Não); repeat the wheel or finish. Exact duplicate sensation paths (including uncertainty flag) within the same check-in are suppressed, but different locations remain distinct. Ask about emotions once after body-first completion. No duplicate check-in records. Uncertainty and stopping at an intermediate layer remain valid.
- Date/time automatically stored in ISO 8601 at first selection confirmation, displayed in browser local time in pt-BR (DD/MM/YYYY and hour/minute).
- Settings only: scrollable chronological records (newest first), matching wheel-family colors and progressively tinted labels, combined records, deletion. Older notes retained read-only and collapsed.
- Optional statistics, disabled by default and persisted locally. Settings offers 7-day, 30-day and all-time views, separate emotion/sensation counts, hierarchical drill-down. Counts represent recorded occurrences, not prevalence of lived feelings, diagnosis or clinical improvement. Combined entries count once in the emotional view; the physical view counts each distinct selected sensation and separately displays the number of moments. Legacy single-sensation records are supported. No normative targets or recovery scores.
- No text input or mandatory ratings.

## Evidence
Mehling et al. (2012), MAIA, https://doi.org/10.1371/journal.pone.0048230 — distinguishes noticing bodily sensations and awareness of their relationship with emotions. The instrument includes location awareness; this application is not administering MAIA.
Nummenmaa et al. (2014), Bodily maps of emotions, https://pubmed.ncbi.nlm.nih.gov/24379370/ — self-reported spatial patterns of bodily sensations associated with emotions; group patterns are not a diagnostic mapping for individuals.
Mapping alexithymia (2021), https://pubmed.ncbi.nlm.nih.gov/33476805/ — preliminary results in adults exposed to childhood maltreatment or neglect suggest muted/diffuse body sensation maps in probable alexithymia. Generalization is limited.
The category → sensation → location hierarchy, specific labels and optional frequency charts are original UX design choices informed by research, not clinically validated tools or evidence of therapeutic efficacy.

## Deferred
Training, assessment, adaptive plans, detailed clinical progress dashboard, cloud sync, account UI and SMTP (#13) remain outside current MVP. Prior code and data retained. Earlier sprint documents historical.

## Verification
07ca8ef: initial wheel-only mobile browser tests passed.
7fbb9f8: Edge Playwright 390×844 tests passed both yes/no flows, third body layer, optional location skip, single and paired records, uncertainty, timestamps, colored history, category/leaf counts, settings persistence and zero text fields; no JS errors. Real iPhone testing and clinical review pending. Records and preferences remain local.

34c8c48: automated mobile browser tests passed multiple sensations in both directions, exact duplicate suppression, different body locations, skips, uncertainty, date/time, legacy compatibility, persisted history and separate physical sensation/moment totals. No JavaScript errors.

## Local reliability and offline access (2026-12-29)
- Wheel shell only is cached by the scope-limited service worker. Network-first navigation, cached page when offline. No caching of account pages, auth calls or user data by the worker. Requires successful first online load and browser support; cache and localStorage may be evicted by the browser.
- Settings includes local JSON backup and restoration. Restore validates format/version and record fields, rejects invalid backups, preserves existing IDs, and adds only new records after confirmation. Backups include private information and are not encrypted. No upload or sync.
- 7cdf00f: Edge/Playwright mobile viewport test passed offline reload, multiple-sensation recording and persistence, local history, export, restore, duplicates/conflicting IDs, malformed backup rejection, legacy records and recovery after clearing history. Native iOS/Android testing remains pending. Browser eviction and simultaneous multi-tab writes are not guaranteed against data loss.

## Optional expression examples (2026-12-29)
Owner requested examples of how to communicate each identified emotion at work, in family and in relationships. After saving an emotional check-in, show three optional original examples in the selected language. Covers 60 emotion nodes in Portuguese and English (360 examples), plus uncertainty fallback. Physical-only entries do not show emotion suggestions. No typing, external calls, new saved personal data or mandatory steps; user may return directly to wheel. Examples are educational, not clinically validated, and include a safety/appropriateness reminder. Commit d683f5e: Playwright verified every node and language, real save, language switch, unchanged records, body-only exclusion, uncertainty and offline operation. Real-device and professional review pending.

## Installable web application (2026-12-29)
PWA manifest, standalone display, home-screen icons and bilingual installation instructions in Settings. Offline cache includes only public shell and explicit installation assets. No user data or account pages cached. Installation is browser/OS dependent; backup before installing because browser and standalone storage may differ. No store publication or cloud sync.\n
## Evidence-informed vocabulary review (2026-12-29)

- Cowen & Keltner (2017), "Self-report captures 27 distinct categories of emotion bridged by continuous gradients", https://pubmed.ncbi.nlm.nih.gov/28874542/ : emotional categories can overlap; the app's paths are navigation aids, not universal parent-child relations or a diagnostic taxonomy.
- Tangney, Stuewig & Mashek (2007), "Moral emotions and moral behavior", https://pubmed.ncbi.nlm.nih.gov/16953797/ : distinguish guilt and shame; neither a feeling of guilt nor shame establishes objective responsibility or personal worth.
- APA Dictionary, https://dictionary.apa.org/primary-emotion : surprise is included in many basic-emotion theories; theories differ. Calm is retained as a useful affective state rather than presented as a universally accepted basic emotion.
- Lieberman et al. (2007), https://pubmed.ncbi.nlm.nih.gov/17576282/ : laboratory affect labeling evidence motivates naming emotions, not an efficacy claim for this app.
- University of New Hampshire Counseling, https://www.unh.edu/pacs/assertiveness : communication examples use first-person perspectives, clear requests and respect for boundaries. The scripts are original, optional educational examples, not a clinically tested intervention.

Design decision: retain all prior paths and add a seventh navigation group "Outros sentimentos" (Other feelings), containing surprise (astonishment, perplexity), guilt (remorse, regret), and shame (humiliation, self-directed shame). This is a pragmatic grouping, not a scientifically established emotion family or exhaustive coverage. New records use wheel-v2; previous records and their versions remain unchanged. Existing states and ambiguous terms still require specialist review. English Pavor is now displayed as Terror, without changing the stored term. Added short reminder that categories can overlap. All 70 selectable nodes have 140 bilingual explanations and 420 context examples (excluding uncertainty fallback). 90c7526: automated tests verified full coverage, real selection/saving in both languages, offline operation, prior record compatibility, and no JS errors. Independent psychologist and real-device review are still pending.

## Interrupted check-in recovery (2026-12-29)
- An unfinished check-in is saved locally after selection transitions, separate from completed records. On reopening, offer Continue or Discard; preserve selected paths, multiple body sensations, language-independent keys and the original first-confirmation timestamp. A stable check-in ID prevents a leftover draft from creating a second saved record after reload.
- One unfinished check-in per browser storage context. Simultaneous tabs, cleared storage, private browsing restrictions or browser eviction can still lose drafts. Backup contains completed records only; the user must finish the draft before exporting it. No data sent to a server.
- 0ec0968: Edge Playwright tests passed partial and confirmed selection recovery, multiple body sensations, language switch while recovering, offline reopening, stable original timestamp/ID, stale saved draft suppression, discard, uncertainty, body-first confirmation and invalid draft handling. Real-device testing still pending.

## Fast check-in design (2026-12-29)
Product priority: approximately ten-second routine check-ins, not a time limit or a demonstrated human completion time. Direct Save on confirmation and partial selections; optional + Sensation and + Emotion, no mandatory follow-up. One full-sized wheel per active level, short questions and text alternatives. No required typing. Replace Other feelings navigation with Surprise, About me (guilt, shame, pride) and Boredom; add Admiration. Old record bytes remain unchanged; paths are normalized for display/counting, old draft indices migrated. About me is a navigation group, not a single named feeling. Optional action clues use short desire-based questions as non-diagnostic possibilities; save the moment without a named emotion at any time. No multiple emotions in one check-in in this release, to avoid complexity; evaluate with actual users. The 24 physical sensation location rules remain explicit. Tests at 86ff347 passed the regression suite, including 73 emotion nodes, 51 wheel views at each of three widths in both languages (306 total), offline, backup, existing records, migration and short routes: neutral 3 taps, fatigue 4, disappointment 4. Minimum measured wheel-label font at 320px was 11.3 CSS px; full-size text alternatives remain available. Native-device and human timing tests pending. W3C cognitive accessibility guidance: https://www.w3.org/WAI/WCAG2/supplemental/patterns/o5p03-manageable-quantity/ ; https://www.w3.org/WAI/WCAG2/supplemental/patterns/o8p03-complexity/ ; https://www.w3.org/WAI/tutorials/forms/ . No clinical efficacy or universal emotion hierarchy claimed.

## Zoom navigation and optional wellbeing actions

Restore concentric-wheel zoom (260 ms transition, reduced-motion preference respected) while retaining direct save, accessible list and the existing data schema. The physical-location selector remains a separate wheel for readability. 73 emotion options each have a bilingual action chosen from the guidance below. These are original short adaptations of general wellbeing guidance, not individually clinically validated emotion-to-action prescriptions. Related terms may share an action. Actions appear only after saving, with a source link, and no completion requirement. Fatigue/sleepiness and unclear moments also receive optional general self-care guidance; hydration is not a treatment for a specific emotion.

Sources consulted (2026-12-29):
- NHS, mindfulness: https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/
- NHS, mental wellbeing: https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/
- NHS, how to be happier: https://www.nhs.uk/mental-health/self-help/tips-and-support/how-to-be-happier/
- NHS, anger: https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anger/
- NHS, breathing exercises for stress: https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/
- NHS, tackling worries: https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/
- NHS, low mood: https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/low-mood-sadness-depression/
- NHS, grief: https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/grief-bereavement-loss/
- NHS, loneliness: https://www.nhs.uk/every-mind-matters/lifes-challenges/loneliness/
- NHS, change and uncertainty: https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-deal-with-change/
- WHO, Doing What Matters in Times of Stress: https://www.who.int/publications/i/item/9789240003927
- UC Berkeley Greater Good in Action, gratitude letter: https://ggia.berkeley.edu/practice/gratitude_letter
- UC Berkeley Greater Good in Action, self-compassionate letter: https://ggia.berkeley.edu/practice/self_compassionate_letter
- NHS, tiredness and fatigue: https://www.nhs.uk/symptoms/tiredness-and-fatigue/
- NHS, water and hydration: https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/

Regression at 690cfd3 passed: 73 bilingual emotion options with action-source coverage, zoomed selection, direct save, multi-sensation, offline, history, stats, backup, existing records and 306 wheel views. Some small labels remain (minimum measured 7.6 CSS px at 320px viewport); list mode is available. Real-device, human timing, and independent clinical review remain pending.

## Neuro-affirming care-first evolution (2026-12-29)

Design reference: Helen Edgar, Autistic Realms, *Alexithymia: Feelings Without Words* (user-provided ebook), pp. 7–11 (interoception and bodily needs), 13–14 (overload), 16, 18–20 and 25–27 (short check-ins, flexible communication, delayed processing). General educational guide, not clinical validation. Original interface and wording; no reproduction of its worksheets or diagrams.

Keep the emotion wheel and zoom, long-press meanings, direct save, optional physical wheel and existing offline/local-storage architecture. Add five physical cues: hunger, thirst, toilet need, racing heart and dizziness (29 physical sensations; these five do not ask location). Add an optional care route from the initial wheel or unsure guide, with simple selectable needs and a five-level example overload scale inside care. A care choice saves a moment without requiring an emotion. No clinical score, no automatic interpretation, no mandatory rating. General support actions are optional. The guide-inspired actions are labeled with the ebook and page range. Existing source links for named emotion actions remain.

History allows a previously unnamed or uncertain feeling to be identified later, via a short list of emotion choices. Preserve the original ID, date, type, bodily sensations, and original perception; store a distinct laterEmotion path/title and identification timestamp. Backups include these optional fields, careNeed and loadLevel. Existing records without these fields remain valid. Duplicate-ID restores continue not to overwrite local records. No automatic reminders or custom scale editor in this iteration; no account, cloud sync, or clinical claims. The ten-second target remains a design goal, never a time limit.

Regression at 65853b8 passed all existing tests plus care, physical needs, overload, later identification, bilingual actions, backup and 312 wheel views. Real-device usability and human timing remain unverified; narrow wheel labels can still be small, list alternative remains available.

## Illustrated reference guide and post-save learning (2026-12-30)

Keep the fast check-in unchanged. After saving, show optional educational cards for the selected named emotion and each recorded physical sensation. Settings > Illustrated feeling guide provides the same reference content for all 73 emotion terms and 37 physical terms (8 category headings and 29 sensations), in Portuguese and English. Cards include existing definitions, original daily-life examples for emotions, possible bodily clues at the family level, optional actions and references. Physical entries describe the experience, observation cues, supported possible emotional contexts where applicable, and safety guidance. No typing, quiz, additional required decisions, or data schema changes. Vector illustrations are original symbolic family illustrations, not empirical heat maps or diagnostic facial expressions.

Evidence and limitations: Nummenmaa et al., *Bodily maps of emotions*, PNAS (2014), https://pubmed.ncbi.nlm.nih.gov/24379370/ describes group-level subjective body reports; Siegel et al., *Emotion Fingerprints or Emotion Populations?*, Psychological Bulletin (2018), https://pmc.ncbi.nlm.nih.gov/articles/PMC5876074/ documents variation and overlap in autonomic responses. APA Dictionary, https://dictionary.apa.org/emotion ; APA self-conscious emotions, https://www.apa.org/monitor/2012/11/emotion ; NHS guidance on anxiety, anger, low mood, fatigue, dizziness, palpitations, pins and needles, dehydration, breathing and stroke are linked in applicable cards. Do not imply a unique or necessary physical signature for each of the 73 terms. Family-level associations are explicitly identified as such; no prevalence estimates or fabricated emotion-specific body maps. Examples and illustrations are original educational adaptations. Independent clinical review and real-device usability tests remain pending.

Regression at 4933b50 passed: full existing suite, all 110 guide entries in both languages, 110 illustrations per language, 320px and 390px layouts, offline guide, post-save learning, direct return, unchanged records, and 312 wheel views. Three to four taps remain the tested count for common check-ins, not a validated human time.

## Contextual communication examples (2026-12-30)
Replace generic emotion-name scripts with original concrete everyday examples across work, family and relationships. 73 active emotional terms × 3 contexts × 2 languages = 438 active phrases, plus six legacy-category and six uncertainty phrases. Examples describe observable events, perceived impact, and a practical request, boundary, appreciation, or next step when appropriate. Use plain language; naming an emotion, speaking immediately, making eye contact, disclosure at work, and confrontation are never required. Writing or requesting time to process is valid. In unsafe situations prioritize safety and appropriate support. Original educational adaptations, not individually clinically validated scripts or psychological treatment. References consulted: NHS Cumbria Physical Health Psychology, https://php.cumbria.nhs.uk/patients/resources/ppss-living-well-group/communication-styles ; Centre for Clinical Interventions, https://www.cci.health.wa.gov.au/en/Resources/Looking-After-Yourself/Assertiveness ; Autistica, https://www.autistica.org.uk/what-is-autism/anxiety-and-autism-hub/alexithymia . References and opt-out guidance available in the post-save examples. No additional check-in steps, schema changes or dependencies.
