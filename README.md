# Twinspot Atelier + The Curator's Eye — two linked open agentic websites

Entry for the **Open Agentic Web Challenge** (Cognizant + MIT NANDA + Mozilla Otari + AWS; deadline 2027-01-11 11:00 AM EST). Both sites follow the starter skill's `agentify-website` workflow, use the skill's browser runtime unchanged, and implement two interconnected sites of the Worldwide Agentic Web MVP spec. MIT License, original code and art. $0 spent; no host-funded LLM calls, visitors bring their own key (BYOK).

## What is here

```text
agenticweb/
  README.md                        this file
  LICENSE                          MIT License (c) 2026 Luis Corinthiano
  site-atelier/                    Twinspot Atelier (origin A)
  site-curator/                    The Curator's Eye (origin B, linked partner)
  tests/linked.test.mjs            cross-origin linked read/write integration test
  agentic-web-ref/                 read-only clone of cognizant-ai-labs/agentic-web (reference/skill; not modified)
```

### Twinspot Atelier (`site-atelier/`)

A public creative studio for co-creating a spot-the-difference painting in the browser. Three original TWINSPOT scenes (The Lantern Bazaar, The Alchemist's Greenhouse, The Midnight Menagerie) are painted live on two 900x620 canvases. Clicking differences on the copy marks them found; studio tools add/remove real differences.

Real, shared page/agent functions (one `AtelierStore`, used by page buttons and `site-actions.js`):

| Function | Website action | Effect | Behavior |
| --- | --- | --- | --- |
| `getSceneSummary()` | `website_get_scene_summary` (read) | read | Scene id/title/blurb, difference + found counts, featured differences, all difference ids/kinds/status/labels, valid studio targets and their supported kinds. |
| `listDifferences()` | `website_list_differences` (read) | read | Each active difference id/type/kind/status/label/targetId. |
| `addDifference(kind, targetId)` | `website_add_difference` (write) | write | Adds one studio difference (`recolor`, `flip`, `move`, `remove`) to a target of the current scene that supports it. Refuses invalid/duplicate combinations without changing state. |
| `removeDifference(id)` | `website_remove_difference` (write) | write | Removes a default or studio difference; undoable with `resetScene` or by re-adding the studio difference. |
| `swapScene(sceneId)` | `website_swap_scene` (write) | write | Switches among `bazaar`, `greenhouse`, `menagerie`. |
| `resetScene()` | `website_reset_scene` (write) | write | Restores default differences, deletes studio differences, clears found marks. |

Studio differences are real canvas transforms of the copy after the scene is painted: `recolor` applies a hue-rotate/saturation filter clipped to the target region, `flip` mirrors the region, `move` shifts a region crop, `remove` fills the region with the sampled ring colour. They get their own clickable markers and appear in the difference list. Found differences get a gold ring on the copy.

Atelier network (`twinspot_atelier`, `twinspot_atelier.hocon`):
- Front agent `atelier_host`: reads summary/differences, swaps scenes, answers questions, and owns the partner-shared write when another agent site calls this network.
- Specialist `atelier_studio`: owns `add_difference`, `remove_difference`, `reset_scene` (separate state-changing workflow; cannot see the chat).
- CRUSE on; grounding rules state real limits (no accounts, payments, uploads, emails, full-res downloads); no `demo_mode`.
- Shared bridge (`bridge/bridge-actions.js`): read `get_scene_summary` from a fresh store (public scene data only), and write `add_difference_from_partner` (`bridge/add-difference-window.js`) that opens a confirmation window on Atelier's own origin. Never `"*"` for writes.
- Allowed bridge callers (`callerOrigins`): `http://127.0.0.1:18082`, `http://localhost:18082`, `https://luiscorinthiano.github.io` (Curator's local origins and its GitHub Pages origin).

### The Curator's Eye (`site-curator/`)

Second origin and agent network. Reviews a Twinspot scene's difference balance, proposes fair differences with reasons, records the visitor's explicit consent, reads the partner studio's public scene summary, and — only after approval — asks Atelier to add a difference through the partner's shared bridge write.

Standalone demo scene spec: The Lantern Bazaar (same 8 differences and kinds as the real scene) plus four published review criteria. Deterministic review algorithm (`js/curator-store.js`): counts kinds, removal share, kinds present; produces a score (default spec: **85/100**, "Fair balance"), critique lines, and up to three proposals that name real Atelier targets and supported kinds:
1. `p-palace-dome-move` — Shift the palace dome (`move`, target `palace-dome`)
2. `p-potted-palm-flip` — Mirror the potted palm (`flip`, target `potted-palm`)
3. `p-quay-lantern-recolor` — Recolor the floating lantern (`recolor`, target `quay-lantern`)

Real page actions:

| Function | Website action | Effect |
| --- | --- | --- |
| `getState()` | `website_get_curator_state` (read) | read |
| `analyzeScene()` | `website_analyze_scene` (write) | write |
| `decideProposal(proposalId, decision)` | `website_decide_proposal` (write) | write |
| `recordPartnerSummary(args)` | `website_record_partner_summary` (write) | write |
| `recordPartnerResult(proposalId, ok, reference, message)` | `website_record_partner_result` (write) | write |

Curator network (`curator_eye`, `curator_eye.hocon`):
- Front `curator_lead`: answers, delegates, records consent/partner facts, calls partner `twinspot_atelier`, and owns `website_decide_proposal`, `website_record_partner_summary`, `website_record_partner_result`.
- Specialist `difference_designer`: owns `website_analyze_scene`.
- Specialist `playtest_critic`: second-opinion fairness/difficulty review from state and criteria.
- CRUSE on; grounding rules; no `demo_mode`.
- Partner declaration per `references/linking.md`: exact partner network URL `http://localhost:18081/twinspot_atelier` in `tools` behind tool name `twinspot_atelier`, `link_labels`, `allowed_peers: ["http://localhost:18081"]`, `peer_policy.mode: "closed"`, empty `linking.imports`, no link slots. `partner_rules` kept from the template with `website_get_curator_state`.

## Cross-site link flow

1. **Read.** Visitor on Curator's Eye asks the assistant to read Twinspot Atelier. The runtime shows the consent card (label "Twinspot Atelier", host `localhost:18081`, first 140 chars). After Allow, Curator fetches Atelier's public files and bridge, then runs Atelier's network in the visitor's browser on the visitor's key. Atelier's front agent calls the shared bridge read `get_scene_summary` in a hidden frame on Atelier's origin (allowed only for the exact Curator origins). Curator's assistant then calls `website_record_partner_summary` with the reported facts so the page's partner panel shows them.
2. **Proposal + consent.** The page or designer runs `analyze_scene`; visitor clicks **Approve for Atelier** (or tells the assistant) → `website_decide_proposal(proposalId, "approved")` stores the exact `requestText`. Without explicit approval the assistant is told not to call the partner; `record_partner_result` refuses without approved consent.
3. **Write.** Curator asks partner `twinspot_atelier` to add the approved difference. Atelier's shared write `add_difference_from_partner` runs in a confirmation window on Atelier's own origin. Before that window the site's own rules validate the request (bad kind/target combination is refused immediately, no window). The window shows the caller host, scene, change, kind and target; **Add this difference** confirms, **Cancel** resolves `{ok:false, reason}`.
4. **Receipt.** Confirmation returns only a reference (`AT-<scene>-<kind>-<target>`), summary and receipt (scene, kind, targetId, differenceId, label) — never a success on cancel or failure. Curator's assistant records the actual result with `website_record_partner_result`. The Curator page shows partner read, consent, and result panels; failures are displayed as failures.

Honest static-site limits: Atelier's shared write runs in its window with a fresh scene store, like a fresh page. It does not mutate whatever scene is open in the visitor's Atelier tab; the change and receipt live in that confirmation window. The bridge read also uses a fresh default Lantern Bazaar copy and cannot see edits made on an open Atelier page. A real historical server could persist these changes; this static bundle reports exactly what it did.

## Run locally

From `C:\Users\luiqu\Financial\agent-earnings\agenticweb` (Git Bash or PowerShell):

```powershell
node agentic-web-ref\skills\agentify-website\scripts\serve_site.mjs site-atelier --port 18081 --open-as localhost
node agentic-web-ref\skills\agentify-website\scripts\serve_site.mjs site-curator --port 18082 --open-as 127.0.0.1
```

Open `http://localhost:18081/` (Atelier) and `http://127.0.0.1:18082/` (Curator). Ports 18081/18082 are used instead of the commonly occupied 8081/8082; this machine's port 8081 was already held by a Windows system listener. Both servers bind `127.0.0.1`; `--open-as` changes only the printed URL so the two sites use different host names (`localhost` vs `127.0.0.1`), keeping the runtime's localhost key cookie on separate origins. To try a real model, expand **AI model settings**, add your own provider key (or connect OpenRouter/Otari), and **Save and start**. Then **Delete setup** and close the tab. No keys, tokens or real provider calls are in this repo or its tests; the site host pays for no model calls.

Default model: `alibaba/qwen3.8-flash` via hosted Otari (`https://api.otari.ai/api/v1`) in both manifests and networks, matching the skill template; change both together if desired.

## Test and verify

Every command below was run locally and passed (Node 26.13.1, no provider key, no external network).

```powershell
node agentic-web-ref\skills\agentify-website\scripts\build_network.mjs site-atelier\twinspot_atelier.hocon --manifest site-atelier\agent-manifest.json --check
node agentic-web-ref\skills\agentify-website\scripts\build_network.mjs site-curator\curator_eye.hocon --manifest site-curator\agent-manifest.json --check
node --test "site-atelier/tests/*.test.mjs"
node --test "site-curator/tests/*.test.mjs"
node --test "tests/linked.test.mjs"
```

With the two servers running, the skill's partner check also passes:

```powershell
node agentic-web-ref\skills\agentify-website\scripts\check_partner.mjs http://localhost:18081/twinspot_atelier --origin http://127.0.0.1:18082
```

Recorded results:
- `build_network.mjs --check` on both HOCON files: **OK**, generated network/discovery/bridge files up to date; Atelier has 2 agents and 7 toolbox agents, curator has 3 agents and 5 toolbox agents; no failed checks or warnings after trimming `curator_lead` instructions to 4,998 characters (build budget 5,000). Curator build prints the expected "Before hosting" note about the localhost partner URL.
- `site-atelier` tests: **9 passed, 0 failed**. Covers network validity/grounding/no demo mode, sample queries, manifest/action/TODO match, shared-write exact callers, front read tool run via ScriptedModel with system prompt 5,650 + tool definitions 2,611 chars (budget 16,000), write/refusal/remove/swap/reset flows, store found-click logic, bridge read + confirmation window confirm/cancel/refusal, page section/dialog/greeting/key checks.
- `site-curator` tests: **7 passed, 0 failed**. Covers network validity/partner rules/link label/closed peers, sample queries, manifest/action/TODO match, front read via ScriptedModel (system prompt 7,047 + tools 5,303 chars, budget 16,000), review score 85 and 3 proposals, consent before review refused, invalid/unknown proposal handling, consent-gated partner result, refused result after decline, unfilled reference refused, partner summary validation, page section checks.
- `tests/linked.test.mjs`: **4 passed, 0 failed**. Spawns both `serve_site.mjs` servers on 18081/18082; checks pages + public files JSON + `Access-Control-Allow-Origin: *` on both origins; checks Curator declares Atelier's exact network URL, link label and closed allowed peer; Atelier bridge page is frameable; cross-origin bridge read returns the public Lantern Bazaar summary (8 differences, targets such as `potted-palm`/`flip`); consented bridge write opens the Atelier window, lists the requested change, confirms to `ok:true` with reference `AT-bazaar-flip-potted-palm` and receipt `studio-flip-potted-palm`, refuses an unsupported `flip` on `palace-dome` before any window, and returns `ok:false` with no reference on Cancel.
- `check_partner.mjs http://localhost:18081/twinspot_atelier --origin http://127.0.0.1:18082`: **OK** — loads manifest, network, links, bridge page, bridge manifest and `bridge/bridge-actions.js`; prints tool name `twinspot_atelier`; caller origin allowed.
- Real browser smoke check (headless Chrome, no key): both pages load and render their JS-built content. Atelier DOM shows scene title, rendered difference label "crescent moon", scene options, assistant section; screenshot 446,181 bytes. Curator DOM shows rendered criteria, differences, partner link, assistant section; screenshot 239,019 bytes.

Manual live check still worth doing with your own key: confirm consent card appears before any Atelier fetch, approving calls partner and shows receipt, declining gives an honest answer, and the Atelier window confirm/cancel behaves as tested. Keys stay in the browser; delete the saved setup and close the tab afterward.

## Conformance to the skill and spec

- **Skill workflow followed**: inventory → network design → actions module → build network → runtime/manifest/bridge → tests. The skill checkpoint was skipped per the build brief (user said proceed); decisions recorded here instead.
- **Runtime**: `runtime/` in each site is a byte-for-byte copy of `agentic-web-ref/skills/agentify-website/runtime/` (the patched nsdeploy runtime from the skill), unmodified. No nsdeploy install/run.
- **Generated files untouched by hand**: `<network>.network.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json`, `bridge/action-bridge.html`, `bridge/agent-manifest.json` are written by `build_network.mjs`; edits go through HOCON/manifest and rebuild.
- **Manifest**: brand, network `name`/`front_man`/`hocon`, description, tags, sample queries matching HOCON metadata, static deployment flags, `llm_router` Otari base/BYOK, closed `peer_policy`, `allowed_peers`, `actions` version/module/bridge/agentTools, `linking.protocol: nsdeploy-link/v1`, `agent_mcp.protocol: nsdeploy-agent-mcp/v1` with `available: false`, theme primary set to each palette, CRUSE enabled.
- **Discovery**: `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `agent-mcp.json`, `links.json` published. Network URLs: `https://<host>/<site>/twinspot_atelier` and `https://<host>/<site>/curator_eye` (folder holding `agent-manifest.json`, then network name).
- **BYOK**: model settings mounted through the skill template (`templates/site.js` hooks + `assistant-section` markup) with each site's palette in `assistant.css`; visitors pick provider/model/key or connect OpenRouter/Otari; no publisher-funded router and no host LLM keys in this bundle.
- **Accessibility/UX**: semantic headings, labeled controls, aria-live status lines, focus-visible outlines, consent card focus handling copied from the template, reduced layout at mobile widths.
- **No secrets, no absolute local paths** in published site files; tests use scripted models only.

## Deploy notes (dispatcher)

Target GitHub Pages URLs (as planned in the handoff):
- Atelier: `https://luiscorinthiano.github.io/twinspot-atelier/` → network URL `https://luiscorinthiano.github.io/twinspot-atelier/twinspot_atelier`
- Curator: `https://luiscorinthiano.github.io/curator-eye/` → network URL `https://luiscorinthiano.github.io/curator-eye/curator_eye`

Before pushing Curator for production, switch its partner URL from localhost to the deployed Atelier URL and rebuild:
1. `site-curator/curator_eye.hocon`: replace `http://localhost:18081/twinspot_atelier` with `https://luiscorinthiano.github.io/twinspot-atelier/twinspot_atelier` in `link_labels` and both front-agent tools/How-to-work occurrences (tool name stays `twinspot_atelier` because the network name is the last path segment; run the build to confirm no warning). Update the comment at the top too.
2. `site-curator/agent-manifest.json`: set `allowed_peers` to `["https://luiscorinthiano.github.io"]` and update `peer_policy.note` if desired.
3. `site-curator/index.html`: update `#partner-link` href to `https://luiscorinthiano.github.io/twinspot-atelier/` and `#partner-network-url` text to the deployed URL. Optionally update defaults in `site-curator/js/curator-store.js`.
4. Rebuild: `node agentic-web-ref\skills\agentify-website\scripts\build_network.mjs site-curator\curator_eye.hocon --manifest site-curator\agent-manifest.json`, then run the checks/tests again. Atelier needs no rebuild for that origin: `https://luiscorinthiano.github.io` is already in both shared bridge `callerOrigins` lists (and local `:18082` origins stay allowed for local runs).
5. Push `site-atelier/` as repo `twinspot-atelier` and `site-curator/` as repo `curator-eye` (root of each repo = site folder), enable GitHub Pages, confirm the public network URLs load. GitHub Pages serves files with `Access-Control-Allow-Origin: *` and allows framing, so the manifest/network/bridge calls work; it cannot set per-file `Content-Security-Policy` for `runtime/sandbox-worker.js`. If strict hosting headers are required, deploy the same folders to Netlify/Cloudflare Pages using the `_headers` rules from `references/bundle_and_hosting.md` (`Access-Control-Allow-Origin: *` on `agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`; CSP `default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'` on `/runtime/sandbox-worker.js`; do not send `X-Frame-Options` or `frame-ancestors` for `bridge/`; HTTPS required).
6. Register/submit on Devpost (Open Agentic Web Challenge, deadline 2027-01-11 11:00 AM EST) with the repo URLs, live URLs, and the two network URLs. Devpost signup needs the user's GitHub sign-in or CAPTCHA; the dispatcher pushes with `personal_github` MCP (LuisCorinthiano) once repos are ready.

## Limits and honest caveats

From the skill's own report and this build:
- Static hosting only, with the skill's patched runtime; no server state, accounts, persistence or payment.
- Local page `write` actions run immediately without a dialog in the patched runtime (spec gap noted by the skill); at Atelier these are undoable studio-state changes and Reset scene restores defaults. The partner-shared write does confirm in Atelier's own window, satisfying the handoff's confirmation requirement for cross-site changes.
- The partner Atelier network runs in the visitor's browser on the visitor's key after they allow the consent card; a partner call costs more than the card's token estimate (estimate covers only the request). Limits per visitor message: 4 partner calls, 1 per partner network, 24 agent calls, 90 s; "Always allow" skips cards for that host until reload. The consent card shows only the first 140 characters of a request.
- A partner that accepts a connection but never answers leaves the chat waiting until reload; the LLM router must allow CORS; the network files (including instructions) are public.
- Atelier's bridge write/read use fresh scene stores (see the static-site limit above). The Curator's demo spec is standalone and is not auto-synchronized with Atelier's live page; the linked read returns Atelier's public default summary, and the assistant records the partner reply on the Curator page.
- No live model run was performed (no key supplied, no spend). The tests prove the runtime wiring, tool schemas, refusal honesty and linked site flow with a scripted model and DOM stand-ins.

## Credits and licenses

- Twinspot Atelier paintings and helper code: reused unchanged from our own TWINSPOT v3 game (`entry-v3/game/src/scenes`), (c) 2026 Luis Corinthiano, MIT License; headers added to `site-atelier/src/scenes/*.js`.
- Site pages, state stores, bridge window, Curator review logic and tests: original for this entry, MIT License (see `LICENSE`).
- Starter skill, runtime, manifest/HOCON/template patterns and testing approach: `cognizant-ai-labs/agentic-web` (MIT) and its patched runtime derived from nsdeploy (Apache-2.0); the reference clone lives at `agentic-web-ref/` and is not modified or published as our code.
- Runtime inside each site is the skill's copy, unmodified; see `site-*/runtime/README.md` and `LICENSE.txt`.
