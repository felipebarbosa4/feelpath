# Alexithymia — Sprint 1 foundation
Status: development only, 2026-12-28. Related issues #1, #2, #3, #5, #9.

## Intended use
An adult emotional-awareness skills training and self-reflection tool, not a diagnostic instrument or a proven treatment. No clinical efficacy claims until app-specific validation. No minors, clinician access, or research data collection in the initial scope. Adults may use the existing wheel locally without an account. Do not enable cloud collection until release gates pass.

## Evidence registry (initial)
- E01: Smartphone-based emotion recognition skills training for alexithymia – A randomized controlled pilot study (2019), https://pubmed.ncbi.nlm.nih.gov/31110950/. 29 participants with elevated alexithymia, psychoeducation plus 14 days of training versus psychoeducation alone. Preliminary improvement in computer-assessed recognition; small sample and blended intervention. Product translation: optional psychoeducation and short recognition/differentiation exercises. Wheel and standalone delivery are original hypotheses, not validated replication.
- E02: Reducing alexithymia and increasing interoceptive awareness: A randomized controlled trial comparing mindfulness with dyadic socio-emotional app-based practice (2023), https://pubmed.ncbi.nlm.nih.gov/37598721/. 285 adults, app-supported practice with weekly coaching, subclinical sample. Product translation: optional non-directive body-awareness prompts. Individual self-guided practice is not equivalent to the coached dyadic protocol.
- E03: A mechanism-based digital intervention for alexithymia: Design, development, and validation of a multi-modal approach (2026), https://pubmed.ncbi.nlm.nih.gov/41948358/. RCT, 47 participants with elevated TAS-20; multimodal intervention included attention, mindfulness, vocabulary and expressive writing. Product translation: explore vocabulary and optional reflection modules. Individual component efficacy and generalizability not established by the abstract.
- Clinical reviewer to verify full methods, licensing, taxonomy, translations and safety before release. Maintain versioned evidence-to-feature mapping and review dates.

## Sprint acceptance
1. Dedicated development Supabase project in Canada Central, if available and authorized; no connection to unrelated projects. Confirm cost and organization before provision.
2. Auth: verified email, password reset, session expiry, logout. No service/secret key in browser or repository. Pin dependencies, lock versions and review CSP/XSS. Anonymous Supabase sign-in disabled.
3. Data: minimum journal fields, optional self-rated identification confidence separate from intensity, optional notes, taxonomy version, UTC timestamps. Keep local mode; no automatic upload of existing local entries. Clear notice and explicit opt-in for sync. User-specific access with explicit grants and RLS, no public journal queries.
4. Progress: separately report engagement, comparable exercise outcomes and self-rated confidence (with sample size and missingness). No recovery percentage or diagnosis. Repeated validated questionnaire only after permission and scoring review.
5. Pre-release gates: synthetic two-account CRUD isolation and unauthenticated tests; session revocation and deletion behavior; account/data deletion and export; review logging/retention/backups, provider terms and applicable privacy and regulatory obligations; clinician review and accessible mobile browser test. No production credentials or real emotional records in GitHub.
6. Later: design a prospective feasibility/controlled validation study with researchers, appropriate ethics and separate informed consent. Do not use customer journal data as research by default.

## Technical sequence
- Current GitHub Pages app remains local-only.
- Proposed Supabase Auth and PostgreSQL, with one dedicated project. Browser uses only publishable key. Use official docs: https://supabase.com/docs/guides/database/postgres/row-level-security and https://supabase.com/docs/guides/api/securing-your-api.
- SQL draft in docs/journal-schema-draft.sql is NOT a migration and must not be run in production. Generate official migration after provisioning development environment; execute tests and advisors before commit/release.
- Separate auth and journal deployment from scientific validation. Issues #1–3 remain open until acceptance criteria verified.
