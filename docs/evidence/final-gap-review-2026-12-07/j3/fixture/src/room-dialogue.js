(function () {
  'use strict';
  // Exact keyed paths from design/narrative/dialogue/courier-room.md; no copy/rewards.
  const prefix = 'dialogue.courier_room.';

  /** Create the game-owned model. canProgress guards active play; onChange receives
   * a frozen detached snapshot only after a committed transition. No DOM/audio ownership. */
  function create({ canProgress, onChange }) {
    let phase = 'inactive', choice = null;

    /** Return a fresh frozen record and choice array; callers cannot mutate model truth. */
    function snapshot() {
      const messageKey = phase === 'choice' ? prefix + 'mira.received'
        : phase === 'response' ? prefix + 'ren.' + choice
        : phase === 'close' ? prefix + 'mira.close' : null;
      return Object.freeze({ active: phase !== 'inactive', phase, messageKey,
        speaker: phase === 'inactive' ? null : phase === 'response' ? 'Ren' : 'Mira',
        choiceKeys: Object.freeze(phase === 'choice'
          ? [prefix + 'choice.help', prefix + 'choice.reassure'] : []),
      });
    }

    function acknowledge(accepted) {
      const current = snapshot();
      if (accepted) onChange(current);
      return Object.freeze({ accepted, snapshot: current });
    }

    /** Handle explicit open/select/advance/dismiss. Invalid/no-op requests reject;
     * only dismiss can change dialogue outside active play, including during pause. */
    function request(input) {
      if (!input || typeof input !== 'object' || Array.isArray(input) ||
          !Object.hasOwn(input, 'action') ||
          Reflect.ownKeys(input).some(key => key !== 'action' && key !== 'choice')) return acknowledge(false);
      const { action } = input;
      if (action === 'select') {
        if (!Object.hasOwn(input, 'choice') || !['help', 'reassure'].includes(input.choice)) return acknowledge(false);
      } else if (Object.hasOwn(input, 'choice')) return acknowledge(false);
      if (action !== 'dismiss' && !canProgress()) return acknowledge(false);

      // Legal transitions: inactive+open→choice; choice+select→response;
      // response+advance→close; close+advance→inactive; any active+dismiss→inactive.
      if (action === 'open' && phase === 'inactive') phase = 'choice';
      else if (action === 'select' && phase === 'choice') { choice = input.choice; phase = 'response'; }
      else if (action === 'advance' && phase === 'response') phase = 'close';
      else if ((action === 'advance' && phase === 'close') || (action === 'dismiss' && phase !== 'inactive')) {
        phase = 'inactive'; choice = null;
      } else return acknowledge(false);
      return acknowledge(true);
    }

    /** Game-internal run reset: clear an active dialogue and notify once; inactive is a no-op. */
    function reset() { return request({ action: 'dismiss' }); }
    return Object.freeze({ snapshot, request, reset });
  }

  window.RoomDialogue = Object.freeze({ create });
}());
