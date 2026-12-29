# Alexithymia — Protocolo de teste beta / Beta test protocol

Version: 1 · 2026-12-29
Status: proposed usability pilot; no human participant results yet.
App: https://felipebarbosa4.github.io/feelpath/

## Objetivo / Purpose

Avaliar se adultos conseguem usar as duas rodas de forma independente, entender os termos e concluir um registro sem digitar. Este teste não avalia diagnóstico, tratamento, redução de sintomas ou eficácia clínica.

Assess whether adults can independently navigate both wheels, understand terms and complete a check-in without typing. This is not a diagnostic or therapeutic study.

## Plano / Plan

- Começar com 5–8 adultos voluntários, incluindo pessoas que relatam dificuldade de nomear emoções, sem exigir diagnóstico ou informação médica. Meta proposta para teste formativo, não tamanho de amostra estatístico.
- Cobrir iPhone/Safari, Android/Chrome e, se disponível, desktop; testar português e inglês. Incluir pelo menos um dispositivo real de cada plataforma móvel antes de declarar suporte validado.
- Sessão inicial de aproximadamente 15 minutos com exemplos fictícios; depois, uso voluntário por até 7 dias, sem meta obrigatória de registros.
- Participação voluntária; permitir pular qualquer tarefa, parar a qualquer momento e descartar registros fictícios. Não pedir que a pessoa revele emoções pessoais.
- Não gravar tela, voz, nomes, diagnósticos, notas, backups reais ou conteúdo do diário. Se a pessoa quiser enviar comentários, orientar que use apenas exemplos fictícios e detalhes técnicos.
- O app não envia o diário a um servidor. O navegador armazena dados localmente; arquivos de backup não são criptografados. O serviço de hospedagem pode processar dados técnicos de acesso.
- Não recrutar menores no primeiro piloto. Não publicar resultados identificáveis. Revisão profissional independente do conteúdo permanece necessária.

English summary: Recruit 5–8 willing adults as a proposed formative usability group, not a statistically powered sample. Include both languages and real iOS/Android devices. Begin with roughly 15 minutes of fictional tasks; optional use for up to 7 days. No mandatory frequency, medical history, diagnosis, personal journal content, screen/audio recordings or identifying details. Participants may skip or stop. Store test feedback only if voluntarily shared, and do not ask for backups. Use separate test browser/storage where practical.

## Tarefas / Tasks

Use synthetic examples, not the participant's actual feelings. Observe without coaching on first attempt. Do not time the time a participant takes to decide what they feel; time navigation only after the fictional target is known.

| ID | Tarefa (PT) / Task (EN) | Resultado esperado / Expected result |
|---|---|---|
| B01 | Identificar Decepção / Select Disappointment | Raiva → Frustração → Decepção; one saved record, timestamp, 3 optional examples and definition |
| B02 | Registrar pontada nos olhos e aperto na mandíbula / Record sharp pain in eyes and tightness in jaw | Two distinct physical sensations in one check-in; no inferred emotion |
| B03 | Começar pela sensação e adicionar emoção / Body-first then emotion | One combined entry |
| B04 | Não identificar emoção e parar numa camada anterior / Not sure and stop at an intermediate layer | Both allowed, no forced answer or typing |
| B05 | Interromper o registro e reabrir / Interrupt and reopen | Resume or discard; original selections retained; no duplication |
| B06 | Abrir configurações e ver histórico / Find history in settings | Correct date, time and color; no history on wheel screen |
| B07 | Ativar estatísticas / Enable stats | Correct count of moments vs sensations; can disable |
| B08 | Trocar idioma / Switch language | Same stored records and counts, translated interface and examples |
| B09 | Usar modo offline após acesso online / Use offline after initial online load | Reopen, save, see history |
| B10 | Exportar/restaurar uma cópia fictícia / Export and restore synthetic backup | Data retained, duplicates skipped; verify without deleting personal data |
| B11 | Instalar pela tela inicial / Install to home screen | Real-device icon and launch; backup first, check storage separation |
| B12 | Ler e interpretar exemplos / Read example expressions | Recognize examples are optional, not prescriptions; understand meaning of chosen feeling |
| B13 | Voltar e corrigir / Go back and correct | No unwanted saved entry; selected path changes correctly |
| B14 | Testar acessibilidade / Accessibility | Touch targets, visible focus, keyboard alternative, screen reader labels, no clipped text |

## Critérios de decisão / Decision criteria

These are engineering acceptance targets chosen for this pilot, not scientific benchmarks or measured results.

- Critical: no reproducible loss of completed records, duplicate entry, unintended sharing of diary data, or blocking crash on a supported device. A single reproducible critical defect blocks progression.
- Core task success: aim for at least 80% unassisted successful attempts on B01–B08 and B13. Report numerator/denominator and skipped attempts separately; do not treat this small sample as population evidence.
- Aim for a median of 15 seconds or less for navigation-only B01, from known target to saved confirmation; record actual time or "not measured." Do not pressure a participant to identify a real feeling faster.
- Both languages: no untranslated active wheel options or incorrect counting by language.
- Content: independent reviewer examines taxonomy, explanations and communication examples for clarity, emotional safety, boundaries and misleading claims. Any flagged safety issue blocks broader rollout until resolved.
- Accessibility: record barriers separately; automated checks do not establish WCAG compliance or actual screen-reader usability.

## Folha de resultado / Result sheet

Use only a random session code, broad platform/browser, language, task ID, status (pass / assisted / fail / skipped), optional navigation seconds, and a short technical observation with no personal diary content. Do not include exact location, identity, health details, screenshots of real records or contact information.

| Session | Platform/browser | Language | Task | Result | Seconds (optional) | Technical observation |
|---|---|---|---|---|---|---|
| Example A | iOS/Safari | PT | B01 | Not run | — | Synthetic example only |

Questions after the session (optional, no personal disclosure):
- Foi fácil encontrar uma palavra? / Was it easy to find a word?
- O que ficou confuso ou difícil de ler? / What was confusing or hard to read?
- Os exemplos de comunicação eram compreensíveis e opcionais? / Were the expression examples understandable and optional?
- Algum toque ou passo não funcionou como esperado? / Did any tap or step behave unexpectedly?

## Triage

P0: privacy exposure, irreversible data loss, unsafe content; P1: critical flow blocked, duplicate/incorrect records, language or offline failure; P2: readability, terminology, navigation friction; P3: minor visual inconsistency. Record reproduction using fictional data and version. Retest fixed issue and core regression suite. Keep all beta findings private unless specifically approved for publication.

## Current gates

- Automated browser tests: prior individual feature checks passed; see MVP scope.
- Real iPhone and Android: not run.
- Independent psychological review: not run.
- Human pilot: not started.
- Store release/cloud accounts: deferred. Do not advertise clinical benefits or claim real-device compatibility until checked.
