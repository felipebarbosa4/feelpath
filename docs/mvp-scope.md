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
