// Gameplay uses the Extension host as a namespace. Forward the original
// bindings so host sessions, hooks and type registries stay shared.
export {
    // Entity types and native object properties
    ext_types as types, ext_obj as obj, ext_mon as mon, ext_artifact as artifact,
    object_material as material, Is_box as isBox, Is_container as isContainer,

    // Event dispatch
    ext_hook as hook, ext_attack_refused as attack_refused,
    ext_monster_hook as monster_hook, ext_own_monster_hook as own_monster_hook,
    ext_object_hook as object_hook, ext_own_object_hook as own_object_hook,
    ext_pick_lock as pick_lock, ext_door as door,
    ext_door_pending as door_pending, ext_door_message as door_message,

    // Active modules and branch data
    ext_loaded as loaded, ext_stashes as stashes, ext_branch_name as branch_name,
    ext_level_id as level_id, ext_level_name as level_name, ext_level_solved as level_solved,
    ext_float_at as float_at, ext_water_name as water_name,
    ext_reflection as reflection, ext_reflections as reflections,
} from './ext_host.js';
