# Sprint 2 — Local emotional awareness and longitudinal reflection

Related issues #6, #7, #9, #10. Authentication and cloud storage are separate release gates; SMTP remains deferred by product owner.

## Evidence mapping
- Body awareness: https://pubmed.ncbi.nlm.nih.gov/37598721/ randomized trial in 285 adults with weekly coaching. The optional non-directive observation prompt is inspired by the body-awareness component, not equivalent to the intervention. Do not infer emotion from sensations or prescribe breathing exercises. Opt out at any time.
- Interoception: https://pubmed.ncbi.nlm.nih.gov/31380655/ meta-analysis found a small overall association dependent on the measurement method. Subjective sensation reporting is not interoceptive accuracy. Do not score it as clinical improvement.
- Vocabulary training: https://pubmed.ncbi.nlm.nih.gov/31110950/ small pilot RCT of blended training, not evidence of efficacy of our original vocabulary bank. Repeated items are practice, not a held-out assessment.
- Guided reflection separates body sensations, thoughts, situation, and possible needs. Original product design, not a validated protocol. Clinical review pending.

## Tracking
The local history compares recent and prior 30-day windows for check-ins and self-rated confidence with response counts. Missing scores are excluded. Vocabulary practice counts and correct/answered totals shown separately. No composite score, diagnosis, or percentage recovered. Confidence is not accuracy; repeated vocabulary items can reflect familiarity. All reflection fields optional. Existing local records remain readable; no upload or automatic migration. Local storage is not encrypted by the app, and shared-browser risk is disclosed.

## Next
Independent assessment item bank, clinician review and validated instrument licensing, accessible mobile tests, export/deletion and privacy review, then authenticated sync after end-to-end release gates.
