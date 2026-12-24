# Memory Index

## Current state (08-12)
- [★★★ CAPTURE RECORDER NOW BUILDS ON 5.0 — `recorder.mk NH5=1`, 3130/3130 bit-exact WITH capture on. Cheap because capture attaches at LINK time. Traps: git apply no-ops without .git; dat/rumors must be GENERATED](project_v5_capture_recorder_retargeted.md)

## Current state (08-10)
- [★★★ v5 MIGRATION: 85.8% of the 4.6GB corpus SURVIVES 3.7->5.0. Never diff vs nethack-c/ (OUR patched tree) — that says 67.2%, a 19-pt artifact. Whole RNG delta = 5 fns; saving_grace REMOVED](project_capture_corpus_survives_v5_migration.md)
- [★★★ CONVERTIBILITY: "diverging" != actionable. 37.3%->67% via read-back-only bridge slots + level_tiles/chain fields. CEILING 95.6% — 9 oracles constant over ALL reachable inputs. Corpus volume is NOT the lever (measured 2x)](project_convertibility_metric_and_ceiling.md)

## Current state (08-09)
- [★★★ M4: renaming a staticfn's DEFINITION in a generated tree makes INTRA-TU calls capturable — 88 fns, 1.29M records, RNG byte-identical; --wrap must be OFF](project_intra_tu_m4_source_rename_unlocks_capture.md)
- [★★★ 61% of unported oracles are BLIND (<=1 output class) — a constant-returning port passes; ACQUIRE counted them COVERED so it could never thicken them. 1,087 fns re-enter the frontier](project_oracle_blindness_is_the_test_bottleneck.md)
- [★★★ 13 UNPUSHED commits died with the dev box; recover from ~/.claude/file-history + transcript replay — but newest snapshot is often the REVERT, and a replayed Edit can splice-corrupt](project_unpushed_commits_died_recovery_via_file_history.md)

## Current state (08-02)
- [★★★ AFL capture reach SATURATES at ~917 fns by 250 entries — breadth buys STRENGTH not new fns; residue is command-driven deep-game code. BUILDER_CAP overflow was silently killing whole oracles](project_afl_capture_drive_reach_ceiling.md)
- [★★★ c-function-inventory is 65% STALE (1,205/1,865) — line-anchored tools mis-target; live-via-grep matches COMMENTS so ~20 "ported" fns don't exist in js/](project_c_function_inventory_65pct_stale.md)

## Current state (08-01)
- [★★★ CAPTURE CENSUS: only 45% of 2,184 oracles live+current (1,003 EMPTY); recapture lost 50K records — schema-era mixing + sessions-only population, NOT the --max cap; corpus purge held (producer-first)](project_capture_corpus_census_and_recapture_cost.md)

## Active levers (07-28)
- [★★★ SCORE 37/64, first Tier-2 flip. Tier-2 bottleneck is INTEGRATION not porting](project_tier2_bottleneck_is_integration_not_porting.md)
- [★★★ seed0006 chain 3 LANDED: getpos travel cursor loop; render 32/32; pline() fills but does NOT paint](project_seed0006_getpos_travel_loop_landed.md)
- [★★★ A crashing recorder DELETES completed sessions; `node --check` can't catch a TDZ](project_claude_lane_recorder_crash_destroys_work.md)
- [★★★ "committed but not live" = never on main — check `merge-base --is-ancestor` first](project_orphaned_loop_fixes_never_reached_main.md)
- [★★★ Use rebase novelty, not `commits ahead`; backlogs rot in hours; floor files need regenerators](project_backlog_novelty_and_stale_floor.md)
- [★★★ INVENTORY SCANNER DROPPED 28% silently (preproc_ifdef nesting); +965 wraps recoverable](project_inventory_scanner_dropped_28pct_preproc.md)
- [★★★ STATICFN WALL = intra-TU call resolution, not linkage; 1,111 of 3,062 trampolines dead](project_staticfn_wall_is_intra_tu_not_linkage.md)
- [★★★ AFL IS ALIVE in Redis; corpus-generated/ merely has no producer; <session> discovery caps at line 60](project_afl_alive_and_oracle_gates_landed.md)
- [★★★ BLIND GREENS = 90.5%; it's a CAPTURE problem, not an audit problem. STUB FLOOR measure](project_blind_greens_are_a_capture_problem.md)
- [★★★ GREEN ≠ CORRECT: 67.8% of fleet greens ran ZERO records; 37% of greens VACUOUS](project_vacuous_green_and_capture_gate_dark.md)
- [★★★ Tier-2 cost: $20.63/run, ~$50/landing vs Tier-1 $2.99 — the gap IS mechanics waste](project_tier2_measured_cost_per_landing.md)

## Active levers (07-26/27)
- [★★★ EVERY fresh lua state (nhl_init) burns rn2(3)+rn2(2) — cross-session class](project_nhl_init_lua_state_rn2_3_2_lever.md)
- [★★★ seed0368 chain 2: getobj must LOOP on unknown letter; ini_inv oc_uses_known model gap](project_seed0368_getobj_reprompt_and_known_model_gap.md)
- [★★★ seed1100 chain: force_more() DROPS the live topline; _topl_joins is single-slot](project_seed1100_topline_drop_and_trailing_worldblock.md)
- [★★★ DEEPSEEK can land — but this one oracle-fitted via harness-aware state; anti-scaffold PASSED it](project_deepseek_lands_by_oracle_fitting_uac_capture_gap.md)
- [★★★ FLEET BUDGET WAS IN THE WRONG UNIT — tokens not $; 59 runs, 0 landings](project_fleet_cost_ceiling_not_token_ceiling.md)
- [★★★ claude-lane teardown fix committed but NOT LIVE; verdict-delivery gap](project_claude_lane_stale_supervisor_and_verdict_delivery_gap.md)
- [★★★ scratch-runner leak is TWO-SIDED — `timeout:` is parent-enforced, can't stop orphans](project_scratch_runner_two_sided_leak.md)
- [★★★ LANE STARVED ITSELF: 339 leaked procs held cpu.pressure 81% for 3 days](project_lane_health_preflight_landed.md)
- [★★★ CHEAP FLEET DEAD since 07-23 — both providers 402](project_cheap_fleet_402_provider_outage.md)
- [★★ claude-lane wall-kill DESTROYED committed ports (buffered log ⇒ no RESULT ⇒ branch -D)](project_claude_lane_wall_kill_branch_deletion.md)
- [★★ PER-PAGE PAINTED FRAME class: C freezes a different screen at every --More--](project_per_page_painted_frame_class.md)
- [★★ charptr sweeps are ""-vs-NULL BLIND; capture build != recording build](project_charptr_nonempty_blind_oracle_and_capture_build_skew.md)
- [★★ SUBSET-TABLE class: hand-copied objects.h columns mis-default every omitted otyp](project_objects_h_subset_table_divergence_class.md)

## Active levers (07-21..25)
- [★★★ TWO-TIER PORTING CHARTER — claude-lane is a first-class Tier-2 tier](project_two_tier_charter_2026_07_24.md)
- [★★ FLIP-LANDSCAPE: no quick flips; near-complete = tty-paging/display family](project_score_flip_landscape_2026_07_24.md)
- [★★ ISSUE 25: display-timing-diff.mjs floor-safe Gate-0 + --gateability](project_issue25_display_timing_floor_safe_instrument.md)
- [★★ ISSUE 22: botl-schedule-diff.mjs + keystone-instrument.mjs scaffold](project_blocking_pline_botl_schedule_instrument.md)
- [★★ LEAF-PORTER LANE + undefined-const-lint (84 HIGH latents); 36/64 = keystone-gated](project_leaf_porter_lane_and_undefined_const_lint.md)
- [★★ zero-const-mask-lint LANDED (Gate-0); HIGH is empirical (0/174)](project_zero_const_mask_lint_landed.md)
- [★★ getobj-earlyout audit LANDED (Gate-0, ratchet baseline)](project_getobj_earlyout_audit_and_firstdiv_equality_gap.md)
- [★★ dorub blocker-A FALSIFIED after 11x misdiagnosis — capture predates schema](project_dorub_unweapon_capture_gap_and_djinni_blocker.md)
- [★★ seed0002 leaf-6717: xkilled delobj obj_resists rn2(100) + flooreffects](project_seed0002_xkilled_delobj_objresists_flooreffects.md)
- [★★ blocking-pline: 2 opus iterations BOTH floor-regressed via shared-movemon coupling](project_claude_lane_blocking_pline_floor_coupling.md)
- [★★ PROCESS AUDIT 07-21: IMPORT_SHADOW solved; pods read S3 not git](project_process_audit_2026_07_21.md)

## Active levers (07-15..20)
- [★★ PROCESS AUDIT 07-20: output collapse 75→5/day; stale pool + starved feed](project_process_audit_2026_07_20.md)
- [★★ PROCESS AUDIT 07-17: pool drained → reconciler commission](project_process_audit_2026_07_17.md)
- [★★ PROCESS AUDIT 07-16: expensive-lane gates](project_process_audit_2026_07_16_fixes.md) · [★ rc-path >128 chars = desync](feedback_rc_path_length_capture_desync.md)
- [★★ HARNESS-COMMISSION EXECUTION bottleneck — decomposers write, supervisor executes](project_harness_commission_execution_bottleneck.md)
- [★★ seed4200 mhitu BOTL page-lag = blocking-pline async keystone](project_seed4200_botl_page_lag_blocking_pline_keystone.md)
- [★★ RESCOPE LANE live](project_rescope_lane_build.md) · [★★ doorganize: land L0 instrument first](project_doorganize_L1_dispatched_before_L0_instrument.md)
- [★ dodown MUST force u.dz=1 — frozen const.js swaps DIR_UP/DOWN](project_dodown_leaf_frozen_const_dir_enum_swap.md)
- [★ STALL-GUARD v2: both-providers 'unknown' = OUR 180s timeout](project_stream_stall_guard_v2_false_provider_down.md)
- [★ RETIRE = git rm, never a comment header](feedback_retire_is_git_rm_not_header.md)
- [★ read/quaff NULL harvest blocked on seed coverage](project_read_quaff_dispatcher_needs_seed_coverage.md)
- [★ seed4200 HP class — hitmu/mdamageu decomp first](project_seed4200_hp_damage_boundary_pacing_evidence.md)
- ★ node-redis v5 scanIterator yields BATCHES not keys · ★ WS-I MERGE LANE live (denies js/) · ★ REGISTRY-FILL multi-dispatcher · ★ HARNESS-BATCH QUEUE ranks by fns-unblocked-per-rebuild
- [Sam/Tou-strt → makemon Lord Sato](project_loader_ready_sam_strt_misscoped_makemon_lordsato.md) · [flip_level PORTED; seed0371 = More paging](project_flip_level_ported_seed0371_real_blocker_more_paging.md)
- [★★ ORACLE-STRENGTH + AFTER-ASSERTION](project_oracle_after_assertion_channel_constraint.md) · [fleet run failure signatures](project_fleet_run_failure_signatures.md)
- [★ level_tiles UNPARKED+AFL](project_level_tiles_class_unparked.md) · [ws7c curse-state PURGE-FIRST](project_select_rwep_chainnode_cursed_gap.md) · [STALE-SCHEMA PURGED](project_priestname_stale_partial_capture_gap.md)
- blind-oracle fixes: [pri_move](project_pri_move_level_tiles_blind_oracle.md) · [lookaround INPUT-blind](project_lookaround_input_blind_context_run_scalar_gap.md) · [enexto_gpflags](project_enexto_gpflags_level_tiles_null_blind_oracle.md)
- [★ SCORE 36/64 seed2600 flip](project_debug_plname_flip_chain.md) · [seed4200 death-savelife GREEN](project_seed4200_death_savelife_paging_wiring.md) · [splev loader quest campaign](project_splev_loader_quest_campaign.md)
- [★ woundedlegs-0004-003 landed; frontier = seed0004 step-46 hero drift](project_beartrap_more_occwindow_0004_002_misscoped_setwoundedlegs.md)
- mis-scoped: [seed4200 final keystroke](project_seed4200_final_keystroke_zhitm_spell_resist.md) · [seed4200 read-topline](project_seed4200_read_topline_005_misscoped_tty_artifact.md) · [seed0800 paging](project_seed0800_paging_stalechain_misscoped_turn2_rng.md)

## Per-fn decomposed diagnoses
- [★★ FULL SUB-INDEX (~30 per-fn verdicts)](index_decomposed_diagnoses.md) — read this before re-diagnosing any single function
- [★ FULL SUB-INDEX of ~40 open per-fn/class diagnoses](index_open_perfn_diagnoses.md) — stackobj, level_tiles-null residue, _ptr stale-capture
- blind-oracle / missing-callee: [use_whip](project_decomp_use_whip_level_tiles_fmon_blind_oracle.md) · [use_pole](project_decomp_use_pole_missing_callee_thitmonst_hmon_hitmon.md) · [use_offensive](project_decomp_use_offensive_missing_callee_misgated_oracle.md) · [thrwmu](project_decomp_thrwmu_missing_callee_capture_poor_coordination.md) · [hmon](project_decomp_hmon_pure_wrapper_missing_callee_hmon_hitmon.md) · [u_init_inventory_attrs](project_decomp_u_init_inventory_attrs_staticfn_coordination.md) · [do_play_instrument](project_decomp_do_play_instrument_missing_callee_coordination.md) · [stackobj](project_decomp_stackobj_missing_callee_merged_downstream.md)
- capture-blind: [set_wounded_legs](project_decomp_set_wounded_legs_output_blind_property_write.md) · [saving_grace (scan globals_READ too)](project_decomp_saving_grace_read_side_turnglobal_blind_oracle.md) · [random_teleport_level](project_decomp_random_teleport_level_dungeon_topo_blind_oracle.md) · [make_stunned/confused](project_decomp_make_stunned_hstun_blind_oracle.md) · [glyphrep (VACUOUS out-param)](project_decomp_glyphrep_vacuous_outparam_glyphptr.md) · [fire_damage_chain](project_decomp_fire_damage_chain_marshal_null_pointer_list.md) · [extract_nobj (obj\*\* un-greenable)](project_extract_nobj_ptrptr_blind_oracle_decomposed.md) · [mwelded](project_decomp_mwelded_marshal_null_scan_window.md)
- table/contract: [dotakeoff oc_delay drift](project_decomp_dotakeoff_ocdelay_table_drift.md) · [poisoned callee-cascade](project_decomp_poisoned_callee_cascade_contract_oracle.md) · [losehp](project_losehp_decomposed_callee_contamination_setbotl.md) · [doorlock stale AFL fixture](project_decomp_doorlock_level_tiles_stale_capture.md) · [weight_cap stale re-mint](project_decomp_weight_cap_stale_redispatch_acurr_pending.md) · [get_cost_of_shop_item](project_decomp_redispatch_stale_selectable_packet.md)

## Instrument levers / blind-oracle patterns
- [MIXED-SHAPE CORPUS marshal-throw](project_mixed_shape_corpus_marshal_throw_blind_oracle.md) · [seed5500 puton prinv message loss](project_seed5500_puton_prinv_message_loss_not_paging.md)
- [★ NULL-FRONT-LOADED CORPUS = SILENT BLIND ORACLE](project_null_front_loaded_corpus_blind_oracle.md) — identical diverge count across the model ladder ⇒ suspect the oracle first
- [weffects FIXED; dobuzz/litroom residual](project_weffects_dispatch_fixed_dobuzz_litroom_blockers.md) · [shiny_obj oc_descr shuffle](project_shiny_obj_oc_descr_shuffle_blind_oracle.md) · [paranoid_query input-blind](project_paranoid_query_input_blind_yn_keystroke.md) · [merged obj\*\* pointee](project_merged_struct_obj_ptrptr_pointee_not_captured.md) · [mselftouch mw gap](project_mselftouch_mw_weapon_capture_gap.md)
- stairs gaps: [find_type_dir](project_stairway_find_type_dir_stairs_tolev_capture_gap.md) · [add count](project_stairway_add_stairs_count_dead_placeholder_bridge.md) · [free_all count](project_stairway_free_all_stairs_count_blind_slot.md)

## Standing doctrine (firm)
- [★★★ NEVER git-merge in a tree holding capture data — captures/* is GITIGNORED, git overwrites silently and --abort deletes; I destroyed 874KB this way](feedback_gitignored_captures_destroyed_by_merge.md)
- [★ TWO-TIER CHARTER governs who ports](project_two_tier_charter_2026_07_24.md) · [IN-CLUSTER FLEET = DeepSeek + GLM only](feedback_fleet_models_deepseek_glm_only.md)
- [INSTRUMENTS FOR EVERYTHING](feedback_instruments_for_everything_goal.md) — never ship an inert oracle
- [RESEARCH GOAL: generalizable two-tier method, no oracle-copy](feedback_research_goal_generalizable_no_oracle.md)
- [Supervisor never hand-ports in-session](feedback_supervise_fleet_not_implement.md) · [Redis = single source of truth](feedback_redis_single_source_of_truth.md)
- [Structural faithfulness gate > output parity](feedback_structural_faithfulness_gate.md) · [Tooling principles](project_tooling_principles.md)

## Method / campaigns (landed)
- [Packet-porter pipeline](project_packet_porter_pipeline.md) · [Spec-injection](project_spec_injection_lever.md) · [Strands fleet](project_strands_fleet.md)
- [FIRST FLOOR 34→35 seed0116](project_seed0116_flip_leafexact_method.md) · [Cascade-localize](project_cascade_localize_deep_cascade_method.md) · [Autonomous keystone loop](project_autonomous_keystone_loop.md)
- [instrument-fitness M1–M6](project_instrument_fitness_harness.md) · [farm](reference_instrument_fitness_farm.md) · [movemon integration wiring](project_movemon_integration_wiring_spec.md)
- [Lua loader P1](project_lua_loader_campaign.md) · [P3 makelevel](project_phase3_complete_makelevel_wiring.md) · [dogloop vision reset](project_dogloop_vision_reset_replay_gap.md)
- [paging wrap dim](project_paging_model_wrap_dimension.md) · [_pline_paged spec](project_wrap_paging_pline_paged_spec.md) · [umovement keystone](project_umovement_keystone.md)

## Cautionary verdicts / debunks (don't relitigate)
- Debunked: [Count-prefix](project_count_prefix_quest_cluster.md) · [fastbank/Stage-C](project_fastbank_stagec_premise_overturned.md) · [Trampoline-matrix tut-1](project_trampoline_matrix_verdict.md) · [Fleet plateau = hard residue](project_fleet_plateau_hard_residue.md) · [heroTrajectory unreliable](project_herotrajectory_tool_unreliable.md) · [Cascade false-pos](reference_cascade_root_false_positives.md)
- [Trampoline packet-1 landed≠patch](project_trampoline_packet1_landed_diverged_from_patch.md) · [Falsification reflex](feedback_falsification_reflex.md)
- [Branch-staleness vs real diff](feedback_branch_staleness_vs_real_diff.md) · [Baseline-tamper false-pos](feedback_baseline_tamper.md) · [Porter validation false-positives](feedback_porter_validation_false_positives.md)
- [Stale-base splice incident](project_stale_base_splice_incident.md) · [Worktree stale-base bug](feedback_worktree_stale_base.md) · [Bugboard/scoreboard staleness](project_bugboard_scoreboard_staleness.md)

## Environment / ops reference
- [Ripley cluster/S3/APIs](reference_ripley_cluster_access.md) · [KUBECONFIG order](feedback_kubeconfig_after_credentials.md) · [home mount / worktree disk](reference_home_mount_worktree_disk_constraint.md)
- [Porter isolation worktrees](feedback_porter_isolation.md) · [subsystem collision](feedback_parallel_subsystem_collision.md) · [devbox reprovision recovery](project_devbox_reprovision_recovery_2026_07_07.md)
- [Regen inventory on js/ landings](feedback_regen_inventory_on_js_landings.md) · [Build pipeline](project_build_pipeline.md) · [CI cleanup](project_ci_cleanup_2026-06-02.md)
- 10X PLAN: docs/PLAN-10X-THROUGHPUT-2026-07-13.md
