# Graph Report - reddit-summarizer-preyem  (2026-12-19)

## Corpus Check
- 83 files · ~59,462 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .bat 2)

## Summary
- 594 nodes · 1082 edges · 43 communities (18 shown, 25 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Python Utility Scripts
- Extension Core Flow
- Settings Form Logic
- Request Log Dashboard
- Backend Dependencies
- Extension Build Scripts
- Skill Eval Agents
- Dashboard Charts Script
- Extension UI Pages
- Eval Review Server
- Summarize Prompt Services
- Local LLM Pipeline
- Skill Packager Script
- TypeScript Compiler Options
- Extension Package Config
- Project TypeScript Config
- Eval Set Review Tool
- Apache 2.0 Licenses
- Vite Env Types
- AI Design Guardrails
- Eval Workspace Schemas
- Eval Timing Metrics
- Playwright Toolkit
- Linux Install Script
- Linux Dev Server Script
- Author Comment Convention
- Security Audit Findings
- npm Workspaces
- Button Accessibility
- Browser Manifests
- Privacy Promise
- Sent Data Fields

## God Nodes (most connected - your core abstractions)
1. `showModal()` - 16 edges
2. `uiText()` - 14 edges
3. `Settings page: source select (cloud/api/local), conditional sections, endpoint/key/model/thinking controls, Save/Test/Reset actions, status line, language select, setup tips, footer` - 13 edges
4. `run_loop()` - 12 edges
5. `requestLogMiddleware()` - 12 edges
6. `runTestConnection()` - 12 edges
7. `updateSaveState()` - 11 edges
8. `activate()` - 11 edges
9. `buildPrompt()` - 11 edges
10. `SummarizeRequest` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Model dropdown auto-filled from server model list` --references--> `fetchModelIds()`  [INFERRED]
  README.md → extension/public/settings.ts
- `Button state cycle: idle / loading / done (never disabled)` --references--> `setLiveUiText()`  [INFERRED]
  .opencode/skills/extension-injection/SKILL.md → extension/src/content.ts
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
- **Summarize request data pipeline (scrape -> send -> summarize)** — _opencode_project_context_summarize_flow, privacy_sent_data_fields, readme_three_ai_sources [INFERRED 0.85]
- **Shared wire contract (types + languages + prompt)** — _opencode_project_context_shared_prompt_contract, _opencode_project_context_language_tables, shared_types_summarizerequest, shared_languages [INFERRED 0.85]
- **Injected button lifecycle (inject -> observe -> state cycle -> cancel)** — _opencode_skills_extension_injection_skill_button_injection, _opencode_skills_extension_injection_skill_mutation_observer_guard, _opencode_skills_extension_injection_skill_button_state_cycle, _opencode_skills_extension_injection_skill_cancel_paths [INFERRED 0.85]
- **Local LLM request pipeline (slots -> buildRequest -> callOnce)** — _opencode_skills_local_llm_settings_skill_rs_settings_schema, _opencode_skills_local_llm_settings_skill_thinking_fields, _opencode_skills_local_llm_settings_skill_plain_es2020_scripts, extension_public_background_buildrequest, extension_public_background_callonce [EXTRACTED 1.00]
- **Backend guard chain (key gate -> rate limit -> quotas -> trust proxy)** — _opencode_skills_request_logging_skill_extension_key_gate, _opencode_skills_request_logging_skill_quota_system, _opencode_skills_request_logging_skill_trust_proxy_one, express_backend_src_index_limiter [EXTRACTED 1.00]
- **Apache 2.0 license family across vendored skills** — _opencode_skills_frontend_design_license_apache_2_0, _opencode_skills_skill_creator_license_apache_2_0, _opencode_skills_webapp_testing_license_apache_2_0 [INFERRED 0.95]
- **Skill-creator eval artifact schemas (evals, grading, benchmark, comparison, analysis)** — _opencode_skills_skill_creator_references_schemas_evals_json, _opencode_skills_skill_creator_references_schemas_grading_json, _opencode_skills_skill_creator_references_schemas_benchmark_json, _opencode_skills_skill_creator_references_schemas_comparison_json, _opencode_skills_skill_creator_references_schemas_analysis_json [EXTRACTED 1.00]
- **Blind comparison pipeline (comparator -> analyzer -> analysis.json)** — _opencode_skills_skill_creator_agents_comparator_blind_judging, _opencode_skills_skill_creator_agents_analyzer_posthoc_analysis, _opencode_skills_skill_creator_references_schemas_comparison_json, _opencode_skills_skill_creator_references_schemas_analysis_json [EXTRACTED 1.00]
- **Skill iteration loop (runs -> grade -> viewer -> feedback -> improve)** — _opencode_skills_skill_creator_skill_create_loop, _opencode_skills_skill_creator_skill_baseline_runs, _opencode_skills_skill_creator_skill_eval_viewer, _opencode_skills_skill_creator_skill_feedback_loop, _opencode_skills_skill_creator_skill_improvement_principles [INFERRED 0.85]
- **Extension user-facing UI surfaces (popup, settings, icon)** — _extension_public_popup_ui, _extension_public_settings_page_ui, extension_public_icons_icon_512_png, _extension_public_popup_translation_hooks [INFERRED 0.85]
- **Stats dashboard surface (page, charts, controls, favicon, backend routes)** — _express_backend_public_summary_logs_stats_page, _express_backend_public_summary_logs_stats_chartjs, _express_backend_public_summary_logs_stats_controls, express_backend_public_summary_logs_favicon_svg, _opencode_skills_request_logging_skill_dashboard_routes [INFERRED 0.85]
- **Settings source-mode controls (UI, conditional sections, save gating, three AI sources)** — _extension_public_settings_page_ui, _extension_public_settings_conditional_sections, _extension_public_settings_save_gating, readme_three_ai_sources, _opencode_skills_local_llm_settings_skill_rs_settings_schema [INFERRED 0.85]
- **Reviewer flow (embedded data -> outputs/grades -> feedback autosave -> submit all)** — _opencode_skills_skill_creator_eval_viewer_viewer_eval_review_app, _opencode_skills_skill_creator_eval_viewer_viewer_embedded_data_injection, _opencode_skills_skill_creator_eval_viewer_viewer_grades_panel, _opencode_skills_skill_creator_eval_viewer_viewer_feedback_autosave, _opencode_skills_skill_creator_eval_viewer_viewer_submit_all_reviews [INFERRED 0.85]
- **Benchmark rendering stack (tab, benchmark.json schema, analyzer notes)** — _opencode_skills_skill_creator_eval_viewer_viewer_benchmark_tab, _opencode_skills_skill_creator_references_schemas_benchmark_json, _opencode_skills_skill_creator_agents_analyzer_benchmark_notes [INFERRED 0.85]
- **Dashboard branding mark (favicon mirrors the inline header logo bars)** — express_backend_public_summary_logs_favicon_svg, _express_backend_public_summary_logs_stats_page [INFERRED 0.75]
- **Extension icon family (same robot mascot artwork at 32/64/128/512px)** — extension_public_icons_icon_32_png, extension_public_icons_icon_64_png, extension_public_icons_icon_128_png, extension_public_icons_icon_512_png [INFERRED 0.95]
- **Chrome/Firefox store screenshot set (settings, popup, three summary demos)** — extension_public_store_screenshots_settingpage_png, extension_public_store_screenshots_popup_png, extension_public_store_screenshots_summary_01_png, extension_public_store_screenshots_summary_02_png, extension_public_store_screenshots_summary_03_png [INFERRED 0.85]

## Communities (43 total, 25 thin omitted)

### Community 0 - "Python Utility Scripts"
Cohesion: 0.06
Nodes (23): _kill_port(), main(), aggregate_results(), calculate_stats(), generate_benchmark(), generate_markdown(), load_run_results(), main() (+15 more)

### Community 1 - "Extension Core Flow"
Cohesion: 0.06
Nodes (60): Shared language tables (shared/languages.ts), End-to-end summarize flow, Button state cycle: idle / loading / done (never disabled), Cancel paths: click/Enter, URL change, tab close, cancelInFlight(), cancelStaleCall(), fetchSummary(), inject() (+52 more)

### Community 2 - "Settings Form Logic"
Cohesion: 0.07
Nodes (54): apiKeyInput, applySlot(), CONNECTION_FIELDS, connectionKey(), currentKey(), endpointBaseCfg(), endpointInput, fetchModelIds() (+46 more)

### Community 3 - "Request Log Dashboard"
Cohesion: 0.07
Nodes (52): Chart.js + chartjs-plugin-datalabels loaded from CDN render the usage/status/provider charts; behavior wired by script.js, Dashboard controls: Refresh, Clear logs, Raw JSON link to /latest-requests, and range buttons for 24h/7d/30d/90d windows, Request Log Dashboard page: KPIs, top browsers, usage chart with 24h/7d/30d/90d UTC ranges, status mix, provider split, top subreddits/IPs, sortable latest-requests table, Render deployment with trust proxy 1, Rolling request log + daily quotas, Dashboard routes (/summary-logs, /summary-logs/data, /latest-requests) + getStats(), Quota system: 5/min rate limit, 50/IP/day, 100/server/day with rollback, 500-entry request-log ring buffer persisted to data/request-log.json (+44 more)

### Community 4 - "Backend Dependencies"
Cohesion: 0.07
Nodes (36): author, dependencies, @anthropic-ai/sdk@^0.102.0, cors@^2.8.6, dotenv@^17.4.2, express@^5.2.1, express-rate-limit@^8.5.2, @google/genai@^2.10.0 (+28 more)

### Community 5 - "Extension Build Scripts"
Cohesion: 0.07
Nodes (28): iconPaths, languagesJs, languagesTs, manifest, author, description, devDependencies, tailwindcss@^4.3.2 (+20 more)

### Community 6 - "Skill Eval Agents"
Cohesion: 0.09
Nodes (20): Benchmark analysis: surface non-discriminating assertions, variance, time/token tradeoffs, Post-hoc analyzer: unblind comparison, winner strengths vs loser weaknesses, Blind comparator: judge outputs A/B without knowing the skill, Grader: PASS/FAIL verdicts with cited evidence, no partial credit, Benchmark tab: mean±stddev summary table with deltas, per-eval breakdown with averages, assertion matrix, and analysis notes from benchmark.json, Config badge derived from run id: with_skill/new_skill vs without_skill/old_skill baseline coloring, Eval Review single-page app: Outputs and Benchmark tabs, per-run prompt/outputs/grades/feedback, arrow-key and button navigation, progress counter, Debounced auto-save POSTs reviews to /api/feedback with status in_progress; empty textarea deletes the run's entry (+12 more)

### Community 7 - "Dashboard Charts Script"
Cohesion: 0.14
Nodes (27): CHART_FONT, charts, escape(), fetchJson(), fillTable(), fmtDate(), fmtTime(), lastEntries (+19 more)

### Community 8 - "Extension UI Pages"
Cohesion: 0.10
Nodes (22): Declared known limitations: backend sleeps after 15-20 min idle, media content excluded, dev status with GitHub issues link, Popup UI: header with icon and v1.8.0 badge, intro text, Active on Reddit status, Settings link, donation card, footer socials, One preferred language for the button, live region, modals and summary output; the settings page itself never translates, Settings page: source select (cloud/api/local), conditional sections, endpoint/key/model/thinking controls, Save/Test/Reset actions, status line, language select, setup tips, footer, Save button starts disabled; settings.js enables it only after a passing Test connection (or in Cloud mode), Setup tips panel: Chromium pre-allows localhost/127.0.0.1/openai/anthropic; OLLAMA_ORIGINS required for Ollama; prompt includes up to 100 comments; thinking sent as reasoning_effort or think with one retry without, rs_settings v3 slot storage in chrome.storage, AI Summary button injection into Reddit post pages (+14 more)

### Community 9 - "Eval Review Server"
Cohesion: 0.12
Nodes (8): build_run(), embed_file(), find_runs(), _find_runs_recursive(), generate_html(), get_mime_type(), load_previous_iteration(), ReviewHandler

### Community 10 - "Summarize Prompt Services"
Cohesion: 0.21
Nodes (13): PROVIDERS, SummarizerFn, client, summarize(), ai, summarize(), client, extractJson() (+5 more)

### Community 11 - "Local LLM Pipeline"
Cohesion: 0.26
Nodes (14): rs_settings v3 per-source slot schema, buildRequest(), callOnce(), endpointBase(), extractJson(), hasHostAccess(), kindOf(), LlmSettings (+6 more)

### Community 12 - "Skill Packager Script"
Cohesion: 0.19
Nodes (4): main(), package_skill(), should_exclude(), validate_skill()

### Community 13 - "TypeScript Compiler Options"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, lib, module, moduleResolution, paths, strict, target (+4 more)

### Community 14 - "Extension Package Config"
Cohesion: 0.18
Nodes (12): dependencies, google-translate-api-x@^10.7.3, devDependencies, concurrently@^10.0.3, name, private, scripts, dev:all (+4 more)

### Community 15 - "Project TypeScript Config"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, module, outDir, paths, rootDir, skipLibCheck, strict (+3 more)

### Community 16 - "Eval Set Review Tool"
Cohesion: 0.50
Nodes (3): Export Eval Set: downloads curated queries as eval_set.json via a Blob download, Eval Set Review page: editable trigger-query table grouped into Should Trigger / Should NOT Trigger with toggles, add/delete rows, and live counts, Description optimization loop (trigger eval queries, train/test split)

### Community 18 - "Apache 2.0 Licenses"
Cohesion: 1.00
Nodes (3): Apache License 2.0 terms for the frontend-design skill, Apache License 2.0 + Anthropic copyright appendix for skill-creator, Apache License 2.0 + Anthropic copyright appendix for webapp-testing

## Knowledge Gaps
- **29 isolated node(s):** `Two npm workspaces (extension + express-backend)`, `'- PreYem' author comment convention`, `Known unfixed security findings (XFF spoofable, unbounded title, write-queue)`, `No personal data collected`, `Data sent on AI Summary click (subreddit, title, body, comments, OP handle, permalink)` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 224 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Settings page: source select (cloud/api/local), conditional sections, endpoint/key/model/thinking controls, Save/Test/Reset actions, status line, language select, setup tips, footer` connect `Extension UI Pages` to `Extension Core Flow`, `Settings Form Logic`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `showModal()` (e.g. with `closeModal()` and `onModalKeyDown()`) actually correct?**
  _`showModal()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Two npm workspaces (extension + express-backend)`, `'- PreYem' author comment convention`, `Known unfixed security findings (XFF spoofable, unbounded title, write-queue)` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Python Utility Scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.057942057942057944 - nodes in this community are weakly interconnected._
- **Why does `sanitizeLang()` connect `Extension Core Flow` to `Summarize Prompt Services`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Extension Core Flow` be split into smaller, more focused modules?**
  _Cohesion score 0.0627027027027027 - nodes in this community are weakly interconnected._
- **Why does `SummarizeResponse` connect `Summarize Prompt Services` to `Extension Core Flow`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._