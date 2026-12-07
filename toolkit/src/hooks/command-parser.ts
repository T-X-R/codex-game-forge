/** A bounded shell observation parser, not an executor or a security boundary. */
export interface ShellWord { value: string; dynamic: boolean }
export interface ShellCommand {
  words: ShellWord[];
  directories: ShellWord[];
  uncertain: boolean;
  environment: boolean;
}
export interface ShellInspection { commands: ShellCommand[]; unassessed: string[] }
const executable = (value: string) => value.replaceAll('\\', '/').split('/').at(-1)!.toLowerCase().replace(/\.(exe|sh)$/, '');
const shells = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'pwsh', 'powershell']);
const interpreters = new Set(['python', 'python3', 'py', 'node', 'ruby', 'perl', 'php', 'source', '.']);
const wrappers = new Set(['env', 'sudo', 'doas', 'nice', 'timeout', 'stdbuf', 'winpty', 'command', 'nohup', 'time', 'exec', 'xargs']);
const wrapperValue = new Set(['-u', '--user', '-g', '--group', '-h', '--host', '-p', '--prompt', '-C', '--chdir', '-n', '--adjustment', '-s', '--signal', '-k', '--kill-after', '-i', '-o', '-e', '-a', '--arg-file', '-I', '-L', '-P', '--unset', '-S', '--split-string']);

/** Remove only actual executable prefixes; quoted argument text never becomes a command. */
function unwrap(words: ShellWord[]): { words: ShellWord[]; environment: boolean; uncertain: boolean } {
  let i = 0, environment = false, uncertain = false;
  while (i < words.length) {
    const value = words[i]!.value;
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(value)) {
      environment ||= /^(GIT_[A-Z_]+|PATH|HOME|XDG_CONFIG_HOME)=/.test(value); i++; continue;
    }
    if (['if', 'then', 'else', 'elif', 'do', 'while', 'until', '!', '{'].includes(value)) { i++; continue; }
    const name = executable(value);
    if (!wrappers.has(name)) break;
    i++;
    while (i < words.length && words[i]!.value.startsWith('-')) {
      const flag = words[i++]!.value;
      if (flag === '--') break;
      if (name === 'command' && ['-v', '-V'].includes(flag)) return { words: [], environment, uncertain };
      // command -p is standalone; sudo -n is standalone; env -i is standalone.
      if (wrapperValue.has(flag) && !(['command', 'time'].includes(name) && flag === '-p') && !(name === 'sudo' && flag === '-n')
          && !(name === 'env' && flag === '-i')) {
        if (i < words.length) i++; else uncertain = true;
      }
      if (['-C', '--chdir', '-S', '--split-string'].includes(flag)) uncertain = true;
    }
    if (name === 'timeout' && /^[0-9.]+[smhd]?$/.test(words[i]?.value ?? '')) i++;
    if (name === 'nice' && /^[+-][0-9]+$/.test(words[i]?.value ?? '')) i++;
    if (name === 'xargs') uncertain = true; // stdin supplies additional arguments at execution time.
  }
  return { words: words.slice(i), environment, uncertain };
}

export function inspectShellCommands(source: string, powershell = false): ShellInspection {
  const result: ShellInspection = { commands: [], unassessed: [] };
  const note = (reason: string) => { if (!result.unassessed.includes(reason)) result.unassessed.push(reason); };
  function parse(text: string, directories: ShellWord[] = [], inherited = false, depth = 0) {
    if (depth > 12) { note('Shell nesting exceeds the observation limit'); return; }
    let i = 0, words: ShellWord[] = [], value = '', dynamic = false, started = false;
    let quote = '', uncertain = inherited, dirs = [...directories];
    let redirect: { script: boolean } | undefined;
    const heredocs: { delimiter: string; literal: boolean; tabs: boolean; shell: boolean }[] = [];
    const word = () => {
      if (started) {
        if (redirect) { if (redirect.script) parse(value, dirs, uncertain || dynamic, depth + 1); redirect = undefined; }
        else words.push({ value, dynamic });
      }
      value = ''; dynamic = false; started = false;
    };
    const emit = () => {
      word();
      const unwrapped = unwrap(words), argv = unwrapped.words;
      words = [];
      if (unwrapped.uncertain) note('Wrapper arguments cannot be resolved exactly');
      if (!argv.length) return;
      const name = executable(argv[0]!.value);
      const command = { words: argv, directories: [...dirs], uncertain: uncertain || unwrapped.uncertain,
        environment: unwrapped.environment };
      if (argv[0]!.dynamic) { note('Dynamic executable cannot be resolved without running the shell'); return; }
      if (['cd', 'pushd', 'popd', 'set-location'].includes(name)) {
        if (name === 'popd' || argv.length !== 2 || argv[1]!.dynamic || argv[1]!.value.startsWith('-')) {
          uncertain = true; note('Dynamic directory change cannot be resolved');
        } else dirs.push(argv[1]!);
        return;
      }
      if (name === 'alias' || name === 'source' || name === '.') note('Shell aliases or sourced files are not evaluated');
      if (shells.has(name) || name === 'eval') {
        if (['fish', 'pwsh', 'powershell'].includes(name)) note('Non-POSIX shell grammar is only partially observed');
        const at = name === 'eval' ? 1 : argv.findIndex((a, n) => n > 0 && (/^-[a-z]*c$/i.test(a.value) || /^-command$/i.test(a.value))) + 1;
        if (at > 0 && at < argv.length) {
          const script = name === 'eval' ? argv.slice(at).map(a => a.value).join(' ') : argv[at]!.value;
          if (argv.slice(at).some(a => a.dynamic)) note('Shell script includes runtime expansion; literal observations are incomplete');
          parse(script, dirs, command.uncertain || argv.slice(at).some(a => a.dynamic), depth + 1);
        } else if (!heredocs.length && argv.length > 1) note('Executed shell file or runtime script is not inspected');
        return;
      }
      if (interpreters.has(name) && argv.slice(1).some(a => /git|butler|steamcmd|\bgh\b/i.test(a.value))) {
        note('Commands embedded in a non-shell language cannot be assessed');
      }
      if (command.uncertain) note('Conditional, pipeline, or wrapper context prevents an exact command-state prediction');
      if (command.environment) note('Command environment overrides may change the Git repository or executable');
      result.commands.push(command);
    };
    // Consume a balanced command substitution / subshell without losing quoted parentheses.
    const balanced = (start: number): { body: string; end: number } => {
      let level = 1, q = '', j = start;
      for (; j < text.length; j++) {
        const c = text[j]!;
        if (c === '\\' && q !== "'") { j++; continue; }
        if (q) { if (c === q) q = ''; continue; }
        if (c === '"' || c === "'") { q = c; continue; }
        if (c === '(') level++;
        if (c === ')') level--;
        if (c !== ')') continue;
        if (level === 0) return { body: text.slice(start, j), end: j + 1 };
      }
      note('Unclosed shell substitution or group');
      return { body: text.slice(start), end: text.length };
    };
    while (i < text.length) {
      const c = text[i]!;
      if (quote === "'") {
        if (c === "'") { if (powershell && text[i + 1] === "'") { value += "'"; i += 2; continue; } quote = ''; }
        else value += c;
        i++; continue;
      }
      if ((c === '\\' && !powershell) || (c === '`' && powershell)) {
        const next = text[i + 1];
        if (next === '\r' && text[i + 2] === '\n') { i += 3; continue; }
        if (next === '\n') { i += 2; continue; }
        if (next !== undefined) {
          if (quote === '"' && !powershell && !['$', '`', '"', '\\'].includes(next)) value += c;
          value += next; started = true; i += 2; continue;
        }
        note('Trailing shell escape'); i++; continue;
      }
      if (c === '$' && text[i + 1] === '(') {
        const nested = balanced(i + 2);
        if (text[i + 2] === '(') { note('Arithmetic expansion is not evaluated'); }
        else parse(nested.body, dirs, true, depth + 1);
        value += text.slice(i, nested.end); started = true; dynamic = true; i = nested.end; continue;
      }
      if (c === '`' && !powershell) {
        let end = i + 1;
        while (end < text.length && (text[end] !== '`' || text[end - 1] === '\\')) end++;
        if (end === text.length) note('Unclosed command substitution');
        parse(text.slice(i + 1, end), dirs, true, depth + 1);
        value += text.slice(i, end + 1); started = true; dynamic = true; i = end + 1; continue;
      }
      if (c === '$') dynamic = true;
      if (quote === '"') { if (c === '"') quote = ''; else value += c; i++; continue; }
      if (c === '"' || c === "'") { started = true; quote = c; i++; continue; }
      if (c === '#' && !started) { while (i < text.length && text[i] !== '\n') i++; continue; }
      if (powershell && c === '@' && ["'", '"'].includes(text[i + 1] ?? '') && /^\r?\n/.test(text.slice(i + 2))) {
        const q = text[i + 1]!, from = text.indexOf('\n', i) + 1, close = new RegExp(`^${q}@\\r?$`, 'm');
        const match = close.exec(text.slice(from));
        if (!match) { note('Unclosed PowerShell here-string'); i = text.length; continue; }
        const body = text.slice(from, from + match.index);
        if (q === '"') parse(`"${body.replaceAll('"', '\\"')}"`, dirs, true, depth + 1);
        started = true; value += body; i = from + match.index + match[0].length; continue;
      }
      if (c === '<' || c === '>') {
        if (started && /^\d+$/.test(value)) { value = ''; started = false; } else word();
        const op = /^(?:<<<|<<-|<<|>>|[<>]&|[<>])/.exec(text.slice(i))![0]; i += op.length;
        if (!['<<', '<<-'].includes(op)) {
          redirect = { script: op === '<<<' && shells.has(executable(unwrap(words).words[0]?.value ?? '')) };
          continue;
        }
        while (/[ \t]/.test(text[i] ?? '') && i < text.length) i++;
        const q = ['"', "'"].includes(text[i] ?? '') ? text[i++]! : '';
        let target = '';
        while (i < text.length && (q ? text[i] !== q : !/[\s;&|<>]/.test(text[i]!))) target += text[i++]!;
        if (q && text[i] === q) i++;
        if (op === '<<' || op === '<<-') {
          const executableWords = unwrap(words).words;
          const name = executable(executableWords[0]?.value ?? '');
          heredocs.push({ delimiter: target.replace(/^\\/, ''), literal: Boolean(q) || target.startsWith('\\'), tabs: op === '<<-', shell: shells.has(name) });
          if (interpreters.has(name)) note('Interpreter here-document is not shell syntax and cannot be assessed');
        }
        continue;
      }
      if ((c === '(' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(value) && /^\(\)\s*\{/.test(text.slice(i)))
          || (c === '{' && words[0]?.value === 'function')) {
        note('Shell function definitions and later function calls are not evaluated');
        let j = c === '{' ? i + 1 : text.indexOf('{', i) + 1, level = 1, q = '';
        for (; j < text.length && level; j++) {
          const next = text[j]!;
          if (next === '\\' && q !== "'") { j++; continue; }
          if (q) { if (next === q) q = ''; continue; }
          if (next === "'" || next === '"') { q = next; continue; }
          if (next === '{') level++;
          if (next === '}') level--;
        }
        if (level) note('Unclosed shell function body');
        words = []; value = ''; started = false; dynamic = false; i = j; continue;
      }
      if (c === '(') {
        emit(); const nested = balanced(i + 1); parse(nested.body, dirs, uncertain, depth + 1); i = nested.end; continue;
      }
      if (/[;|&\n)]/.test(c)) {
        emit();
        if ((c === '|' && text[i + 1] !== '|') || (c === '&' && text[i + 1] !== '&')) uncertain = true;
        i += text[i + 1] === c && c !== '\n' ? 2 : 1;
        if (c === '\n') {
          for (const h of heredocs.splice(0)) {
            const lines: string[] = []; let found = false;
            while (i < text.length) {
              const end = text.indexOf('\n', i), next = end < 0 ? text.length : end;
              const line = text.slice(i, next).replace(/\r$/, ''); i = end < 0 ? text.length : end + 1;
              if ((h.tabs ? line.replace(/^\t+/, '') : line) === h.delimiter) { found = true; break; }
              lines.push(line);
            }
            if (!found) note('Unclosed here-document');
            if (h.shell) parse(lines.join('\n'), dirs, uncertain, depth + 1);
            else if (!h.literal && /\$\(|`/.test(lines.join('\n'))) {
              // Here-doc expansion executes substitutions, not literal command-looking lines.
              parse(`"${lines.join('\n').replaceAll('"', '\\"')}"`, dirs, true, depth + 1);
            }
          }
        }
        continue;
      }
      if (/\s/.test(c)) { word(); i++; continue; }
      value += c; started = true; i++;
    }
    if (quote) note('Unclosed shell quote');
    emit();
    if (redirect) note('Missing redirection target');
  }
  parse(source);
  return result;
}
