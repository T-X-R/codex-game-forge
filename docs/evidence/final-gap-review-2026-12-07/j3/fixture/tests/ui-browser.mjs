// One bounded local Chromium process. No installed automation framework or personal profile.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { findBrowser } from '../.game-studio/node_modules/@t-x-r/game-studio/dist/capture.js';

const root = path.resolve('.'), output = path.join(root, 'production/ui/hud/evidence');
const runName = process.argv[2] || 'browser-initial';
const layoutOnly = process.argv[3] === 'layout-only';
const reviewOnly = process.argv[3] === 'review-only';
const profile = path.join(output, runName + '-profile');
const assertions = [], observations = [], protocolEvents = [], errors = [];
let browser, socket, server, browserStderr = '', browserStdout = '', browserVersion, command;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const limit = setTimeout(() => { console.error('Browser harness 120s limit'); process.exit(2); }, 120000);
function check(name, condition, detail) {
  assertions.push({ name, passed: !!condition, detail });
  console.log((condition ? 'PASS ' : 'FAIL ') + name + (detail === undefined ? '' : ' ' + JSON.stringify(detail)));
  if (!condition) throw new Error(name);
}
try {
  await fs.mkdir(profile, { recursive: true });
  console.log('HARNESS profile ready; starting project-local HTTP listener');
  server = http.createServer(async (request, response) => {
    try {
      let filename = path.resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
      if (!filename.startsWith(root + path.sep)) throw new Error('outside project');
      const content = await fs.readFile(filename);
      response.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' })[path.extname(filename)] || 'application/octet-stream');
      response.end(content);
    } catch { response.statusCode = 404; response.end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  console.log('HARNESS local listener ready; discovering installed Chromium');
  const browserPath = await findBrowser();
  const args = ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--window-size=1280,720', 'about:blank'];
  command = { node: process.execPath, invocation: [process.execPath, 'tests/ui-browser.mjs', runName, ...(layoutOnly ? ['layout-only'] : reviewOnly ? ['review-only'] : [])], browserPath, args, server: '127.0.0.1:' + server.address().port, processCount: 1, layoutOnly, reviewOnly };
  await fs.writeFile(path.join(output, runName + '.invocation.json'), JSON.stringify(command, null, 2));
  console.log('HARNESS spawning discovered Chromium with disposable profile');
  browser = spawn(browserPath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  browser.stdout.on('data', bytes => { browserStdout += bytes; }); browser.stderr.on('data', bytes => { browserStderr += bytes; });
  browser.on('error', error => errors.push(String(error)));
  let port;
  for (let i = 0; i < 100; i++) {
    try { port = Number((await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; }
    catch { await pause(100); }
  }
  if (!port) throw new Error('Chromium did not expose DevTools: ' + browserStderr.slice(-1000));
  const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let sequence = 0; const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const promise = pending.get(message.id); pending.delete(message.id);
      if (message.error) promise.reject(new Error(JSON.stringify(message.error))); else promise.resolve(message.result);
    } else if (['Runtime.exceptionThrown', 'Runtime.consoleAPICalled', 'Network.loadingFailed'].includes(message.method)) protocolEvents.push(message);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const frames = () => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))).then(()=>true)');
  const step = async (count = 1) => { await send('Runtime.evaluate', { expression: `game.step(${count}); roomUI.render()` }); await frames(); };
  const key = async code => {
    const codes = { Space: [' ', 32], Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], KeyM: ['m', 77], ArrowRight: ['ArrowRight', 39], End: ['End', 35] };
    const [name, native] = codes[code];
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key: name, windowsVirtualKeyCode: native });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key: name, windowsVirtualKeyCode: native });
    await frames();
  };
  const click = async selector => {
    const box = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...box });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...box }); await frames();
  };
  const pad = async buttons => {
    await evaluate(`fixture.pads=[{index:0,mapping:'standard',connected:true,buttons:Array.from({length:16},(_,i)=>({pressed:${JSON.stringify(buttons)}.includes(i)}))}]`); await frames();
  };
  const padEdge = async button => { await pad([]); await pad([button]); await pad([]); };
  const screenshot = async name => {
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const filename = runName + '-' + name + '.png'; await fs.writeFile(path.join(output, filename), Buffer.from(data, 'base64')); return filename;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  browserVersion = await send('Browser.getVersion');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.fixture={events:[],diags:[],errors:[],pads:[]};Object.defineProperty(navigator,'getGamepads',{value:()=>fixture.pads});addEventListener('room:ui',e=>fixture.events.push({detail:e.detail,score:game.state.score,scene:game.scene,dialogue:roomDialogue.snapshot(),pause:document.querySelector('#hud-pause')?.textContent,mute:document.querySelector('#hud-mute')?.textContent}));addEventListener('room:i18n-diagnostic',e=>fixture.diags.push(e.detail));addEventListener('error',e=>fixture.errors.push(e.message));` });
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port + '/src/index.html?manual=1&scene=play' });
  for (let i = 0; i < 100 && !await evaluate('!!window.roomUI && document.querySelector("#hud-pause")?.textContent === "Pause"'); i++) await pause(50);
  await send('Page.bringToFront');
  check('actual HUD mounted with true-only canvas suppression and initial authoritative values', await evaluate('roomUIActive === true && document.querySelector("#hud-score").textContent === "Score 0Space / A" && document.querySelector("#hud-health").textContent === "Health 3"'));
  if (reviewOnly) {
    await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false }); await frames();
    await pad([]);
    await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
    const start = await evaluate('fixture.events.length');
    await evaluate(`(()=>{const n=document.activeElement;n.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true,cancelable:true}));n.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true,cancelable:true}));n.dispatchEvent(new KeyboardEvent('keyup',{code:'Enter',bubbles:true,cancelable:true}));n.dispatchEvent(new KeyboardEvent('keyup',{code:'Escape',bubbles:true,cancelable:true}));})()`); await frames();
    check('review fix: same-task focused Enter then Escape dismisses without selection', await evaluate(`!roomDialogue.snapshot().active && fixture.events.slice(${start}).map(e=>e.detail.action).join(',')==='dialogue-dismiss' && game.state.score===0`));
    await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
    const startPad = await evaluate('fixture.events.length');
    await evaluate(`(()=>{const n=document.activeElement;n.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true,cancelable:true}));n.dispatchEvent(new KeyboardEvent('keyup',{code:'Enter',bubbles:true,cancelable:true}));fixture.pads=[{index:0,mapping:'standard',connected:true,buttons:Array.from({length:16},(_,i)=>({pressed:i===9}))}];})()`); await frames(); await step();
    check('review fix: same-task focused Enter plus simulated Start pauses unanswered choice', await evaluate(`game.scene==='pause' && roomDialogue.snapshot().phase==='choice' && !fixture.events.slice(${startPad}).some(e=>e.detail.action==='dialogue-select') && document.querySelector('#hud-pause').textContent==='Resume'`));
    await screenshot('960-priority-paused-choice');
    await padEdge(9); await step();
    check('review fix: resume restores unanswered choice and Help focus', await evaluate('game.scene==="play" && roomDialogue.snapshot().phase==="choice" && document.activeElement.id==="hud-help"'));
    const selectedBefore = await evaluate('fixture.events.filter(e=>e.detail.action==="dialogue-select").length');
    await key('Enter');
    check('review fix: ordinary keyboard choice still acknowledges exactly once after frame', await evaluate(`roomDialogue.snapshot().phase==='response' && fixture.events.filter(e=>e.detail.action==='dialogue-select').length===${selectedBefore+1} && document.activeElement.id==='hud-dialogue'`));
    await padEdge(0); check('review fix: normal simulated A still advances dialogue', await evaluate('roomDialogue.snapshot().phase==="close"'));
    await padEdge(1); check('review fix: normal simulated B still safely dismisses', await evaluate('!roomDialogue.snapshot().active && game.state.score===0'));
    await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
    await click('#hud-reassure'); check('review fix: normal mouse choice still commits real reassure response', await evaluate('roomDialogue.snapshot().messageKey==="dialogue.courier_room.ren.reassure" && fixture.events.at(-1).detail.origin==="mouse"'));
    await key('Escape');
    const realBefore = await evaluate('JSON.stringify({state:game.state,scene:game.scene,dialogue:roomDialogue.snapshot()})');
    // Invalid-source probe does not mutate real game or real model truth.
    await evaluate(`(async()=>{roomUI.dispose();window.invalidEvents=[];addEventListener('room:ui-diagnostic',e=>invalidEvents.push(e.detail));const i18n=await RoomI18n.load(new URL('../',document.baseURI),'en');window.invalidProbe=RoomUI.mount({i18n,game:Object.freeze({scene:'play',state:Object.freeze({score:-1,health:NaN})}),dialogue:Object.freeze({snapshot:()=>Object.freeze({active:false,phase:'inactive',choiceKeys:[]})}),audio:Object.freeze({getMuted:()=>undefined})});invalidProbe.render();})()`); await frames();
    check('review fix: unavailable pause has localized same-slot label and disabled state', await evaluate('document.querySelector("#hud-pause").textContent==="! Unavailable" && document.querySelector("#hud-pause").disabled'));
    check('review fix: invalid health/score/audio issue deduplicated developer diagnostics', await evaluate('invalidEvents.map(e=>e.field).sort().join(",")==="audio,health,pause,score" && document.querySelector("#hud-score").textContent.startsWith("! Unavailable") && document.querySelector("#hud-mute").disabled'));
    await screenshot('invalid-status-probe');
    check('review probes preserve actual game/model state', await evaluate('JSON.stringify({state:game.state,scene:game.scene,dialogue:roomDialogue.snapshot()})') === realBefore);
    await evaluate('invalidProbe.dispose()');
    const live = await evaluate('({events:fixture.events,errors:fixture.errors})'); observations.push({ actualEvents: live.events, invalidDiagnostics: await evaluate('invalidEvents') });
    check('review checks have no page exception or failed local request', live.errors.length===0 && !protocolEvents.some(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'),{pageErrors:live.errors,protocolEvents});
  } else {
  let beforeDisconnect = 0;
  if (!layoutOnly) {
  await evaluate('document.getElementById("game").focus()');
  await key('Space'); await step();
  check('keyboard Space shows actual +2 by next UI render', await evaluate('game.state.score===2 && document.querySelector("#hud-score").textContent.startsWith("Score 2")'));
  await step(5); check('idle adds zero and game action emits no UI cue', await evaluate('game.state.score===2 && fixture.events.length===0'));
  await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Space', key: ' ', windowsVirtualKeyCode: 32, autoRepeat: true });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Space', key: ' ', windowsVirtualKeyCode: 32 }); await frames(); await step();
  check('held repeat does not add another gameplay edge', await evaluate('game.state.score===2'));
  await evaluate(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true,cancelable:true}));dispatchEvent(new Event('blur'));document.activeElement.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true,cancelable:true}))`); await frames(); await step();
  check('blur clears queued UI gameplay intent without held replay', await evaluate('game.state.score===2'));
  await key('Tab');
  check('keyboard-only traversal reaches Pause with visible 2px cream outline and marker', await evaluate('document.activeElement.id==="hud-pause" && getComputedStyle(document.activeElement).outlineWidth==="2px" && getComputedStyle(document.activeElement).outlineStyle==="solid" && getComputedStyle(document.activeElement).boxShadow!=="none"'));
  await key('Space'); await step(); check('focused HUD Space awards no score', await evaluate('game.state.score===2'));
  await key('Enter'); await step();
  check('keyboard pause acknowledged before exact event and visible Resume', await evaluate('game.scene==="pause" && document.activeElement.id==="hud-pause" && fixture.events.at(-1).detail.action==="pause" && fixture.events.at(-1).pause==="Resume"'));
  await screenshot('1280-paused-keyboard-focus');
  await key('Escape'); await step(); check('keyboard resume preserves score', await evaluate('game.scene==="play" && game.state.score===2 && fixture.events.at(-1).detail.action==="resume"'));
  await key('KeyM'); check('keyboard mute acknowledges shared audio status and visible Unmute', await evaluate('roomAudio.getMuted() && document.querySelector("#hud-mute").textContent==="Unmute"'));
  await click('#hud-mute'); check('mouse unmute uses exact metadata', await evaluate('!roomAudio.getMuted() && fixture.events.at(-1).detail.action==="unmute" && fixture.events.at(-1).detail.origin==="mouse"'));
  await click('#hud-pause'); await step(); check('mouse pause', await evaluate('game.scene==="pause" && fixture.events.at(-1).detail.origin==="mouse"'));
  await click('#hud-pause'); await step();
  await pad([]); await evaluate('document.getElementById("game").focus()'); await padEdge(0); await step();
  check('simulated standard gamepad A on play maps to same +2 action', await evaluate('game.state.score===4'));
  await padEdge(13); check('simulated Dpad traverses to Pause', await evaluate('document.activeElement.id==="hud-pause"'));
  await padEdge(0); await step(); check('simulated A activates focused Pause', await evaluate('game.scene==="pause" && fixture.events.at(-1).detail.origin==="gamepad"'));
  await padEdge(9); await step(); check('simulated Start resumes', await evaluate('game.scene==="play"'));
  await padEdge(1); check('simulated B returns play focus without score', await evaluate('document.activeElement.id==="game" && game.state.score===4'));
  await pad([0]); await step(); beforeDisconnect = await evaluate('game.state.score');
  await evaluate('fixture.pads=[]'); await frames(); await pad([0]); await step();
  check('disconnect/reconnect held A does not replay', await evaluate('game.state.score') === beforeDisconnect);
  await pad([]);
  await evaluate('document.getElementById("game").focus()');
  // Explicit game-side encounter event, not an invented UI binding/automatic trigger.
  const beforeOpen = await evaluate('fixture.events.length');
  await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
  check('real explicit model open shows keyed Mira + equal two choices with no UI cue', await evaluate(`roomDialogue.snapshot().phase==="choice" && document.activeElement.id==="hud-help" && document.querySelector('#hud-dialogue').textContent==='Mira: The public notices are here, Ren.' && fixture.events.length===${beforeOpen}`));
  await key('Escape'); await frames(); check('keyboard back dismisses unanswered dialogue without branch/score', await evaluate('!roomDialogue.snapshot().active && document.activeElement.id==="game" && fixture.events.at(-1).detail.action==="dialogue-dismiss"'));
  await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
  await click('#hud-help');
  check('mouse help commits real response then emits once with visible text', await evaluate('roomDialogue.snapshot().phase==="response" && document.querySelector("#hud-dialogue").textContent==="Ren: May I help arrange them?" && fixture.events.at(-1).detail.action==="dialogue-select" && fixture.events.at(-1).detail.origin==="mouse"'));
  await padEdge(9); await step(); check('pause preserves real response and disables dialogue progression', await evaluate('game.scene==="pause" && roomDialogue.snapshot().phase==="response" && document.querySelector("#hud-dialogue").getAttribute("aria-disabled")==="true"'));
  await padEdge(9); await step(); check('resume restores exact response focus', await evaluate('document.activeElement.id==="hud-dialogue" && roomDialogue.snapshot().phase==="response"'));
  await key('Enter'); check('explicit Enter advances to shared close', await evaluate('roomDialogue.snapshot().phase==="close" && document.querySelector("#hud-dialogue").textContent.startsWith("Mira: Thank you.")'));
  await key('Enter'); check('explicit Enter closes without score/health effect', await evaluate('!roomDialogue.snapshot().active && game.state.score===' + beforeDisconnect + ' && game.state.health===3'));
  await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames();
  await padEdge(13); await padEdge(0);
  check('simulated gamepad selects real reassure branch', await evaluate('roomDialogue.snapshot().messageKey==="dialogue.courier_room.ren.reassure" && fixture.events.at(-1).detail.action==="dialogue-select"'));
  await padEdge(0); check('simulated gamepad A advances real shared close', await evaluate('roomDialogue.snapshot().phase==="close"'));
  await padEdge(1); check('simulated B safely dismisses real dialogue', await evaluate('!roomDialogue.snapshot().active && document.activeElement.id==="game"'));
  await key('KeyM'); await key('Escape'); await step(); await key('Escape'); await step();
  check('mute persists through pause/resume', await evaluate('roomAudio.getMuted() && document.querySelector("#hud-mute").textContent==="Unmute"'));
  await evaluate('roomUI.setLocale("zh-CN")');
  check('actual Chinese defects fall back to English with diagnostics, preserving snapshot/focus', await evaluate('document.querySelector("#hud-score").textContent.startsWith("Score ") && fixture.diags.some(d=>d.code==="I18N_INVALID_TRANSLATION") && game.state.score===' + beforeDisconnect));
  await evaluate('roomUI.setLocale("en")');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  check('reduced-motion actual media and computed static styles', await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches && Array.from(document.querySelectorAll("#room-hud *")).every(n=>getComputedStyle(n).animationName==="none" && getComputedStyle(n).transitionDuration==="0s" && getComputedStyle(n).scrollBehavior==="auto")'));
  }
  await pad([]);
  // Capture/measure exploration, opening and suspended opening at both exact sizes.
  for (const [width, height] of [[1280, 720], [960, 540]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await frames(); await step();
    for (const context of ['exploration', 'choice', 'paused-choice']) {
      if (context === 'choice') { await evaluate('dispatchEvent(new CustomEvent("room:dialogue-action",{detail:{action:"open"}}))'); await frames(); }
      if (context === 'paused-choice') { await padEdge(9); await step(); }
      const measured = await evaluate(`(()=>{const widgets=Array.from(document.querySelectorAll('[data-widget]')).filter(n=>!n.hidden);return {width:innerWidth,height:innerHeight,count:widgets.length,groups:widgets.map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return {id:n.id,x:r.x,y:r.y,w:r.width,h:r.height,font:parseFloat(s.fontSize),background:s.backgroundColor,foreground:s.color,alpha:s.opacity,lineHeight:s.lineHeight}}),icon:{w:document.querySelector('#hud-health img').getBoundingClientRect().width,h:document.querySelector('#hud-health img').getBoundingClientRect().height},focus:document.activeElement.id,score:game.state.score}})()`);
      observations.push({ context, ...measured, screenshot: await screenshot(width + '-' + context) });
      check(width + ' ' + context + ' semantic widget count', measured.count === (context === 'exploration' ? 5 : 8), measured.count);
      check(width + ' ' + context + ' safe insets/clear center/no overlap', measured.groups.every(g => g.x >= width * .02 - .01 && g.y >= height * .02 - .01 && g.x + g.w <= width * .98 + .01 && g.y + g.h <= height * .98 + .01 && (g.y + g.h <= height * .1 + .01 || g.y >= height * .8 - .01)) && measured.groups.every((a, i) => measured.groups.slice(i + 1).every(b => Math.min(a.x+a.w,b.x+b.w) <= Math.max(a.x,b.x)+.01 || Math.min(a.y+a.h,b.y+b.h) <= Math.max(a.y,b.y)+.01)), measured.groups);
      const area = measured.groups.reduce((sum, g) => sum + g.w * g.h, 0) / (width * height);
      check(width + ' ' + context + ' HUD occupied area <=30%, 0.85 background and opaque foreground', area <= .3 && measured.groups.every(g => g.background === 'rgba(22, 33, 43, 0.85)' && g.alpha === '1'), { area });
      check(width + ' ' + context + ' specified minimum text/icon size', measured.groups.every(g => g.font >= (['hud-health','hud-score','hud-objective'].includes(g.id) ? 21 : 18)) && measured.icon.w >= 24 && measured.icon.h >= 24, { fonts: measured.groups.map(g=>[g.id,g.font]), icon: measured.icon });
    }
    // Actual rendered canvas patch and computed surface colors, not palette-only math.
    for (const patch of ['black', 'white']) {
      const contrast = await evaluate(`(()=>{const c=document.getElementById('game'),ctx=c.getContext('2d');ctx.fillStyle='${patch}';ctx.fillRect(0,0,1280,720);const under=Array.from(ctx.getImageData(10,10,1,1).data).slice(0,3);const n=document.querySelector('#hud-health'),css=getComputedStyle(n),fg=css.color.match(/[\\d.]+/g).map(Number),bg=css.backgroundColor.match(/[\\d.]+/g).map(Number),composite=bg.slice(0,3).map((v,i)=>v*bg[3]+under[i]*(1-bg[3]));const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);return {under,fg,bg,composite,ratio:(lum(fg)+.05)/(lum(composite)+.05)}})()`);
      observations.push({ width, context: patch + '-contrast', ...contrast, screenshot: await screenshot(width + '-' + patch + '-contrast') });
      check(width + ' actual ' + patch + ' patch composed contrast >=4.5', contrast.ratio >= 4.5, contrast);
    }
    await padEdge(9); await step(); await padEdge(1); await step();
  }
  check('exact three-field accepted event schema and visible action acknowledgement', await evaluate(`fixture.events.every(e=>Object.keys(e.detail).sort().join(',')==='action,origin,type' && e.detail.type==='ui_activate' && ['pause','resume','mute','unmute','dialogue-select','dialogue-advance','dialogue-dismiss'].includes(e.detail.action) && ['keyboard','mouse','gamepad'].includes(e.detail.origin) && (e.detail.action!=='pause'||e.pause==='Resume') && (e.detail.action!=='resume'||e.pause==='Pause'))`));
  const stateBeforeProbe = await evaluate('JSON.stringify({state:game.state,scene:game.scene,dialogue:roomDialogue.snapshot()})');
  // Isolated read-only boundary snapshot exercises real DOM reading viewports without editing game truth.
  await evaluate(`(()=>{roomUI.dispose();const config=${JSON.stringify(JSON.parse(await fs.readFile(path.join(root,'assets/data/strings/locales.json'),'utf8')))},context=${JSON.stringify(JSON.parse(await fs.readFile(path.join(root,'assets/data/strings/string-context.json'),'utf8')))},en=${JSON.stringify(JSON.parse(await fs.readFile(path.join(root,'assets/data/strings/strings-en.json'),'utf8')))};const i18n=RoomI18n.create({config,context,tables:{en},locale:'en'});window.probeState=Object.freeze({score:Number.MAX_VALUE,health:3});window.probe=RoomUI.mount({i18n,game:Object.freeze({scene:'play',state:probeState,press(){throw Error('reading must not act')}}),dialogue:Object.freeze({snapshot:()=>Object.freeze({active:false,phase:'inactive',choiceKeys:[]})}),audio:roomAudio});})()`);
  await frames(); await evaluate('document.querySelector(".hud-score-value").focus()');
  check('boundary DOM displays all digits in focusable bounded viewport', await evaluate('document.querySelector(".hud-score-value").textContent.length>24 && document.activeElement.scrollWidth>document.activeElement.clientWidth'));
  await key('End'); check('keyboard End reads full boundary without state mutation', await evaluate('document.activeElement.scrollLeft>0'));
  await evaluate('document.activeElement.scrollLeft=0'); await padEdge(15); check('simulated Dpad reads boundary viewport', await evaluate('document.activeElement.scrollLeft>0'));
  await evaluate('document.activeElement.scrollLeft=0');
  const readingBox = await evaluate('(()=>{const r=document.activeElement.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', deltaX: 100, deltaY: 0, ...readingBox }); await frames();
  check('pointer wheel reads full boundary viewport', await evaluate('document.activeElement.scrollLeft>0'));
  await screenshot('960-boundary-reading');
  check('read-only boundary probe leaves actual authoritative game unchanged', await evaluate('JSON.stringify({state:game.state,scene:game.scene,dialogue:roomDialogue.snapshot()})') === stateBeforeProbe);
  await evaluate('probe.dispose()'); check('unmount clears true-only active marker', await evaluate('roomUIActive===false'));
  const live = await evaluate('({events:fixture.events,diags:fixture.diags,errors:fixture.errors})'); observations.push({ actualEvents: live.events, diagnostics: live.diags });
  check('no page exceptions or failed local network loads', live.errors.length === 0 && !protocolEvents.some(e => e.method === 'Runtime.exceptionThrown' || e.method === 'Network.loadingFailed'), { pageErrors: live.errors, protocolEvents });
  }
} catch (error) { errors.push(error.stack || String(error)); console.error(error.stack || error); process.exitCode = 1; }
finally {
  clearTimeout(limit);
  const exit = process.exitCode || 0;
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  if (browser) { browser.kill('SIGTERM'); await pause(300); }
  if (server) await new Promise(resolve => server.close(resolve));
  await fs.writeFile(path.join(output, runName + '.json'), JSON.stringify({ command, browserVersion, exit, assertions, observations, errors, protocolEvents }, null, 2) + '\n');
  await fs.writeFile(path.join(output, runName + '.browser.stdout.txt'), browserStdout);
  await fs.writeFile(path.join(output, runName + '.browser.stderr.txt'), browserStderr);
  await fs.rm(profile, { recursive: true, force: true });
  console.log('Harness exit ' + exit + '; actual assertions ' + assertions.length);
}
