// Gameplay uses the Extension host as a namespace. Forward the original
// bindings so host sessions, hooks and type registries stay shared.
export * from './ext_host.js';

// Shorter names for calls already qualified by the ext namespace.
export {
    ext_types as types, ext_obj as obj, ext_mon as mon, ext_hook as hook,
    Is_box as isBox, Is_container as isContainer, ext_loaded as loaded, ext_level_id as level_id,
} from './ext_host.js';
