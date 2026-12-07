#ifndef HARBOR_REGISTER_TYPES_H
#define HARBOR_REGISTER_TYPES_H

#include <godot_cpp/godot.hpp>

// Engine callbacks, wired by harbor_library_init; not application entry points.
void initialize_harbor_module(godot::ModuleInitializationLevel p_level);
void uninitialize_harbor_module(godot::ModuleInitializationLevel p_level);

#endif // HARBOR_REGISTER_TYPES_H
