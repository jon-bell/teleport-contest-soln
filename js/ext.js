// Gameplay uses the Extension host as a namespace. Forward the original
// bindings so host sessions, hooks and type registries stay shared.
export * from './ext_host.js';

// Shorter names for calls already qualified by the ext namespace.
export {
    ext_types as types, ext_obj as obj, ext_mon as mon, ext_artifact as artifact,
    object_material as material, Is_box as isBox, Is_container as isContainer,
    ext_hook as hook, ext_attack_refused as attack_refused,
    ext_object_hook as object_hook, ext_own_object_hook as own_object_hook,
    ext_loaded as loaded, ext_restore as restore, ext_branch as branch, ext_level_id as level_id, ext_float_at as float_at,
} from './ext_host.js';
