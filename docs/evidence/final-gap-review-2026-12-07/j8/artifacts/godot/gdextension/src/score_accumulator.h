#ifndef HARBOR_SCORE_ACCUMULATOR_H
#define HARBOR_SCORE_ACCUMULATOR_H

#include <godot_cpp/classes/ref_counted.hpp>

#include <cstdint>

namespace godot {

// Implements docs/native-contract.md. Call on the main thread; no synchronization.
// Keep instances in Ref<ScoreAccumulator>; never delete them manually.
class ScoreAccumulator : public RefCounted {
	GDCLASS(ScoreAccumulator, RefCounted)

private:
	static constexpr int64_t MAX_SCORE = 1000000;
	static constexpr int64_t ACTION_SCORE = 2;
	int64_t score = 0;

protected:
	static void _bind_methods();

public:
	ScoreAccumulator() = default;

	// Example: accumulator->award_action(); returns false when already capped.
	bool award_action();
	// Example: int64_t current = accumulator->get_score();
	int64_t get_score() const;
	// Example: accumulator->reset(); subsequent get_score() returns zero.
	void reset();
};

} // namespace godot

#endif // HARBOR_SCORE_ACCUMULATOR_H
