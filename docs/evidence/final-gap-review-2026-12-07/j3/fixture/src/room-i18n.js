(function () {
  'use strict';
  /** Resolve the delivered named-placeholder contract; diagnostics never become player copy. */
  function create({ config, tables, context, locale = config.baseLocale, diagnostic = () => {}, status = { pending: false } }) {
    let active;
    const reported = new Set();
    function report(code, key, reason) {
      const identity = [code, key, active, reason].join('|');
      if (code === config.invalidParameters.diagnosticCode || !reported.has(identity)) {
        reported.add(identity); diagnostic({ code, key, locale: active, reason });
      }
    }
    function setLocale(value) {
      active = config.supportedLocales.includes(value) ? value : config.unsupportedLocale;
    }
    function names(text) {
      return [...new Set(Array.from(text.matchAll(new RegExp(config.placeholderPattern, 'g')), m => m[1]))].sort();
    }
    function text(key, values = {}) {
      const source = tables[config.baseLocale]?.[key];
      if (!source?.text) { report(config.missingSource.diagnosticCode, key, 'missing'); return config.missingSource.text; }
      const required = names(source.text), formatted = {};
      for (const name of required) {
        const value = values[name], semantics = context.entries[key]?.numberSemantics?.[name];
        if (value === undefined || (semantics?.type === 'integer' &&
            (!Number.isInteger(value) || (semantics.minimum !== undefined && value < semantics.minimum)))) {
          report(config.invalidParameters.diagnosticCode, key, name); return config.invalidParameters.text;
        }
        formatted[name] = semantics?.type === 'integer'
          ? new Intl.NumberFormat(active, config.numberFormat.options).format(value) : String(value);
      }
      let message = source.text;
      for (const candidate of [active, ...(config.fallbacks[active] || [])]) {
        const entry = tables[candidate]?.[key];
        if (entry?.text && JSON.stringify(names(entry.text)) === JSON.stringify(required)) { message = entry.text; break; }
        report(config.invalidTranslation.diagnosticCode, key, candidate);
      }
      const rendered = message.replace(new RegExp(config.placeholderPattern, 'g'), (_, name) => formatted[name]);
      if ([...rendered].length > source.context.maxChars) report('I18N_LENGTH_EXCEEDED', key, String([...rendered].length));
      return rendered;
    }
    setLocale(locale);
    return Object.freeze({ text, setLocale, get locale() { return active; }, get pending() { return status.pending; } });
  }

  /** Paths are project-root relative, not relative to src/index.html. */
  async function load(root, locale, diagnostic, onSource = () => {}) {
    const read = async path => {
      const response = await fetch(new URL(path, root));
      if (!response.ok) throw new Error('I18N_LOAD_FAILED: ' + path);
      return response.json();
    };
    const config = await read('assets/data/strings/locales.json');
    const [context, source] = await Promise.all([read(config.contextFile), read(config.tables[config.baseLocale])]);
    const tables = { [config.baseLocale]: source }, status = { pending: true };
    const i18n = create({ config, context, tables, locale, diagnostic, status });
    onSource(i18n);
    await Promise.all(Object.entries(config.tables).filter(([id]) => id !== config.baseLocale)
      .map(async ([id, path]) => {
        try { tables[id] = await read(path); }
        catch { diagnostic?.({ code: 'I18N_LOAD_FAILED', locale: id, path }); }
      }));
    status.pending = false;
    return i18n;
  }
  window.RoomI18n = Object.freeze({ create, load });
}());
