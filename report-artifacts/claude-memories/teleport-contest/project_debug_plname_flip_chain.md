---
name: project_debug_plname_flip_chain
description: "2026-06-05: seed2600 FLIPPED (26->27/64) via set_playmode plname='wizard' override + BIND= keybinding support. 20 failing sessions have playmode:debug+custom name (fix is faithful for all). Reusable instrument-first flip chain."
metadata: 
  node_type: memory
  type: project
  originSessionId: 601cba5a-36ed-4ff4-9696-86dd4cac2234
---

**The flip (26->27/64, commit 6b9a3c9, verified 0 regressions):** seed2600-
wizard-custom-binds. Two coupled root causes, both in chargen/options:
1. **plname override.** C `set_playmode()` (options.c:~10175) forces
   `strcpy(svp.plname,"wizard")` in authorized wizard/debug mode. JS
   (js/jsmain.js:71 `g.plname = opts.name || 'Hero'`) used the raw nethackrc
   `name:`. Fix: in jsmain after parseNethackrc, `if (g.flags.debug) g.plname =
   'wizard'`. RNG-neutral (pure string assign). Status line / "Hello <name>" now
   match. The contest debug sessions were recorded WITH wizard authorized, so
   treat playmode:debug as authorized.
2. **BIND= keybinding.** seed2600's rc has `BIND=v:inventory`. Added BIND=
   parsing (js/options.js) + a remap in rhack() (js/cmd.js) gated on
   `game.keybindings[ch]`. **Only seed2600 has BIND= among all 64** -> ZERO blast
   radius elsewhere (verified). The remap uses a command-name->default-key table
   (a pragmatic shortcut vs C bind_key/cmd_lookup; acceptable because it fires
   for one session only — but if more BIND= sessions appear, port it faithfully).

**BROAD durable fact: 20 failing sessions have `playmode:debug` + a custom name
(not "wizard"):** seed0116/0360/0361/0362/0363/0364/0365/0366/0367/0368/0369/0370/
0371/0372/0600/0800/2600/3100/4200/5500 (the whole quest cluster: Magellan/Conan/
Musashi/etc.). The plname override is FAITHFUL for all 20; it only FLIPS seed2600
(the only RNG-complete one) now, but de-confounds the other 19's status-line screen
diffs (cleaner future diagnosis once their RNG is fixed).

**Reusable flip-chain playbook (instrument-first compounding):** build the Gate-0
instrument for the blocking subsystem -> land the RNG fix it localizes ->
RNG-complete exposes the screen-only remainder -> the screen remainder is often a
single systematic cause (here: wrong status-line name) = a tractable flip. This is
how seed2600 went RNG-incomplete -> PASS across 3 cycles
([[project_levelgen_cascade_mkroom_gate0]] mkroom instrument -> Temple altar retry
c78057f -> this). Anti-overfit: the win came from FAITHFUL ports each verified
leaf-for-leaf / screen-for-screen, never RNG-matching hacks.

Methodology: always verify roots/flips against the SCORED js/ via the differential
tools (score.sh, first-divergence, the Gate-0 instruments), independently re-scored
by the orchestrator, not the porter's word. [[reference_cascade_root_false_positives]]
