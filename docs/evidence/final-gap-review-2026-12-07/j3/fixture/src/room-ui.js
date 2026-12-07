(function () {
  'use strict';
  /** Standard mapping only; first observation/reconnection establishes a held-state baseline. */
  function createPadReader() {
    const previous = new Map(), order = [9, 1, 12, 13, 14, 15, 0];
    function read(pads) {
      const connected = new Set(), edges = [];
      for (const pad of pads || []) {
        if (!pad || pad.connected === false || pad.mapping !== 'standard') continue;
        connected.add(pad.index);
        const held = pad.buttons.map(button => button.pressed), before = previous.get(pad.index);
        if (before) for (const index of order) if (held[index] && !before[index]) edges.push(index);
        previous.set(pad.index, held);
      }
      for (const index of previous.keys()) if (!connected.has(index)) previous.delete(index);
      return edges;
    }
    read.reset = () => previous.clear();
    return read;
  }

  /** Mount a presentation-only DOM adapter. Game/audio remain authoritative. */
  function mount({ i18n, game = window.game, dialogue = window.roomDialogue, audio = window.roomAudio, onGesture = () => {} }) {
    const root = document.createElement('div'); root.id = 'room-hud';
    const canvas = document.getElementById('game'); canvas.tabIndex = -1;
    const nodes = {}, held = new Set(), pads = createPadReader(), invalid = new Set();
    let lastScene = null, lastPhase = 'inactive', priorFocus = canvas, pendingPause = null, pendingDialogue = null, frame, disposed = false, suppressGame = false, gameRequested = false;
    const sample = read => { try { return read(); } catch { return undefined; } };
    const sceneSnapshot = () => sample(() => dialogue.snapshot());
    function element(id, tag = 'div') {
      const node = document.createElement(tag); node.id = 'hud-' + id; node.className = 'hud-panel hud-' + id;
      node.dataset.widget = id; root.append(node); nodes[id] = node; return node;
    }
    const health = element('health'), icon = document.createElement('img'), healthText = document.createElement('span');
    icon.src = new URL('../assets/art/icons/ui_health.svg', document.baseURI).href; icon.alt = '';
    health.append(icon, healthText);
    const score = element('score'), scoreText = document.createElement('span'), hint = document.createElement('span');
    scoreText.className = 'hud-score-value hud-reading'; hint.className = 'hud-hint'; score.append(scoreText, hint);
    const objective = element('objective'); objective.classList.add('hud-reading');
    const line = element('dialogue'); line.classList.add('hud-reading'); line.tabIndex = 0; line.setAttribute('role', 'button');
    element('help', 'button'); element('reassure', 'button'); element('pause', 'button'); element('mute', 'button');
    document.body.append(root);
    function put(node, value) { if (node.textContent !== value) node.textContent = value; }
    function cue(action, origin) {
      window.dispatchEvent(new CustomEvent('room:ui', { detail: { type: 'ui_activate', action, origin } }));
    }
    function diagnose(field, unavailable) {
      if (unavailable && !invalid.has(field)) {
        invalid.add(field);
        window.dispatchEvent(new CustomEvent('room:ui-diagnostic', { detail: { code: 'UI_INVALID_SNAPSHOT', field } }));
      } else if (!unavailable) invalid.delete(field);
    }
    function targets() {
      return [scoreText, objective, line, nodes.help, nodes.reassure, nodes.pause, nodes.mute]
        .filter(node => node.tabIndex >= 0 && !node.hidden && !node.disabled && !root.hidden && !node.closest('[hidden]'));
    }
    function playFocus() { return document.activeElement === canvas || document.activeElement === document.body; }
    function focusPlay() { canvas.focus({ preventScroll: true }); }
    function render() {
      const scene = game.scene, state = game.state, snapshot = sceneSnapshot() || { active: false, phase: 'inactive', choiceKeys: [] }, paused = scene === 'pause';
      const loading = i18n.text('ui.hud.loading'), waiting = i18n.pending;
      root.hidden = scene !== 'play' && !paused;
      window.roomUIActive = !root.hidden;
      canvas.setAttribute('aria-label', i18n.text('ui.hud.action_hint'));
      const unavailable = '! ' + i18n.text('ui.hud.unavailable');
      diagnose('health', !waiting && state !== undefined && !Number.isInteger(state?.health));
      diagnose('score', !waiting && state !== undefined && !(Number.isInteger(state?.score) && state.score >= 0));
      put(healthText, waiting || state === undefined ? loading : Number.isInteger(state?.health) ? i18n.text('ui.hud.health_label', { health: state.health }) : unavailable);
      put(scoreText, waiting || state === undefined ? loading : Number.isInteger(state?.score) && state.score >= 0 ? i18n.text('ui.hud.score_label', { score: state.score }) : unavailable);
      put(hint, waiting ? loading : i18n.text('ui.hud.action_hint')); put(objective, waiting ? loading : i18n.text('ui.hud.objective_label'));
      const pauseUnavailable = typeof game.press !== 'function';
      diagnose('pause', !waiting && pauseUnavailable);
      put(nodes.pause, waiting ? loading : pauseUnavailable ? unavailable : i18n.text(paused ? 'ui.actions.resume' : 'ui.actions.pause'));
      nodes.pause.disabled = !!pendingPause || waiting || pauseUnavailable;
      const muted = sample(() => audio.getMuted());
      diagnose('audio', !waiting && (typeof muted !== 'boolean' || typeof audio?.setMuted !== 'function'));
      put(nodes.mute, waiting ? loading : typeof muted === 'boolean' ? i18n.text(muted ? 'ui.actions.unmute' : 'ui.actions.mute') : unavailable);
      nodes.mute.disabled = waiting || typeof muted !== 'boolean' || typeof audio?.setMuted !== 'function';
      nodes.mute.setAttribute('aria-pressed', String(muted));
      line.hidden = !snapshot.active;
      put(line, snapshot.active ? waiting ? loading : snapshot.speaker && snapshot.messageKey ? snapshot.speaker + ': ' + i18n.text(snapshot.messageKey) : unavailable : '');
      line.tabIndex = snapshot.active && snapshot.phase !== 'choice' && !paused && !waiting ? 0 : -1;
      line.setAttribute('aria-disabled', String(paused || waiting || snapshot.phase === 'choice'));
      for (const [id, choice] of [['help', 0], ['reassure', 1]]) {
        nodes[id].hidden = snapshot.phase !== 'choice'; nodes[id].disabled = paused || waiting || !snapshot.choiceKeys?.[choice];
        put(nodes[id], waiting ? loading : snapshot.choiceKeys?.[choice] ? i18n.text(snapshot.choiceKeys[choice]) : unavailable);
      }
      scoreText.tabIndex = scoreText.scrollWidth > scoreText.clientWidth + 1 ? 0 : -1;
      objective.tabIndex = objective.scrollWidth > objective.clientWidth + 1 ? 0 : -1;
      if (pendingPause && scene === pendingPause.expected) {
        const action = paused ? 'pause' : 'resume', origin = pendingPause.origin;
        pendingPause = null; nodes.pause.disabled = false;
        if (paused) nodes.pause.focus({ preventScroll: true });
        else if (priorFocus?.isConnected && !priorFocus.disabled && !priorFocus.hidden) priorFocus.focus({ preventScroll: true });
        else focusPlay();
        cue(action, origin);
      } else if (scene !== lastScene && paused) {
        priorFocus = document.activeElement; nodes.pause.focus({ preventScroll: true });
      }
      if (snapshot.phase !== lastPhase && !root.hidden) {
        if (snapshot.phase === 'choice' && !paused) nodes.help.focus({ preventScroll: true });
        else if (snapshot.active && !paused) line.focus({ preventScroll: true });
        else if (!snapshot.active && lastPhase !== 'inactive') focusPlay();
      }
      lastScene = scene; lastPhase = snapshot.phase;
    }
    function pause(origin) {
      if (pendingPause || root.hidden || nodes.pause.disabled) return;
      suppressGame = true;
      gameRequested = false; pendingDialogue = null;
      if (game.scene === 'play') priorFocus = document.activeElement;
      pendingPause = { expected: game.scene === 'pause' ? 'play' : 'pause', origin };
      game.press('Escape'); render();
    }
    function activate(id, origin) {
      if (root.hidden || i18n.pending || nodes[id]?.disabled) return;
      if (id === 'pause') { pause(origin); return; }
      if (id === 'mute') {
        const next = !audio.getMuted(); audio.setMuted(next); render();
        if (audio.getMuted() === next) cue(next ? 'mute' : 'unmute', origin);
        return;
      }
      if (game.scene === 'pause') return;
      const request = id === 'help' || id === 'reassure' ? { action: 'select', choice: id }
        : id === 'dialogue' ? { action: 'advance' } : null;
      if (!request) return;
      // Input intent only: defer progression until pause/back priority for this UI frame is known.
      if (!pendingDialogue) pendingDialogue = { request, origin, phase: sceneSnapshot()?.phase };
    }
    function back(origin) {
      if (game.scene === 'pause') { pause(origin); return; }
      suppressGame = true;
      gameRequested = false; pendingDialogue = null;
      if (sceneSnapshot()?.active) {
        const result = dialogue.request({ action: 'dismiss' }); render();
        if (result.accepted) cue('dialogue-dismiss', origin);
      } else if (origin === 'gamepad') focusPlay();
      else pause(origin);
    }
    function move(direction) {
      const list = targets(); if (!list.length) return;
      let index = list.indexOf(document.activeElement);
      if (index < 0) index = direction > 0 ? -1 : 0;
      list[(index + direction + list.length) % list.length].focus({ preventScroll: true });
    }
    function read(direction, boundary) {
      const node = document.activeElement;
      if (!root.contains(node)) return false;
      if (node === line && node.scrollHeight > node.clientHeight + 1) {
        node.scrollTop = boundary === 'start' ? 0 : boundary === 'end' ? node.scrollHeight : node.scrollTop + direction * node.clientHeight;
        return true;
      }
      if (node.scrollWidth > node.clientWidth + 1) {
        node.scrollLeft = boundary === 'start' ? 0 : boundary === 'end' ? node.scrollWidth : node.scrollLeft + direction * 32;
        return true;
      }
      return false;
    }
    function keydown(event) {
      if (root.hidden || event.ctrlKey || event.altKey || event.metaKey) return;
      const code = event.code;
      if (!['Tab', 'Enter', 'Space', 'Escape', 'KeyP', 'KeyM', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(code)) return;
      if (event.isTrusted) onGesture();
      // Capture prevents the legacy window key handler and native button Space/click duplication.
      event.preventDefault(); event.stopImmediatePropagation();
      if (event.repeat || held.has(code)) return;
      held.add(code);
      if (code === 'Tab') move(event.shiftKey ? -1 : 1);
      else if (code === 'Escape') back('keyboard');
      else if (code === 'KeyP') pause('keyboard');
      else if (code === 'KeyM') activate('mute', 'keyboard');
      else if (code === 'Enter') activate(document.activeElement.dataset?.widget, 'keyboard');
      else if (code === 'Space') {
        if (playFocus() && game.scene === 'play' && !sceneSnapshot()?.active && !pendingPause && !i18n.pending && !suppressGame) gameRequested = true;
      } else read(code === 'ArrowLeft' ? -1 : 1, code === 'Home' ? 'start' : code === 'End' ? 'end' : undefined);
    }
    const keyup = event => held.delete(event.code);
    const clear = () => { held.clear(); pads.reset(); suppressGame = true; gameRequested = false; pendingDialogue = null; };
    function click(event) {
      const node = event.target.closest('[data-widget]');
      if (node && !node.disabled) {
        if (node === score || node === objective) (node === score ? scoreText : objective).focus({ preventScroll: true });
        else { node.focus({ preventScroll: true }); activate(node.dataset.widget, 'mouse'); }
      }
    }
    function wheel(event) {
      const node = event.target.closest('.hud-reading, button.hud-panel');
      if (node && node !== line && node.scrollWidth > node.clientWidth + 1) {
        event.preventDefault(); node.scrollLeft += event.deltaX || event.deltaY;
      }
    }
    root.addEventListener('click', click);
    root.addEventListener('wheel', wheel, { passive: false });
    canvas.addEventListener('pointerdown', focusPlay);
    window.addEventListener('keydown', keydown, true); window.addEventListener('keyup', keyup, true);
    window.addEventListener('blur', clear); window.addEventListener('room:dialogue-state', render);
    function update() {
      if (disposed) return;
      render();
      const edges = pads(navigator.getGamepads ? Array.from(navigator.getGamepads()) : []);
      if (!root.hidden && document.hasFocus()) {
        const priority = edges.includes(9) || edges.includes(1);
        if (edges.includes(9)) pause('gamepad'); else if (edges.includes(1)) back('gamepad');
        if (!priority) for (const index of edges) {
          if (index === 12) move(-1); else if (index === 13) move(1);
          else if (index === 14 || index === 15) { if (!read(index === 14 ? -1 : 1)) move(index === 14 ? -1 : 1); }
          else if (index === 0) {
            if (playFocus() && game.scene === 'play' && !sceneSnapshot()?.active && !pendingPause && !i18n.pending && !suppressGame) gameRequested = true;
            else activate(document.activeElement.dataset?.widget, 'gamepad');
          }
        }
      }
      if (pendingDialogue && !suppressGame && !pendingPause && game.scene === 'play' && pendingDialogue.phase === sceneSnapshot()?.phase) {
        const { request, origin } = pendingDialogue;
        const result = dialogue.request(request); render();
        if (result.accepted) cue(request.action === 'select' ? 'dialogue-select' : 'dialogue-advance', origin);
      }
      pendingDialogue = null;
      if (gameRequested && !suppressGame && !pendingPause && game.scene === 'play' && !sceneSnapshot()?.active) game.press('Space');
      gameRequested = false; suppressGame = false;
      frame = requestAnimationFrame(update);
    }
    render(); frame = requestAnimationFrame(update);
    return Object.freeze({ render, setLocale(locale) { i18n.setLocale(locale); render(); },
      dispose() {
        disposed = true; cancelAnimationFrame(frame); root.remove(); window.roomUIActive = false;
        window.removeEventListener('keydown', keydown, true); window.removeEventListener('keyup', keyup, true);
        window.removeEventListener('blur', clear); window.removeEventListener('room:dialogue-state', render);
        canvas.removeEventListener('pointerdown', focusPlay);
      },
    });
  }
  window.RoomUI = Object.freeze({ createPadReader, mount });
}());
