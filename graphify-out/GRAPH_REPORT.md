# Graph Report - reddit-summarizer-preyem  (2026-12-20)

## Corpus Check
- 16 files · ~60,829 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 599 nodes · 1088 edges · 42 communities (17 shown, 25 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 69 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Skill Creator Tooling
- Extension Core Flow
- Settings Form Logic
- Request Log Dashboard
- Extension UI Concepts
- Extension Build Scripts
- Backend Dependencies
- Skill Eval Review
- Dashboard Charts Script
- Summarize Prompt Services
- Skill Packager Script
- Benchmark Aggregation
- Extension TypeScript Config
- Root Package Config
- Backend TypeScript Config
- Eval Set Review Tool
- Apache 2.0 Licenses
- Vite Env Types
- AI Design Guardrails
- Eval Workspace Schemas
- Eval Timing Metrics
- Playwright Toolkit
- Linux Install Script
- Linux Dev Server Script
- Coder Language Issue
- Non-Latin Edit Rule
- Author Comment Convention
- Security Audit Findings
- npm Workspaces
- Button Accessibility
- Browser Manifests
- Privacy Promise
- Sent Data Fields

## God Nodes (most connected - your core abstractions)
1. `showModal()` - 15 edges
2. `uiText()` - 14 edges
3. `run_loop()` - 12 edges
4. `requestLogMiddleware()` - 12 edges
5. `runTestConnection()` - 12 edges
6. `Settings page: source select (cloud/api), conditional sections, endpoint/key/model/thinking controls, Save/Test/Reset actions, status line, language select, setup tips, footer` - 12 edges
7. `SummarizeRequest` - 11 edges
8. `SummarizeResponse` - 11 edges
9. `updateSaveState()` - 11 edges
10. `initSettings()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Button state cycle: idle / loading / done (never disabled)` --references--> `setLiveUiText()`  [INFERRED]
  .opencode/skills/extension-injection/SKILL.md → extension/src/content.ts
- `Model dropdown auto-filled from server model list` --references--> `fetchModelIds()`  [INFERRED]
  README.md → extension/public/settings.ts
- `Store screenshot: r/Jokes post 'I hate my job...' with Click AI Summary before/after panels and the summary modal showing POST, COMMUNITY, and COMMUNITY REACTION sections` --references--> `reactionLabel()`  [INFERRED]
  extension/public/store-screenshots/summary_01.png → shared/languages.ts
- `Store screenshot: r/Discord post about selling user data and Terms of Service opt-out, with Click AI Summary before/after panels and the summary modal showing SUMMARY, COMMUNITY, and COMMUNITY REACTION sections` --references--> `reactionLabel()`  [INFERRED]
  extension/public/store-screenshots/summary_02.png → shared/languages.ts
- `Store screenshot: r/breakups post '30 things I learned from my last relationship' with Click AI Summary before/after panels and the summary modal showing SUMMARY, COMMUNITY, and COMMUNITY REACTION sections` --references--> `reactionLabel()`  [INFERRED]
  extension/public/store-screenshots/summary_03.png → shared/languages.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **AI provider fallback chain (Groq -> Gemini -> Claude)** — privacy_provider_fallback_order, express_backend_src_services_groq_ai_prompt_summarize, express_backend_src_services_gemini_ai_prompt_summarize, express_backend_src_services_claude_ai_prompt_summarize [EXTRACTED 1.00]
- **Backend guard chain (key gate -> rate limit -> quotas -> trust proxy)** — _opencode_skills_request_logging_skill_extension_key_gate, _opencode_skills_request_logging_skill_quota_system, _opencode_skills_request_logging_skill_trust_proxy_one, express_backend_src_index_limiter [EXTRACTED 1.00]
- **Blind comparison pipeline (comparator -> analyzer -> analysis.json)** — _opencode_skills_skill_creator_agents_comparator_blind_judging, _opencode_skills_skill_creator_agents_analyzer_posthoc_analysis, _opencode_skills_skill_creator_references_schemas_comparison_json, _opencode_skills_skill_creator_references_schemas_analysis_json [EXTRACTED 1.00]
- **Skill-creator eval artifact schemas (evals, grading, benchmark, comparison, analysis)** — _opencode_skills_skill_creator_references_schemas_evals_json, _opencode_skills_skill_creator_references_schemas_grading_json, _opencode_skills_skill_creator_references_schemas_benchmark_json, _opencode_skills_skill_creator_references_schemas_comparison_json, _opencode_skills_skill_creator_references_schemas_analysis_json [EXTRACTED 1.00]
- **Local LLM request pipeline (slots -> buildRequest -> callOnce)** — _opencode_skills_local_llm_settings_skill_rs_settings_schema, _opencode_skills_local_llm_settings_skill_thinking_fields, _opencode_skills_local_llm_settings_skill_plain_es2020_scripts, extension_public_background_buildrequest, extension_public_background_callonce [EXTRACTED 1.00]
- **Dashboard branding mark (favicon mirrors the inline header logo bars)** — express_backend_public_summary_logs_favicon_svg, _express_backend_public_summary_logs_stats_page [INFERRED 0.75]
- **Benchmark rendering stack (tab, benchmark.json schema, analyzer notes)** — _opencode_skills_skill_creator_eval_viewer_viewer_benchmark_tab, _opencode_skills_skill_creator_references_schemas_benchmark_json, _opencode_skills_skill_creator_agents_analyzer_benchmark_notes [INFERRED 0.85]
- **Injected button lifecycle (inject -> observe -> state cycle -> cancel)** — _opencode_skills_extension_injection_skill_button_injection, _opencode_skills_extension_injection_skill_mutation_observer_guard, _opencode_skills_extension_injection_skill_button_state_cycle, _opencode_skills_extension_injection_skill_cancel_paths [INFERRED 0.85]
- **Reviewer flow (embedded data -> outputs/grades -> feedback autosave -> submit all)** — _opencode_skills_skill_creator_eval_viewer_viewer_eval_review_app, _opencode_skills_skill_creator_eval_viewer_viewer_embedded_data_injection, _opencode_skills_skill_creator_eval_viewer_viewer_grades_panel, _opencode_skills_skill_creator_eval_viewer_viewer_feedback_autosave, _opencode_skills_skill_creator_eval_viewer_viewer_submit_all_reviews [INFERRED 0.85]
- **Skill iteration loop (runs -> grade -> viewer -> feedback -> improve)** — _opencode_skills_skill_creator_skill_create_loop, _opencode_skills_skill_creator_skill_baseline_runs, _opencode_skills_skill_creator_skill_eval_viewer, _opencode_skills_skill_creator_skill_feedback_loop, _opencode_skills_skill_creator_skill_improvement_principles [INFERRED 0.85]
- **Stats dashboard surface (page, charts, controls, favicon, backend routes)** — _express_backend_public_summary_logs_stats_page, _express_backend_public_summary_logs_stats_chartjs, _express_backend_public_summary_logs_stats_controls, express_backend_public_summary_logs_favicon_svg, _opencode_skills_request_logging_skill_dashboard_routes [INFERRED 0.85]
- **Chrome/Firefox store screenshot set (settings, popup, three summary demos)** — extension_public_store_screenshots_settingpage_png, extension_public_store_screenshots_popup_png, extension_public_store_screenshots_summary_01_png, extension_public_store_screenshots_summary_02_png, extension_public_store_screenshots_summary_03_png [INFERRED 0.85]
- **Apache 2.0 license family across vendored skills** — _opencode_skills_frontend_design_license_apache_2_0, _opencode_skills_skill_creator_license_apache_2_0, _opencode_skills_webapp_testing_license_apache_2_0 [INFERRED 0.95]
- **Extension icon family (same robot mascot artwork at 32/64/128/512px)** — extension_public_icons_icon_32_png, extension_public_icons_icon_64_png, extension_public_icons_icon_128_png, extension_public_icons_icon_512_png [INFERRED 0.95]

## Communities (42 total, 25 thin omitted)

### Community 0 - "Skill Creator Tooling"
Cohesion: 0.05
Nodes (26): build_run(), embed_file(), find_runs(), _find_runs_recursive(), generate_html(), get_mime_type(), _kill_port(), load_previous_iteration() (+18 more)

### Community 1 - "Extension Core Flow"
Cohesion: 0.06
Nodes (63): Fetch routed through background service worker (avoids CORS), Shared language tables (shared/languages.ts), End-to-end summarize flow, Button state cycle: idle / loading / done (never disabled), Cancel paths: click/Enter, URL change, tab close, cancelInFlight(), cancelStaleCall(), fetchSummary() (+55 more)

### Community 2 - "Settings Form Logic"
Cohesion: 0.07
Nodes (55): Plan #26 Phase 2: Locally LLM source retired; slots migrate into api:other custom URL, apiKeyInput, applySlot(), CONNECTION_FIELDS, connectionKey(), currentKey(), endpointBaseCfg(), endpointInput (+47 more)

### Community 3 - "Request Log Dashboard"
Cohesion: 0.07
Nodes (51): Chart.js + chartjs-plugin-datalabels loaded from CDN render the usage/status/provider charts; behavior wired by script.js, Dashboard controls: Refresh, Clear logs, Raw JSON link to /latest-requests, and range buttons for 24h/7d/30d/90d windows, Request Log Dashboard page: KPIs, top browsers, usage chart with 24h/7d/30d/90d UTC ranges, status mix, provider split, top subreddits/IPs, sortable latest-requests table, Render deployment with trust proxy 1, Rolling request log + daily quotas, Deliberate /summarize route order (key, rate limit, quota, router), Dashboard routes (/summary-logs, /summary-logs/data, /latest-requests) + getStats(), Quota system: 5/min rate limit, 50/IP/day, 100/server/day with rollback (+43 more)

### Community 4 - "Extension UI Concepts"
Cohesion: 0.07
Nodes (41): Extension logo image asset, Declared known limitations: backend sleeps after 15-20 min idle, media content excluded, dev status with GitHub issues link; provider/custom-endpoint modes unaffected by backend downtime, data-rs attributes are a static map; the popup is frozen English (nothing translates them), Popup UI: header with icon and v1.8.0 badge, intro text, Active on Reddit status, Settings link, donation card, footer socials, settings.js shows/hides sec-api, sec-flavor, sec-server, sec-key, sec-model, sec-think per the selected source/provider, Provider -> Other reveals an API flavor picker: openai /v1/chat/completions (LM Studio, llama.cpp, vLLM) vs ollama native /api/chat, API key privacy notice: keys never collected or stored; named providers receive key+post data directly; custom-URL/local requests keep everything on the machine, One preferred language for the button, live region, modals and summary output; the settings page itself never translates (+33 more)

### Community 5 - "Extension Build Scripts"
Cohesion: 0.07
Nodes (28): iconPaths, languagesJs, languagesTs, manifest, author, description, devDependencies, tailwindcss@^4.3.2 (+20 more)

### Community 6 - "Backend Dependencies"
Cohesion: 0.08
Nodes (34): author, dependencies, @anthropic-ai/sdk@^0.102.0, cors@^2.8.6, dotenv@^17.4.2, express-rate-limit@^8.5.2, @google/genai@^2.10.0, groq-sdk@^1.3.0 (+26 more)

### Community 7 - "Skill Eval Review"
Cohesion: 0.09
Nodes (20): Benchmark analysis: surface non-discriminating assertions, variance, time/token tradeoffs, Post-hoc analyzer: unblind comparison, winner strengths vs loser weaknesses, Blind comparator: judge outputs A/B without knowing the skill, Grader: PASS/FAIL verdicts with cited evidence, no partial credit, Benchmark tab: mean±stddev summary table with deltas, per-eval breakdown with averages, assertion matrix, and analysis notes from benchmark.json, Config badge derived from run id: with_skill/new_skill vs without_skill/old_skill baseline coloring, Eval Review single-page app: Outputs and Benchmark tabs, per-run prompt/outputs/grades/feedback, arrow-key and button navigation, progress counter, Debounced auto-save POSTs reviews to /api/feedback with status in_progress; empty textarea deletes the run's entry (+12 more)

### Community 8 - "Dashboard Charts Script"
Cohesion: 0.14
Nodes (27): CHART_FONT, charts, escape(), fetchJson(), fillTable(), fmtDate(), fmtTime(), lastEntries (+19 more)

### Community 9 - "Summarize Prompt Services"
Cohesion: 0.16
Nodes (18): Shared prompt contract (shared/buildPrompt.ts), debugModeEnabled(), PROVIDERS, router, SummarizerFn, client, summarize(), ai (+10 more)

### Community 10 - "Skill Packager Script"
Cohesion: 0.19
Nodes (4): main(), package_skill(), should_exclude(), validate_skill()

### Community 11 - "Benchmark Aggregation"
Cohesion: 0.18
Nodes (5): aggregate_results(), calculate_stats(), generate_benchmark(), generate_markdown(), load_run_results()

### Community 12 - "Extension TypeScript Config"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, lib, module, moduleResolution, paths, strict, target (+4 more)

### Community 13 - "Root Package Config"
Cohesion: 0.18
Nodes (12): dependencies, google-translate-api-x@^10.7.3, devDependencies, concurrently@^10.0.3, name, private, scripts, dev:all (+4 more)

### Community 14 - "Backend TypeScript Config"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, module, outDir, paths, rootDir, skipLibCheck, strict (+3 more)

### Community 15 - "Eval Set Review Tool"
Cohesion: 0.50
Nodes (3): Export Eval Set: downloads curated queries as eval_set.json via a Blob download, Eval Set Review page: editable trigger-query table grouped into Should Trigger / Should NOT Trigger with toggles, add/delete rows, and live counts, Description optimization loop (trigger eval queries, train/test split)

### Community 17 - "Apache 2.0 Licenses"
Cohesion: 1.00
Nodes (3): Apache License 2.0 terms for the frontend-design skill, Apache License 2.0 + Anthropic copyright appendix for skill-creator, Apache License 2.0 + Anthropic copyright appendix for webapp-testing

## Knowledge Gaps
- **33 isolated node(s):** `11 UI and summary languages`, `Export Eval Set: downloads curated queries as eval_set.json via a Blob download`, `Model dropdown auto-filled from server model list`, `Five calibration traits of AI-generated design to avoid as defaults`, `history.json schema (version progression in Improve mode)` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 225 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Settings page: source select (cloud/api), conditional sections, endpoint/key/model/thinking controls, Save/Test/Reset actions, status line, language select, setup tips, footer` connect `Extension UI Concepts` to `Extension Core Flow`, `Settings Form Logic`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `showModal()` (e.g. with `closeModal()` and `onModalKeyDown()`) actually correct?**
  _`showModal()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `11 UI and summary languages`, `Export Eval Set: downloads curated queries as eval_set.json via a Blob download`, `Model dropdown auto-filled from server model list` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Skill Creator Tooling` be split into smaller, more focused modules?**
  _Cohesion score 0.05093632958801498 - nodes in this community are weakly interconnected._
- **Why does `sanitizeLang()` connect `Extension Core Flow` to `Summarize Prompt Services`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Extension Core Flow` be split into smaller, more focused modules?**
  _Cohesion score 0.06049213943950786 - nodes in this community are weakly interconnected._
- **Why does `SummarizeResponse` connect `Summarize Prompt Services` to `Extension Core Flow`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._