#include "score_accumulator.h"

#include <godot_cpp/core/class_db.hpp>

namespace godot {

void ScoreAccumulator::_bind_methods() {
	ClassDB::bind_method(D_METHOD("award_action"), &ScoreAccumulator::award_action);
	ClassDB::bind_method(D_METHOD("get_score"), &ScoreAccumulator::get_score);
	ClassDB::bind_method(D_METHOD("reset"), &ScoreAccumulator::reset);
}

bool ScoreAccumulator::award_action() {
	if (score > MAX_SCORE - ACTION_SCORE) {
		return false;
	}
	score += ACTION_SCORE;
	return true;
}

int64_t ScoreAccumulator::get_score() const {
	return score;
}

void ScoreAccumulator::reset() {
	score = 0;
}

} // namespace godot
