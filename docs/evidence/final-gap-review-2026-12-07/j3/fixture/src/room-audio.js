(function () {
  'use strict';
  // Fixture direction/SFX: two procedural cues, routed through the existing audio adapter.
  const scoreCue = Object.freeze({ frequency: 660, duration: 0.110, waveform: 'triangle', gain: 0.10 });
  const uiCue = Object.freeze({ frequency: 440, duration: 0.080, waveform: 'sine', gain: 0.06 });

  /** Observe the two room event contracts; playCue receives a fixed cue, and disposal removes both listeners. */
  function listen(target, playCue) {
    function score(event) {
      const detail = event.detail;
      if (detail?.type === 'score_awarded' && Number.isFinite(detail.score) &&
          Number.isFinite(detail.delta) && detail.delta > 0) playCue(scoreCue);
    }
    function ui(event) {
      if (event.detail?.type === 'ui_activate') playCue(uiCue);
    }
    target.addEventListener('room:score', score);
    target.addEventListener('room:ui', ui);
    return function dispose() {
      target.removeEventListener('room:score', score);
      target.removeEventListener('room:ui', ui);
    };
  }

  window.RoomAudio = Object.freeze({ listen });
}());
