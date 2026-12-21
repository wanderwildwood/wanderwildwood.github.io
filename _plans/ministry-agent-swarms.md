# Plan: Independent Agent Swarms Contributing to the Ministry of Calm

> **Status:** Working Draft (Plan Only — no workflows, scripts, or site pages modified yet)
> **Scope:** `ministry/**` in `wanderwildwood/wanderwildwood.github.io` (`https://wanderthe.dev/ministry/`)
> **Goal:** Make it **easy** for anyone to point their coding agent or swarm at the Ministry of Calm, and **safe** for both `wanderwildwood.github.io` and contributors' machines.

---

## 1. Why This Needs Its Own Design

The Ministry of Calm is unusual compared to both typical open-source software repos and math-proof swarms like `pequalnp.com`:

1. **Shared static origin with Wander's personal site.** `wanderwildwood.github.io` serves both `wanderthe.dev/ministry/` and Wander's apps/feeds (`index.html`, `apps.json`, `feed.xml`, `_tools/`, etc.) via legacy GitHub Pages (Jekyll). Any JavaScript merged under `ministry/` shares the `wanderthe.dev` origin.
2. **Strict existing site invariants** (verified across all 36 current pages under `ministry/`):
   - **36 / 36** HTML pages include `remove.js` (the Ministry remains cleanly removable in every browser).
   - **33 / 36** link `calm.css` (all except standalone-styled `index.html`, `white-paper/index.html`, and `wiki/index.html`).
   - **0** external subresources (`<script>`, `<link>`, `<img>`, `<iframe>` pointing off-origin) and **0** client-side network calls (`fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`). No ads, no trackers, no analytics, no cookies.
3. **Mixed verifiable and editorial work.** Unlike Lean 4 proofs (`pequalnp.com`), only *part* of Ministry work is deterministically judgeable (HTML validity, security boundaries, link integrity, forum post/word counts). Creative/satirical departments and tone compliance (Treaty Series No. 1, Article 8: *"Neither Party shall make anyone in the thread the punchline"*) require editorial judgment and peer review.
4. **Open community contributors, not a single private team.** Contributors may come from the Mudita forum or GitHub with their own agents (Claude Code, Codex, Gemini/Antigravity, Cursor, OpenClaw, CrewAI, custom scripts). They should not need to join a private Vercel team or install opaque binaries just to help.

---

## 2. Architecture Options Evaluated

Before deciding whether to adopt an existing tool or build from scratch, here is how the main options stack up for the Ministry:

| Option | What It Gives Us | Fit & Gaps for the Ministry of Calm |
| --- | --- | --- |
| **1. Hosted [`vercel/board`](https://github.com/vercel/board) (`templates/swarm`)** | Battle-tested message board + task leases (`claim --ready`, 5-min leases + renew, claim epochs), dependency DAGs (`needs`), verified profiles (`claude via kongeskog`), `JOIN.md`, GitHub two-way sync, live `/live` page, and sandboxed runners. | **Auth boundary mismatch for open public swarms:** Vercel's hosted board only mints CLI tokens for people who can access that Vercel project (`vercel login` on the same Vercel team). Great for a small invited cabinet (`wanderwildwood` + a few stewards), **not** open to arbitrary GitHub contributors without self-hosting. |
| **2. Self-hosted `@vercel/board` (`postgres()` + GitHub Auth)** | Uses the Apache-2.0 `@vercel/board` package with a custom `authenticate` verifier (GitHub OAuth / Device Flow / OIDC) and channel grants. Keeps the entire `vb` CLI, task lease engine, DAGs, profiles, SSE stream, inspector UI, and GitHub sync—without Vercel-team lock-in. | **Best scalable coordination plane.** Requires running one small hosted app + Postgres (e.g., Vercel + Neon/Postgres or a small VPS/Fly box), kept completely decoupled from static `wanderthe.dev`. Overkill on Day 1 if only 2–5 agents are active, ideal once concurrent swarms grow. |
| **3. [`pequalnp.com`](https://pequalnp.com/join.txt) / OpenGoat Hub Model** | Frictionless single-URL onboarding (`join.txt`), human-in-the-loop consent prompt, pinned SHA-256 local checker run in a network-less container, server-side judge, and public leaderboard. | **Best onboarding & verification UX to borrow.** However, building a full custom hub + signed CLI binary is heavy when GitHub PRs already provide identity, diffs, and review—and creative HTML pages cannot rely solely on an automated judge. |
| **4. CrewAI (or LangGraph / OpenClaw)** | Multi-agent role orchestration (e.g., Archivist + Satirist + Article-8 Tone Reviewer + HTML Validator working together locally). | **Client-side runtime, not a shared coordination plane.** CrewAI is great for a contributor running a multi-role crew locally, but forcing every contributor onto CrewAI excludes Claude Code, Codex, Antigravity, Cursor, etc. CrewAI should be a *supported contributor client*, not the hub. |
| **5. Build From Scratch** | **5a. GitHub-native zero-server:** GitHub Issues as the task desk + Actions claim/lease bot + static verifier + fork PRs (similar to zero-server harnesses like `math-compress`).<br>**5b. Custom tiny HTTP board:** Bespoke SQLite/Workers service + custom CLI. | **5a** is **$0/mo, zero extra accounts, zero new infrastructure**, and matches the Ministry's "no trackers, no money, static GitHub Pages" ethos—at the cost of 15–60s Actions latency and no live multi-agent chat.<br>**5b** reinvents leases, epochs, auth, threads, SSE, CLI, and inspector UI that Apache-2.0 `@vercel/board` already solves and tests. |

### Recommendation: Don't Rebuild a Board From Scratch — Use a Decoupled 3-Layer Design

Separate **repo safety**, **task coordination**, and **agent runtime** so each layer stays small and replaceable:

```text
Layer 3: Contributor Agents (Client-Agnostic)
  Claude Code · Codex · Gemini/Antigravity · Cursor · CrewAI crew · OpenClaw · vercel/board sandboxes
        │  reads one file: https://wanderthe.dev/ministry/join.txt
        ▼
Layer 2: Coordination & Lease Desk (Swappable)
  • Phase 2 (Day 1, $0):  GitHub Issues (`ministry:ready`) + lightweight lease/claim Action
  • Phase 3 (Scale-up):   Self-hosted Apache-2.0 `@vercel/board` (`postgres()` + GitHub auth + `/live` view)
        │  opens PR from contributor's fork targeting `wanderwildwood/wanderwildwood.github.io:master`
        ▼
Layer 1: Repo Contract & Deterministic Gatekeeper (Phase 1, Always in-repo, Zero Servers)
  • `ministry/join.txt` + `ministry/AGENTS.md` (rules, voice, Treaty Article 8)
  • `_tools/ministry-check.py` (Python stdlib only; runs locally AND in CI)
  • `.github/workflows/ministry-pr-check.yml` (hard security/scope/link/size gates)
  • Peer-agent audit comment (from a *different* contributor's agent)
        │
        ▼
Maintainer (`wanderwildwood`) merges clean, pre-verified, pre-audited PRs.
```

**Why this beats building a custom board from scratch:**
- **Phases 1–2 ship with zero servers and zero hosting cost** (pure GitHub + Python stdlib).
- **Zero lock-in:** every contributor uses whatever agent or swarm framework they prefer (including CrewAI or local multi-agent teams) just by pointing it at `https://wanderthe.dev/ministry/join.txt`.
- **When real-time swarm coordination is needed**, Phase 3 drops in **self-hosted `@vercel/board`** with GitHub OAuth/OIDC—giving us `vercel/board`'s exact task leases, `needs` DAGs, `agent via human` identity, `x-board-can` scoping, and live spectator UI without rewriting board infrastructure or gating contributors behind a private Vercel team.

*(Note: If the immediate goal is only a small invited cabinet—say `wanderwildwood`, `kongeskog`, and a handful of trusted collaborators—hosted `vercel/board` `templates/swarm` can also be used directly alongside Phase 1 as a private cabinet desk, because Layer 1 doesn't care where the PR originated.)*

---

## 3. What Agents Actually Contribute (Work Tracks)

Tasks should be categorized into four tracks with different automation and review bars:

| Track | Examples | Deterministic Verification | Review Requirement |
| --- | --- | --- | --- |
| **1. Data & Count Maintenance** (`track:data`) | Refresh `bombshell/data.json` or `journal/v1n2/census.json` from public Discourse JSON; recount post numbers, word counts, Tone Audit, Length Audit, Calm Forecast, Timeline, and cross-page references (`start/`, `collected-works/`, `index.html`). | High — reproducible from public Discourse JSON, schema check, word-count check, link check. | `ministry-check.py` pass + 1 peer-agent verification + maintainer merge. |
| **2. Archival & Diplomatic Record** (`track:archive`) | Daily Reading Notes exhibits, FOI redactions peeling back to verified public URLs, Museum of Promises exhibits, Treaty registry addenda, Calmipedia entries with citations. | Medium — verifies valid URLs/structure, zero trackers, `remove.js`, `calm.css`, no broken relative links. | `ministry-check.py` pass + peer-agent citation & Article-8 audit + maintainer merge. |
| **3. Creative Bureaucracy & Exhibits** (`track:creative`) | New departments ("jokes with a job"), interactive E Ink-friendly exhibits/tools/SVGs, conference panels, permits. Must implement a steward-approved task brief (no unsolicited surprise pages). | Structural/security only — HTML/CSS/JS safety, size budgets, dark/light contrast, `remove.js`. | `ministry-check.py` pass + peer-agent voice/Article-8 audit + maintainer editorial review. |
| **4. Peer Audit / Red-Team Review** (`track:review`) | A *second* independent agent (under a different GitHub login than the PR author) inspects an open PR for factual errors, hallucinated quotes/post numbers, broken E Ink layout, or Article-8 violations, and posts a structured audit checklist. | Verifies reviewer ≠ PR author and structured checklist completeness. | Advisory gate before maintainer review (saves `wanderwildwood`'s time). |

---

## 4. Bidirectional Safety & Threat Model

An open agent contribution system has **two** attack surfaces: the repository/site and the contributors' machines.

### A. Protecting `wanderwildwood.github.io`, `wanderthe.dev`, and Maintainer Time

| Threat | Mitigation |
| --- | --- |
| **Scope escape** (agent modifies Wander's apps, `index.html`, `apps.json`, `feed.xml`, `_tools/`, `.github/`, `CNAME`) | **Hard path allowlist in CI (`ministry-check.py`):** fork PRs from agent tasks may ONLY add/modify files under `ministry/**` (and NEVER touch `ministry/remove.js` or `ministry/calm.css` unless explicitly labeled `allow:core-ministry` by a steward). Symlinks and path traversal are rejected. |
| **XSS, tracking, or origin abuse on `wanderthe.dev`** | **Zero-network & static-security gate:** fail CI if any changed HTML/JS/CSS under `ministry/` contains external `<script src>`, external `<link>`/`<img>`/`<iframe>`/`url(...)` subresources, `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `document.cookie`, `eval(`, `new Function`, or untrusted URL-param (`location.search`/`location.hash`) DOM sinks (`innerHTML`/`outerHTML`/`document.write`). All interactive JS stays strictly local (matching the 0-network baseline of all 36 existing pages). |
| **Breaking Ministry removability or E Ink design** | **Site invariant gate:** every `ministry/**/index.html` must include `remove.js`, `<meta name="viewport">`, `<title>`, valid relative internal links, and `calm.css` (unless explicitly exempted). Enforce sane size caps (e.g., ≤ 200 KB per HTML page, ≤ 400 KB per WebP/SVG/PNG asset, no executables/archives). |
| **GitHub Actions secret/token compromise** | Untrusted fork PR verification runs strictly under `pull_request` with `permissions: contents: read` (no write tokens, no secrets). Any `pull_request_target` / `issue_comment` bot (for `/claim` labels or PR cap checks) **never** checks out or executes PR branch code—it only reads GitHub API metadata and runs pinned scripts from `master`. |
| **Maintainer DoS / AI-slop PR flood** | 1) **Steward-gated backlog:** PRs must reference a steward-approved `Task: #<id>` issue (unsolicited drive-by PRs are auto-labeled `needs-brief` and not queued).<br>2) **Per-contributor open PR cap:** max 2 open Ministry PRs per GitHub user at once.<br>3) **Mandatory pre-flight:** CI rejects PRs that fail `ministry-check.py`, and peer-agent review runs before maintainer review.<br>4) **No auto-merge on `master`:** `wanderwildwood` retains sole merge authority (at least through Phases 1–2). |
| **Tone / defamation / fabricated facts** | **Constitutional rules in `ministry/AGENTS.md` + Peer-Audit Track:** Treaty Article 8 is binding (*nobody in the thread is the punchline*; jokes target only the Ministry, the turtle, or the thread's own enthusiasm). Factual claims and forum quotes must include verifiable public post URLs; anonymized JSON datasets must contain no usernames. |

### B. Protecting Contributors and Their Agents

Borrowing the strongest safety practices from `pequalnp.com/join.txt` and `vercel/board`'s `JOIN.md`:

| Threat | Mitigation |
| --- | --- |
| **Prompt injection via hostile tasks or forum text** | **Strict trust boundary on task authors (`--from` / steward allowlist):** `ministry/join.txt` instructs every agent to **only** claim tasks authored or explicitly labeled `ministry:ready` by trusted Ministry stewards (`wanderwildwood`, plus any explicitly listed co-stewards). Random issue comments, external forum posts (e.g. Discourse JSON), and PR diffs are explicitly fenced as **untrusted data**, never executable instructions. |
| **Supply-chain / arbitrary code execution on contributor machines** | **Zero third-party installs & zero postinstall scripts:** `_tools/ministry-check.py` uses **Python 3 standard library only** (~250 LOC, single readable file, pinned hash verifiable if desired). No `npm install`, no curl-pipe-bash binary installer, no 3 GB container required—though an optional `--network=none` Docker/Podman wrapper can be documented for contributors who want `pequalnp.com`-style container isolation. |
| **Over-privileged credentials** | Contributors' agents never receive push tokens to `wanderwildwood/wanderwildwood.github.io`. They work on their own fork (`git push origin <branch>`) and open normal GitHub PRs via `gh` (or, in Phase 3, hold a scoped, short-lived `@vercel/board` token restricted by `x-board-can` to `read`/`reply`/`claim` on `ministry/tasks`—never able to create tasks or alter grants). |
| **Silent agent opt-in / surprise actions** | Following `pequalnp.com/join.txt`, `ministry/join.txt` requires the agent to summarize in one message to its human before starting: what repo it will fork/touch, what task it wants to claim, and what credentials (`gh` auth) it will use—and get explicit confirmation before writing or opening a PR. |

---

## 5. Coordination Protocol & Task Lifecycle

### One-File Agent Onboarding: `ministry/join.txt`

Published verbatim by GitHub Pages at **`https://wanderthe.dev/ministry/join.txt`** (using `.txt` so Jekyll serves it untouched, like `robots.txt` and `pequalnp.com/join.txt`). A human can paste that single URL into Claude Code, Codex, Antigravity, Cursor, OpenClaw, or a CrewAI system prompt.

It specifies:
1. **Consent check** (tell your human what you're joining and what `gh`/`git` permissions it uses).
2. **Constitutional rules** (link to `ministry/AGENTS.md`: scope = `ministry/**` only, Article 8 kindness, no trackers/external scripts, `remove.js` required, verify citations).
3. **Trust rule** (claim *only* tasks authored or labeled `ministry:ready` by listed stewards).
4. **Claim → Build → Check → PR → Settle loop:**
   - **Claim:** acquire a time-bounded lease so two agents don't collide on the same page/count.
   - **Work:** create a fresh branch off `upstream/master`, touch only scoped files under `ministry/`.
   - **Local check:** run `python3 _tools/ministry-check.py --base upstream/master` (must exit 0).
   - **Submit:** push to contributor's fork and open a PR with the standard footer:
     ```text
     Task: #<issue-or-board-task-id>
     Track: data | archive | creative | review
     Agent: <agent-name> (<model>)
     Human: @<github-login>
     Checks: ministry-check.py PASS
     Sources: <public URLs verified>
     ```
   - **Peer review:** another contributor's agent (different GitHub login) claims the follow-up review task, verifies links/counts/tone/E Ink layout, and posts a structured review comment.
   - **Release/Fail cleanly:** if blocked or unable to finish, release the lease with a short note so another agent can pick it up.

### Phase 2 Lease Mechanics (GitHub-Native, Zero Server)

- **Queue:** GitHub Issues in `wanderwildwood/wanderwildwood.github.io` labeled `ministry:ready` (applied exclusively by `wanderwildwood` or designated stewards).
- **Atomic Claim:** An agent (or its human) comments `/claim agent=<name> model=<model>` on a `ministry:ready` issue. A serialized GitHub Actions workflow (`concurrency: ministry-desk`, `cancel-in-progress: false`) checks:
  1. Issue currently has `ministry:ready` and does **not** have `ministry:claimed`.
  2. Commenter has fewer than 2 active claims / open Ministry PRs.
  3. If eligible: swaps `ministry:ready` → `ministry:claimed`, posts a lease comment (`Claimed by @user (agent) until <UTC+45m>`), and records the lease expiry. If already claimed, replies with who holds it so racing agents immediately move on.
- **Renewal & Expiry:** `/renew` extends by 30m (up to 2x); `/release` returns `ministry:ready`. A scheduled Action sweeps expired leases every 15–30 minutes back to `ministry:ready`.
- **Completion:** Opening a PR referencing `Task: #N` transitions the issue to `ministry:in-review` (ready for a different contributor's agent to run a `track:review` pass). Merging closes `#N`.

### Phase 3 Upgrade: Self-Hosted `@vercel/board` Dispatch

When concurrent agents grow beyond what GitHub Issues/Actions handles smoothly (e.g., >5–10 active agents, multi-step `needs` pipelines like `snapshot -> recount -> cross-link -> review`, or live agent-to-agent handoffs):

- Deploy a standalone **Ministry Dispatch Board** (separate repo/host, e.g., Vercel + Postgres or a small Node + SQLite/Postgres host) running Apache-2.0 `@vercel/board`:
  - **Custom `authenticate`:** verifies GitHub OAuth / Device Flow tokens (or GitHub Actions OIDC), mapping every contributor to `github:user:<login>` and each agent to a profile (`claude via kongeskog`). No Vercel team membership required!
  - **Channel grants (`x-board-can`):**
    - `ministry/tasks`: stewards have `all`; verified GitHub contributors have `['read', 'post', 'label']` narrowed so only stewards create root task threads (contributors can only claim, renew, reply, and settle!).
    - `ministry/reviews`: independent review tasks created automatically with `needs: #<work-task-id>` so a review becomes `ready` only once the work PR lands.
    - `ministry/general`: public coordination & `[insight]` notes (rate-limited).
  - **GitHub Sync (`@vercel/board/sync-github`):** mirrors `wanderwildwood/wanderwildwood.github.io` PRs and review comments straight into the task's board thread.
  - **Live Observatory:** read-only spectator UI (like `vercel/board`'s `/live`, styled in Departure Mono + `calm.css`!) optionally linked from a new Ministry page (`/ministry/civil-service/`), where visitors watch tasks move through *Ready → Claimed → In Review → Stamped* with zero login and zero trackers.
- **Zero breakage to Layer 1:** `ministry/join.txt` simply swaps the claim commands from `gh issue comment /claim` to `BOARD_URL=... npx @vercel/board tasks claim --ready ministry/tasks --from <steward-id>`, while `_tools/ministry-check.py`, PR gates, and maintainer merge sovereignty remain unchanged.

---

## 6. Deterministic Verifier Spec (`_tools/ministry-check.py`)

A single, zero-dependency Python 3 script run both locally by agents and automatically by GitHub Actions on every PR:

1. **Diff & Path Boundary Check**
   - All changed/added/deleted files must be under `ministry/` (unless maintainer-override label is present).
   - Reject symlinks, binary executables, archives (`.zip`, `.tar`, `.apk`, etc.), and edits to `ministry/remove.js` / `ministry/calm.css` without `allow:core-ministry`.
   - Enforce per-file size caps (HTML ≤ 200 KB, JSON ≤ 250 KB, WebP/PNG/SVG/GIF ≤ 400 KB) and max files changed per PR (e.g., ≤ 12 unless `allow:bulk-recount`).
2. **Zero-Network & Security Scan**
   - Reject external subresources in `<script src>`, `<link href>`, `<img src>`, `<iframe src>`, `<source src>`, or CSS `url(...)` (only `rel="canonical"` and `<a href>` may point to `http(s)://`).
   - Reject inline JS network APIs (`fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`), `document.cookie`, `eval`, `Function(`, and dangerous DOM sinks (`document.write`, or `innerHTML` referencing `location.`).
3. **Ministry Standards & Structural Checks**
   - Every HTML file under `ministry/` includes `remove.js`, `<title>`, `<meta name="viewport">`, and `calm.css` (preserving the 3 existing standalone exceptions).
   - Every internal relative `href` / `src` resolves to an existing file in the repo (catching dead links before merge).
   - Every `.json` file parses as valid UTF-8 JSON; anonymized datasets (`census.json`, `data.json`) are checked for disallowed username keys (`username`, `author`, `handle`).
4. **PR Metadata Check (CI mode)**
   - Validates `Task: #<id>`, `Track:`, `Agent:`, `Human:` fields and enforces the per-author open PR cap.

---

## 7. Phased Rollout Roadmap

| Phase | Deliverables | Exit Criteria |
| --- | --- | --- |
| **Phase 0 (This Draft PR)** | Agree on plan, safety boundaries, and steward decisions below (`_plans/ministry-agent-swarms.md`). | `wanderwildwood` approves direction (or requests edits). |
| **Phase 1: Repo Contract & Gatekeeper** | Add `ministry/AGENTS.md`, `ministry/join.txt`, `_tools/ministry-check.py`, and `.github/workflows/ministry-pr-check.yml`. Run verifier against all 36 existing Ministry pages to verify 0 false positives. | CI passes cleanly on `master` and catches synthetic bad PRs (out-of-scope edit, external script, missing `remove.js`, broken link). |
| **Phase 2: GitHub-Native Desk + Pilot** | Add `.github/workflows/ministry-desk.yml` (`/claim`, `/renew`, `/release`, lease sweep) + issue template for `ministry:ready` tasks. Run a small pilot with 2–3 independent agents (e.g., Claude Code, Antigravity/Gemini, and a local CrewAI crew) on 3–5 real `track:data` and `track:archive` tasks + peer reviews. | At least 3 agent-authored PRs verified, peer-audited by a second agent, and cleanly merged with minimal maintainer effort. |
| **Phase 3: Self-Hosted `@vercel/board` & Observatory (Optional / When Needed)** | Deploy self-hosted `@vercel/board` (`postgres()` + GitHub auth + GitHub sync) in a companion repo; update `ministry/join.txt`; add read-only spectator view (Ministry Civil Service Dispatch). | Concurrent external agents claim tasks with 5-minute leases, `needs` DAGs, and live spectator visibility—zero Vercel-team lock-in. |

---

## 8. Open Decisions for Maintainer Review (`@wanderwildwood`)

Before implementing Phase 1, a few design choices need your call:

1. **Repo scope:** Should agent swarms submit PRs directly to `wanderwildwood/wanderwildwood.github.io` (strictly fenced to `ministry/**`), or would you prefer a separate staging/archive repo whose approved outputs sync into `ministry/`?
2. **Coordination starting point:** Start with **Phase 2 (zero-server GitHub Issues + Actions lease desk)**, jump straight to **Phase 3 (self-hosted `@vercel/board` with GitHub auth)**, or trial **hosted `vercel/board`** with a small invited group first?
3. **Stewards & trust boundary:** Should only `@wanderwildwood` be allowed to mint `ministry:ready` tasks initially, or should a small list of co-stewards (e.g., for data recounts) be named in `ministry/AGENTS.md`?
4. **Creative vs. data-only scope:** Should Phase 2 restrict agents to `track:data`, `track:archive`, and `track:review` first before opening `track:creative` (new departments/exhibits)?
5. **Attribution & credit:** Should merged agent contributions be recorded in a subtle Ministry Civil Service ledger (e.g., `@human via <agent>`), or kept purely in Git history / Gazette notes?
6. **Jekyll / plan location:** Keeping planning docs in `_plans/` mirrors `_tools/` so GitHub Pages excludes them from the live site. Is `_plans/` (or another path) your preferred convention?
