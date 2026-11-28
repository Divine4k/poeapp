'use strict';
// Preview data. Only used when index.html is opened in a normal browser (no Electron bridge),
// so the layout can be looked at without the game running.
(() => {
  if (window.api) return;
  const now = Date.now();
  // A drawn stand-in for a pair of boots (2 by 2 cells), as the price check shows a picture.
  const boots = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 94 94"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa4ae"/><stop offset=".6" stop-color="#4c5560"/><stop offset="1" stop-color="#2a2f36"/></linearGradient></defs><path d="M30 8h22l2 46 26 14 4 14H26l-2-30z" fill="url(#g)" stroke="#1b1e22" stroke-width="2"/><path d="M28 30h26M27 44h28" stroke="#c9a46a" stroke-width="3"/></svg>')}`;
  const dot = (c) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="${c}"/></svg>`)}`;
  const price = { 'Divine Orb': 212, 'Chaos Orb': 1, 'Exalted Orb': 14, 'Ambush Scarab of Containment': 9, 'The Nurse': 78, 'Vaal Orb': 0.6, 'Orb of Fusing': 0.3 };
  const loot = (id, name, qty, source) => ({ id, name, qty, source, batch: 'b1', ts: now, chaos: price[name] * qty });
  const run = (id, name, min, lootValue, costValue, deaths, live) => ({
    id, name, level: 83, startedAt: now - min * 60000, endedAt: live ? null : now, activeMs: min * 60000,
    segmentStart: live ? now : null, durationMs: min * 60000, deaths, lootValue, costValue, net: lootValue - costValue,
    items: [{ name: 'Chaos Orb', qty: 9, chaos: 9 }], loot: [], seen: [], snapAt: now,
    costs: [{ id: 'c1', name: 'Ambush Scarab of Containment', qty: 2, each: 9, total: 18, chaos: null }],
  });
  const cur = run('r4', new URLSearchParams(location.search).get('map') || 'Strand', 3.2, 0, 22, 0, true);
  cur.loot = [loot('l1', 'Chaos Orb', 7, 'inventory'), loot('l2', 'Vaal Orb', 3, 'inventory'), loot('l3', 'The Nurse', 1, 'manual'), loot('l4', 'Divine Orb', 1, 'inventory'), loot('l5', 'Exalted Orb', 2, 'inventory')];
  cur.lootValue = cur.loot.reduce((a, l) => a + l.chaos, 0); cur.net = cur.lootValue - cur.costValue;
  cur.uncounted = { stacks: 1, singles: 3 };
  cur.items = [['Divine Orb', 1, 212], ['The Nurse', 1, 78, 1], ['Exalted Orb', 2, 28], ['Foulborn Exalted Orb', 1, 22.1], ["Gemcutter's Prism", 9, 21.9], ['Chaos Orb', 28, 28], ['Orb of Alteration', 48, 8.9], ['Timeless Vaal Splinter', 32, 7.1], ['Bestiary Thread', 2, 5.3], ['Exalted Shard', 4, 3.5], ['Timeless Templar Splinter', 21, 3.2], ['Vaal Orb', 3, 1.8], ['Chromatic Orb', 1, 1.7], ['Breach Thread', 2, 0.9], ['Orb of Fusing', 6, 0.8], ['Blight Thread', 2, 0.7], ['Mystery Shard', 3, 0]].map(([name, qty, chaos, byHand], i) => ({ name, qty, chaos, byHand: byHand || 0, icon: i === 16 ? null : dot(['#e8dcc0', '#8e6bd1', '#d4a017', '#3aa6a6', '#5b8dd9', '#c9a227'][i % 6]) }));
  const runs = [run('r1', 'Jungle Valley', 4.1, 96, 22, 0), run('r2', 'Strand', 3.6, 14, 22, 1), run('r3', 'Dunes', 5.0, 431, 22, 0), cur];
  // One map after the other, with a minute in the hideout between them.
  let at = now - 19 * 60000;
  for (const r of runs) { r.startedAt = at; at += r.durationMs; r.endedAt = r === cur ? null : at; at += 60000; }
  cur.startedAt = now - cur.durationMs;
  const totals = { maps: 4, deaths: 1, lootValue: 0, costValue: 0, net: 0, mapMs: 0 };
  for (const r of runs) { totals.lootValue += r.lootValue; totals.costValue += r.costValue; totals.net += r.net; totals.mapMs += r.durationMs; }
  totals.avgMapMs = totals.mapMs / 4; totals.netPerHour = totals.net / 0.4; totals.elapsedMs = 24 * 60000; totals.playMs = 24 * 60000;
  const rules = [['thorns-phys', 'Physical thorns (was reflect)', true], ['thorns-ele', 'Elemental thorns (was reflect)'], ['no-regen', 'No life or mana regeneration', true], ['no-leech', 'Cannot leech'], ['less-recovery', 'Less recovery rate'],
    ['max-res', 'Reduced maximum resistances'], ['curses', 'Players are cursed'], ['avoid-ailments', 'Monsters avoid ailments'], ['avoid-poison-bleed', 'Monsters avoid poison and bleeding'], ['less-defence', 'Less armour or block'],
    ['less-accuracy', 'Less accuracy'], ['less-aoe', 'Less area of effect'], ['aura-effect', 'Reduced aura effect'], ['flask-charges', 'Reduced flask charges'], ['steal-charges', 'Monsters steal charges'], ['no-slow', 'Monsters cannot be slowed or stunned']]
    .map(([id, label, enabled]) => ({ id, label, enabled: !!enabled, pattern: '' }));
  const state = {
    config: {
      league: 'Demo', logPath: '', characterName: '', hotkeys: { clipboard: 'F8', snapshot: 'F9', priceCheck: 'Ctrl+D', advancedCheck: 'Ctrl+Alt+D', record: 'Shift+F9', stashSearch: 'Ctrl+Shift+F' }, priceSearch: { auto: true, overlay: true }, checkToast: true,
      inventory: { displayId: null, key: 'Tab', onKey: true, onClick: true, timed: true, intervalMs: 1000, autoCopy: true }, mapRules: rules, activeStrategy: 'st1', strategies: [{ id: 'st1', name: 'Legion', atlasUrl: 'https://example.com/tree' }, { id: 'st2', name: 'Harvest', atlasUrl: '' }, { id: 'st3', name: 'Boss rushing', atlasUrl: '' }],
      stashSearches: [{ name: 'Currency', text: 'currency' }, { name: 'Maps 16', text: '"m q.*1[6-9]"' }, { name: 'Gem regex', text: '"(anoma|diverg|phant).*(blood|enfeeb|frenz|lightning|tempes)"' }, { name: '', text: 'unique' }],
      regex: { map: { avoid: ['thorns-phys', 'no-regen', 'curse-tc'], wantMods: ['action-speed', 'extra-light'], yields: { pack: 25, rarity: 60, currency: 70 }, quality: { currency: 20 } }, vendor: { rgb: true, links: 4 } },
      loadout: [{ name: 'Ambush Scarab of Containment', qty: 2, chaos: null }, { name: 'Map', qty: 1, chaos: 4 }],
    },
    status: {
      log: { ok: true, path: 'Client.txt' }, prices: { count: 5210, league: 'Demo', updatedAt: now, errors: [], loading: false },
      inventory: { keyHook: 'ok', open: true, lastReadAt: now, recognised: 23, error: null, art: { known: 1480, done: 0, total: 0, failed: 0 } }, hotkeys: { clipboard: true, snapshot: true, record: true, priceCheck: false, priceCheckHeld: false, tradeTaken: [] },
      shared: { count: 212, loadedAt: now, error: null, uploaded: 0, canUpload: false, waiting: 0 },
      cloud: (() => { const q = new URLSearchParams(location.search); return { enabled: q.has('account'), signedIn: q.get('account') === 'in', name: q.get('account') === 'in' ? 'Divine4k' : '', waiting: 0, busy: false, error: null, sentAt: now - 4 * 60000 }; })(),
      game: { known: true, front: false },
      update: { current: { sha: 'abc1234def', message: 'Read loot from the inventory' }, latest: { sha: 'fff9999', message: 'Fix poe.ninja item list parsing' }, available: true, checking: false, applying: false, step: '', error: null, checkedAt: now },
    },
    // Open index.html?account=in&role=admin (or moderator) to see the Troubleshooting page and Developer tools.
    trouble: (() => { const q = new URLSearchParams(location.search); const role = q.get('account') === 'in' ? q.get('role') || '' : ''; return { recording: false, busy: '', startedAt: 0, video: false, maxMs: 480000, sending: null, can: !!role, admin: role === 'admin', rev: 1 }; })(),
    leagues: [{ id: 'Demo', name: 'Demo league' }], displays: [{ id: 1, label: 'Screen 1 (2560x1440)' }, { id: 2, label: 'Screen 2 (1920x1080)' }],
    version: '0.0.0', packaged: false,
    learned: ['Alchemy Shard', 'Chaos Orb', 'Legion Thread', '(ignored items)'], itemsRev: '1', doubts: [{ id: 'inv:3', name: 'Chaos Orb', qty: 8, image: 'data:image/gif;base64,R0lGODlhAQABAIAAAGKv0AAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', options: ['Eldritch Chaos Orb'] }],
    notice: { text: 'Saved: Chaos Orb.', bad: false, at: now },
    unknown: [{ id: 1, qty: 3, at: now, here: true, guesses: [{ name: 'Vaal Orb', score: 78 }, { name: 'Orb of Fusing', score: 61 }, { name: 'Exalted Orb', score: 55 }], image: 'data:image/gif;base64,R0lGODlhAQABAIAAAGKv0AAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==' }],
    priceCheck: null,
    tradeCheck: {
      at: now, rev: 2, filtersRev: 0, inGame: false, ninja: null, state: 'done', error: '', total: 37, searchedAt: now - 4000, url: 'https://www.pathofexile.com/trade/search/Demo/abc123',
      icon: boots, iconW: 2, iconH: 2, compare: { label: '+# total maximum Life', mine: 88, lower: false },
      summary: { total: 37, low: 45, median: 80 },
      // the advanced check's band, as it looks with its answer in (Settings, Price check)
      adv: { state: 'done', kind: 'score', worth: true, source: 'near', near: { id: 'most', lines: 3, dropped: '8% reduced Mana Cost of Skills' }, closer: null, lines: [{ text: '+88 total maximum Life', total: 61, price: 48, verdict: 'some' }, { text: '30% increased Movement Speed', total: 412, price: 6, verdict: 'carries' }, { text: '8% reduced Mana Cost of Skills', total: 37, price: 70, verdict: 'little' }], step: 0, score: 231, fits: ['life builds'], parts: [{ as: 'movement speed', share: 45 }, { as: 'life', share: 38 }, { as: 'resistances', share: 16 }], unknown: [],
        low: 60, typical: 75, high: 95, sure: 'fair', speed: 'fast', seen: 10, fresh: 7, total: 46, facts: ['46 like it listed', '7 of the 10 seen listed within a day'], why: '', url: 'https://www.pathofexile.com/trade/search/Demo/adv123', base: { chaos: 12, what: 'Two-Toned Boots, item level 86' }, said: '' },
      filters: {
        ok: true, rarity: 'Rare', title: 'Kraken Spark, Two-Toned Boots', name: '', offline: false, sockets: 'R-G-B B', itemLevel: 86,
        type: { value: 'Two-Toned Boots', enabled: false }, category: { id: 'armour.boots', label: 'Boots', enabled: true },
        flags: [{ key: 'corrupted', label: 'Not corrupted', value: false, enabled: true }, { key: 'ilvl', label: 'Item level 86 or higher', value: 86, enabled: false }],
        props: [{ key: 'ar', label: 'Armour', group: 'armour_filters', value: 251, min: 226, enabled: false }, { key: 'ev', label: 'Evasion Rating', group: 'armour_filters', value: 251, min: 226, enabled: false }],
        stats: [
          { key: 'pseudo:life', text: '+88 total maximum Life', kind: 'pseudo', ids: ['x'], value: 88, min: 79, max: null, enabled: true, tiers: [2], mark: { verdict: 'some', total: 61, price: 48, ref: 70 } },
          { key: 'pseudo:res', text: '+70% total Elemental Resistance', kind: 'pseudo', ids: ['x'], value: 70, min: 63, max: null, enabled: true, tiers: [1, 4] },
          { key: 'stat:0', text: '30% increased Movement Speed', kind: 'explicit', ids: ['x'], value: 30, min: 27, max: null, enabled: true, tiers: [2], mark: { verdict: 'carries', total: 412, price: 6, ref: 70 } },
          { key: 'stat:1', text: '35% increased Armour and Evasion', kind: 'fractured', ids: ['x'], value: 35, min: 32, max: null, enabled: false, tiers: [3] },
          { key: 'stat:3', text: '+1 to Level of Socketed Gems', kind: 'corruption', ids: ['x'], value: 1, min: 1, max: null, enabled: false },
          { key: 'stat:2', text: '8% reduced Mana Cost of Skills', kind: 'crafted', ids: ['x'], value: -8, min: null, max: -7, negated: true, enabled: false, mark: { verdict: 'little', total: 37, price: 70, ref: 70 } },
        ],
        unknown: [],
        presets: {
          stats: { category: true, type: false, 'flag:corrupted': true, 'flag:ilvl': false, 'prop:ar': false, 'prop:ev': false, 'stat:pseudo:life': true, 'stat:pseudo:res': true, 'stat:stat:0': true, 'stat:stat:1': false, 'stat:stat:2': false },
          base: { category: false, type: true, 'flag:corrupted': true, 'flag:ilvl': true, 'prop:ar': false, 'prop:ev': false, 'stat:pseudo:life': false, 'stat:pseudo:res': false, 'stat:stat:0': false, 'stat:stat:1': false, 'stat:stat:2': false },
        },
      },
      listings: [
        { id: 'z', price: { amount: 8, currency: 'chaos' }, chaos: 8, seller: 'Cheap_Charlie', status: 'online', listedAt: now - 9 * 86400000, itemLevel: 84, corrupted: false, name: 'Dusk Trail, Two-Toned Boots', icon: boots, w: 2, h: 2, sockets: 'R-G B', cmp: 81, bait: true },
        { id: 'a', price: { amount: 45, currency: 'chaos' }, chaos: 45, seller: 'Zana_Mapper', status: 'instant', listedAt: now - 40 * 60000, itemLevel: 85, corrupted: false, name: 'Dusk Trail, Two-Toned Boots', icon: boots, w: 2, h: 2, sockets: 'R-G-B-B', cmp: 92,
          detail: { name: 'Dusk Trail', base: 'Two-Toned Boots', rarity: 'rare', ilvl: 85, corrupted: false, props: [['Quality', '+20%'], ['Armour', '226'], ['Energy Shield', '48']],
            mods: [{ text: '+12% to Fire and Lightning Resistances', kind: 'implicit' }, { text: '30% increased Movement Speed', kind: 'explicit' }, { text: '+92 to maximum Life', kind: 'explicit' }, { text: '+41% to Cold Resistance', kind: 'explicit' }, { text: '+38% to Lightning Resistance', kind: 'fractured' }, { text: '+28% to Fire Resistance', kind: 'crafted' }] } },
        { id: 'b', price: { amount: 80, currency: 'chaos' }, chaos: 80, seller: 'KiracsApprentice', status: 'online', listedAt: now - 5 * 3600000, itemLevel: 86, corrupted: false, name: 'Storm Spur, Two-Toned Boots', icon: boots, w: 2, h: 2, sockets: 'G-G B', cmp: 86 },
        { id: 'd', price: { amount: 95, currency: 'chaos' }, chaos: 95, seller: 'Helena_Lux', status: 'instant', listedAt: now - 19 * 3600000, itemLevel: 86, corrupted: false, name: 'Storm Spur, Two-Toned Boots', icon: boots, w: 2, h: 2, sockets: 'B-B-R-G', cmp: 100 },
        { id: 'c', price: { amount: 1, currency: 'divine' }, chaos: 212, seller: 'NikoTheMad', status: 'afk', listedAt: now - 3 * 86400000, itemLevel: 84, corrupted: false, name: 'Gale Stride, Two-Toned Boots', icon: boots, w: 2, h: 2, sockets: 'R R', cmp: 79 },
      ],
    },
    mapCheck: {
      at: now, name: 'Strand Map', tier: 16, quantity: 92, packSize: 33, corrupted: false, unidentified: false, dangerCount: 1,
      mods: [
        { mod: 'Rare Monsters have Physical Thorns reflecting 800 Physical Damage', dangerous: true, labels: ['Physical thorns (was reflect)'] },
        { mod: 'Area contains many Totems', dangerous: false, labels: [] },
        { mod: 'Monsters have 30% increased Area of Effect', dangerous: false, labels: [] },
        { mod: '+40% Monster Fire Resistance', dangerous: false, labels: [] },
      ],
    },
    inventoryRev: 1,
    summary: { now, startedAt: runs[0].startedAt, currentId: 'r4', away: false, location: {}, divine: 212, coins: { chaos: dot('#c9a227'), divine: dot('#e8dcc0') }, runs, totals, clock: { ms: 24 * 60000, running: true, paused: false, leftAt: null, idleMs: 300000 } },
    sessions: [
      { id: 's2', strategyId: 'st1', startedAt: now - 26 * 3600000, endedAt: now - 24 * 3600000, divine: 205, totals: { ...totals, maps: 3, net: 1890, netPerHour: 945, elapsedMs: 2 * 3600000 } },
      { id: 's1', strategyId: 'st2', startedAt: now - 51 * 3600000, endedAt: now - 50 * 3600000, divine: 198, totals: { ...totals, maps: 3, net: -40, netPerHour: -40, elapsedMs: 3600000 } },
    ],
  };
  // A stand-in inventory picture: coloured dots on the slot background.
  const gridImage = () => {
    const cols = ['#c9a227', '#8e6bd1', '#3aa6a6', '#a83232', '#5b8dd9', '#6aa84f'];
    let dots = '';
    for (let k = 0; k < 47; k++) dots += `<circle cx="${(k % 12) * 52 + 26}" cy="${Math.floor(k / 12) * 52 + 26}" r="17" fill="${cols[k % 6]}"/>`;
    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 624 260"><rect width="624" height="260" fill="#04041d"/>${dots}</svg>`)}`;
  };
  const snapCells = () => Array.from({ length: 47 }, (_, k) => ({ cell: k, status: k % 11 === 4 ? 'skipped' : k === 17 ? 'unknown' : k % 9 === 3 ? 'remembered' : 'item', name: k % 11 === 4 || k === 17 ? null : 'Chaos Orb', qty: (k % 20) + 1, each: 1, total: (k % 20) + 1, carried: k < 3 || k === 4, carriedQty: k < 3 || k === 4 ? (k % 20) + 1 : (k === 5 ? 2 : 0), how: k === 21 ? 'doubt' : null, icon: k % 11 === 4 || k === 17 ? null : dot(['#e8dcc0', '#8e6bd1', '#d4a017', '#3aa6a6', '#5b8dd9', '#c9a227'][k % 6]) }));
  const offer = (id, dir, player, item, qty, price, tab, left, top, more) => ({
    id, dir, player, item, qty, price, league: 'Demo', tab, left, top, note: '', at: now - id * 47000, lastAt: now, asks: 1,
    state: 'new', here: false, thanked: false, soldAlready: false, value: null, market: null, low: false, next: dir === 'in' ? 'invite' : 'hideout', nextLabel: '', waiting: '', grid: tab ? 12 : 0, ...more,
  });
  const KEYS = { hotkeys: { clipboard: 'F8', snapshot: 'F9', priceCheck: 'Ctrl+D', advancedCheck: 'Ctrl+Alt+D', record: 'Shift+F9', stashSearch: 'Ctrl+Shift+F' }, trade: { next: 'F2', dismiss: 'F3', layout: 'Shift+F2', invite: '', trade: '', busy: '', still: '', whisper: '', hideout: 'F5', remaining: '' } };
  state.config.trade = { enabled: true, overlay: true, position: 'bottom', offsetX: 0, offsetY: 0, sound: false, hotkeys: { ...KEYS.trade }, auto: { thankSold: true, kickSold: true, thankBought: false, leaveBought: false, homeBought: false, joinHideout: false, ignoreSold: false, closeBoughtSec: 0 }, messages: { thanks: 'Thank you, good luck!', busy: 'I am busy right now.', sold: 'Sorry, {item} is already sold.', still: 'Hi, are you still interested in {item} for {price}?' } };
  state.status.hotkeys.layout = true; state.status.hotkeys.tradeNext = true; state.status.hotkeys.tradeDismiss = true;
  state.trade = {
    afk: false, divine: 212, canSend: true, seen: { whispers: 5, offers: 3, lastWhisperAt: now }, enabled: true, hotkeys: state.config.trade.hotkeys,
    overlayInfo: { on: true, helper: true, front: 'PathOfExile', allowed: true, layoutOpen: false },
    defaultMessages: { thanks: 'Thank you, good luck!', busy: 'I am busy right now. I will invite you in a few minutes if you can wait.', sold: 'Sorry, {item} is already sold.', still: 'Hi, are you still interested in {item} for {price}?' },
    labels: { invite: 'Invite', trade: 'Trade', thanks: 'Say thanks', kick: 'Kick', hideout: 'Go to hideout', leave: 'Leave party', busy: 'Busy', sold: 'Tell them it is sold', still: 'Still interested?' },
    offers: [
      offer(3, 'in', 'Zana_Mapper', 'Mageblood Heavy Belt', 1, { amount: 180, currency: 'divine' }, 'Big sales', 14, 2, { value: 38160, state: 'here', here: true, next: 'trade', waiting: 'In your hideout', grid: 24, group: 'mb', buyers: 2, noShow: 1, unique: true, icon: dot('#b8763a'), past: [{ at: now - 3 * 86400000, dir: 'in', item: 'The Brass Dome Gladiator Plate', qty: 1, price: { amount: 1.5, currency: 'divine' } }], playerNote: 'Buys belts for a build guide.', live: { state: 'done', at: now, total: 23, listings: [195, 198, 200, 205, 210].map((n, i) => ({ seller: `Seller_${i + 1}`, price: { amount: n, currency: 'divine' }, chaos: n * 212, listedAt: now - (i + 1) * 3600000, bait: false })) } }),
      offer(5, 'in', 'Einhar_Fan', 'Mageblood Heavy Belt', 1, { amount: 180, currency: 'divine' }, 'Big sales', 14, 2, { value: 38160, grid: 24, next: 'invite', sales: 4, at: now - 20000, lastAt: now - 20000, group: 'mb', buyers: 2 }),
      offer(2, 'in', 'xXCurrencyFlipXx', 'Chaos Orb', 400, { amount: 1.5, currency: 'Divine Orb' }, '', 0, 0, { value: 318, market: 400, low: true, asks: 2, haggle: true, counter: { amount: 1.2, currency: 'div' }, icon: dot('#c9a227') }),
      offer(1, 'out', 'KiracsApprentice', 'The Nurse', 1, { amount: 75, currency: 'chaos' }, 'cards', 4, 9, { value: 75, market: 78, state: 'there', next: null, waiting: 'Waiting for the seller to trade' }),
    ],
    days: [0, 120, 40, 0, 310, 95, 0, 0, 660, 212, 80, 1450, 430, 1320].map((sold, i) => ({ day: new Date(now - (13 - i) * 86400000).setHours(0, 0, 0, 0), sold, soldCount: sold ? 1 + (i % 4) : 0, bought: i === 13 ? 212 : 0, boughtCount: i === 13 ? 1 : 0 })),
    history: [
      { id: 'h2', dir: 'in', player: 'Einhar_Fan', item: 'Tabula Rasa Simple Robe', qty: 1, price: { amount: 12, currency: 'chaos' }, at: now - 9 * 60000, value: 12 },
      { id: 'h1', dir: 'out', player: 'NikoTheMad', item: 'Ambush Scarab of Containment', qty: 20, price: { amount: 1, currency: 'divine' }, at: now - 55 * 60000, value: 212 },
    ],
    totals: { soldToday: { count: 4, chaos: 1320, unpriced: 0 }, boughtToday: { count: 1, chaos: 212, unpriced: 0 }, soldAll: { count: 31, chaos: 20400, unpriced: 2 }, boughtAll: { count: 9, chaos: 3150, unpriced: 0 } },
  };
  let listener = () => {};
  const merge = (base, patch) => {
    for (const [k, v] of Object.entries(patch)) base[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' ? merge({ ...base[k] }, v) : v;
    return base;
  };
  window.api = {
    // The trade book for the Trade page's History, Numbers and People parts: made-up trades over two weeks.
    tradeBook: async () => {
      const items = [['The Brass Dome Gladiator Plate', 318], ['Tabula Rasa Simple Robe', 12], ['Divine Orb', 212], ["Inpulsa's Broken Heart Sadist Garb", 380], ['Lifesprig Driftwood Wand', 5]];
      const who = ['Einhar_Fan', 'Zana_Mapper', 'NikoTheMad', 'Alva_Temple', 'JunOrtoi', 'Kirac_Scout'];
      const history = [], missed = [];
      for (let i = 0; i < 60; i++) {
        const [item, c] = items[i % items.length], at = now - i * 5.3 * 3600000, player = who[(i * 7) % who.length];
        if (i % 4 === 3) missed.push({ at, player: who[(i * 5) % who.length], item, qty: 1, price: { amount: c, currency: 'chaos' }, invited: i % 8 === 3, came: false, value: c });
        else history.push({ id: `d${i}`, dir: i % 9 === 0 ? 'out' : 'in', player, item, qty: 1, price: { amount: c, currency: 'chaos' }, at, askedAt: at - (40 + (i % 5) * 35) * 1000, value: c });
      }
      const sellers = [['Pell_Arrow', 2.6, true], ['Sable_Wick', 2.9], ['Dunmoor', 3], ['Marrow_Finch', 3], ['Ilse_Thorn', 3.1], ['Corvin_Ash', 3.4]];
      const wants = [
        { id: 'w1', name: 'Ashes of the Stars Onyx Amulet', icon: dot('#7fb0d8'), at: now, searchedAt: now - 120000, url: 'https://www.pathofexile.com/trade/search/Demo/abc', asked: { Sable_Wick: now - 130000, Dunmoor: now - 40000 }, limit: { amount: 3.2, currency: 'divine' }, limitValue: 3.2 * 212, done: 0, error: '',
          listings: sellers.map(([seller, n, bait], i) => ({ seller, price: { amount: n, currency: 'divine' }, chaos: n * 212, status: i === 4 ? 'afk' : 'online', listedAt: now - (i + 1) * 1500000, bait: !!bait, whisper: `@${seller} Hi, I would like to buy your Ashes of the Stars` })) },
        { id: 'w2', name: 'Lethal Pride Timeless Jewel', icon: null, at: now, searchedAt: 0, url: '', asked: {}, limit: null, limitValue: null, done: 0, error: '', listings: [] },
        { id: 'w3', name: 'Large Cluster Jewel', icon: null, at: now, searchedAt: now, url: '', asked: {}, limit: null, limitValue: null, done: now - 86400000, paid: { amount: 40, currency: 'chaos' }, error: '', listings: [] },
      ];
      return { rev: 1, notes: { Zana_Mapper: 'Buys Brass Domes. Whisper when I find one.' }, history, missed, wants };
    },
    onTrade: (cb) => setTimeout(() => cb(state.trade), 0), overlaySize: () => {},
    onCheck: (cb) => setTimeout(() => cb({ ...state.tradeCheck, divine: 212, auto: true, sockets: true, league: 'Keepers', coins: { chaos: dot('#c9a227'), divine: dot('#e8e4dc') } }), 0), checkSize: () => {}, checkKeys: () => {}, onCheckPress: (cb) => { window.demoPress = cb; },
    // The stash searches menu, opened as search.html in a browser.
    onSearches: (cb) => setTimeout(() => cb({ key: 'Ctrl+Shift+F', entries: state.config.stashSearches.map((x, i) => ({ i, name: x.name || x.text, text: x.text, long: x.text.length > 250 })) }), 0), searchSize: () => {}, onSearchPress: () => {},
    // Settings changed in the preview are kept for as long as the page is open, as the app would keep them.
    getState: async () => state, onState: (cb) => { listener = cb; },
    // The Jewels page needs the real tree and tables: scripts/demo-server.js answers these when
    // it serves the page; opened as a plain file, the page says it needs the app.
    jewels: async (a) => {
      const res = await fetch('/__jewels', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a) }).catch(() => null);
      if (!res) throw new Error('The Jewels page needs the app (or scripts/demo-server.js) to work.');
      const body = await res.json();
      if (body.error) throw new Error(body.error);
      return body.result;
    },
    onJewelProgress: () => {},
    // The Trade page's Search: made-up items, stats and listings, so the page can be looked at in a browser.
    onTradeFindNews: () => {},
    tradeFind: async (a) => {
      const F = window.demoFind = window.demoFind || { saved: [{ name: 'Rare Boots, +90 to maximum Life +1', form: { mode: 'items', item: null, text: '', seller: 'available', filters: { type_filters: { category: { option: 'armour.boots' }, rarity: { option: 'rare' } }, misc_filters: { ilvl: { min: 84 } }, trade_filters: { price: { max: 2, option: 'divine' } } }, groups: [{ type: 'and', min: '', max: '', off: false, stats: [{ ref: '+# to maximum Life', kind: 'any', kinds: ['explicit', 'crafted'], min: 90, max: '', weight: '', off: false }, { ref: '#% increased Movement Speed', kind: 'explicit', kinds: ['explicit', 'implicit'], min: 30, max: '', weight: '', off: false }] }], sort: { by: 'price', dir: 'asc' }, bulk: { want: [], have: [], minimum: '', seller: 'online' } } }], last: null, site: false };
      // The filter list itself is the app's own copy, loaded on first ask.
      if (!window.TradeFilters) await new Promise((r) => { const sc = document.createElement('script'); sc.src = '../core/tradeFilters.js'; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); });
      const sellers = ['Pell_Arrow', 'Sable_Wick', 'Dunmoor', 'Marrow_Finch', 'Ilse_Thorn', 'Corvin_Ash', 'Hale_Brook', 'Osric_Vane', 'Tamsin_Reed', 'Wren_Calder'];
      const make = (n, from) => Array.from({ length: n }, (_, k) => { const i = from + k, instant = i % 3 === 1; return { id: `f${i}`, price: { amount: i ? 0.8 + i * 0.3 : 0.2, currency: 'divine' }, chaos: (i ? 0.8 + i * 0.3 : 0.2) * 212, seller: sellers[i % sellers.length], status: instant ? 'instant' : i % 5 === 4 ? 'afk' : 'online', listedAt: now - (i + 1) * 2700000, itemLevel: 84 + (i % 3), corrupted: i % 6 === 5, name: `${['Dusk Spur', 'Gale Trail', 'Rune Stride', 'Viper Road'][i % 4]}, Two-Toned Boots`, icon: dot(['#8a7f6a', '#6f8aa0', '#9a7a8f'][i % 3]), base: 'Two-Toned Boots', w: 2, h: 2, sockets: 'R-G-B B', cmp: null, bait: i === 0, whisper: instant ? '' : `@${sellers[i % sellers.length]} Hi, I would like to buy your boots`, asked: 0, travel: instant && F.site,
        detail: { name: 'Dusk Spur', base: 'Two-Toned Boots', rarity: 'rare', ilvl: 84 + (i % 3), corrupted: i % 6 === 5, mirrored: false, split: false, sockets: 'R-G-B B', influences: i % 2 ? ['Hunter'] : [], flags: [i % 4 === 1 ? 'Fractured' : '', i % 6 === 5 ? 'Corrupted' : ''].filter(Boolean), note: i % 3 ? '~b/o 1.5 divine' : '', props: [['Quality', '+20%', true], ['Armour', '236', true], ['Evasion Rating', '241', true]], reqs: [['Level', '70'], ['Str', '62'], ['Dex', '62']], dps: null, affixes: { prefixes: 2, suffixes: 3, max: 3 },
          mods: [{ text: '+12% to Fire and Cold Resistances', kind: 'implicit', tier: 1, side: '', range: '8-12' }, { text: '+41% to Chaos Resistance', kind: 'fractured', side: 'suffix', tier: 2, name: 'of Exile', range: '36-40', level: 81 }, { text: `+${92 + i} to maximum Life`, kind: 'explicit', side: 'prefix', tier: 1, name: 'Rapturous', range: '90-99', level: 82 }, { text: '30% increased Movement Speed', kind: 'explicit', side: 'prefix', tier: 2, name: 'Gazelle\'s', range: '30-34', level: 55 }, { text: '+41% to Lightning Resistance', kind: 'explicit', side: 'suffix', tier: 3, name: 'of Ephij', range: '36-41', level: 60 }, { text: '+38% to Cold Resistance', kind: 'crafted' }] } }; });
      F.live = F.live || { searches: [], feed: [], max: 10 };
      const view = () => ({ live: F.live, league: 'Keepers', busy: false, saved: F.saved, site: { in: F.site, name: F.site ? 'Exile#1234' : '', window: false }, canType: true, last: F.last && { ...F.last, listings: F.last.listings.map((l) => ({ ...l, travel: l.status === 'instant' && F.site })) } });
      if (a.op === 'lists') { const T = window.TradeFilters; return { groups: T.BUILT_IN, from: 'site', statGroups: T.STAT_GROUPS, sellers: T.SELLERS, bulkSellers: T.BULK_SELLERS, kinds: { explicit: 'Explicit', implicit: 'Implicit', crafted: 'Crafted', fractured: 'Fractured', enchant: 'Enchant', pseudo: 'Pseudo' } }; }
      if (a.op === 'clean') return { form: a.form && a.form.filters ? a.form : F.saved[0].form };
      if (a.op === 'static') return { items: [['divine', 'Divine Orb', 'Currency'], ['chaos', 'Chaos Orb', 'Currency'], ['exalted', 'Exalted Orb', 'Currency'], ['scarab-of-divinity', 'Scarab of Divinity', 'Scarabs'], ['divine-vessel', 'Divine Vessel', 'Fragments']].filter((x) => x[1].toLowerCase().includes(String(a.text).toLowerCase().trim())).map(([id, label, group]) => ({ id, label, group, image: dot('#c9a96a') })) };
      if (a.op === 'items') return { items: [['Tabula Rasa Simple Robe', 'Tabula Rasa', 'Simple Robe', true, 'Armour'], ['Two-Toned Boots', '', 'Two-Toned Boots', false, 'Armour'], ['Headhunter Leather Belt', 'Headhunter', 'Leather Belt', true, 'Accessories']].filter((x) => x[0].toLowerCase().includes(String(a.text).toLowerCase().trim())).map(([label, name, type, unique, group]) => ({ label, name, type, disc: '', unique, group })) };
      if (a.op === 'stats') return { stats: [['+# to maximum Life', ['explicit', 'implicit', 'crafted', 'fractured']], ['#% increased Movement Speed', ['explicit', 'implicit']], ['+#% to Cold Resistance', ['explicit', 'crafted']], ['+# to maximum Life per 10 Dexterity', ['explicit']]].filter((x) => String(a.text).toLowerCase().split(/\s+/).filter(Boolean).every((w) => x[0].toLowerCase().includes(w))).map(([ref, kinds]) => ({ ref, kinds })) };
      if (a.op === 'search' && a.form.mode === 'bulk') { await new Promise((r) => setTimeout(r, 400)); F.last = { mode: 'bulk', form: a.form, name: 'Chaos Orb for Divine Orb', total: 63, at: Date.now(), url: 'https://www.pathofexile.com/trade/exchange/Demo/abc', unknown: [], left: 0, error: '', listings: Array.from({ length: 12 }, (_, i) => ({ id: `b${i}#0`, pay: { amount: 1, currency: 'divine' }, get: { amount: 214 - i * 2, currency: 'chaos' }, price: { amount: 1 / (214 - i * 2), currency: 'divine' }, stock: 400 + i * 130, seller: sellers[i % sellers.length], status: i % 4 === 3 ? 'afk' : 'online', listedAt: now - (i + 1) * 900000, whisper: `@${sellers[i % sellers.length]} Hi, I'd like to buy your ${214 - i * 2} Chaos Orb for my 1 Divine Orb`, asked: 0 })) }; return view(); }
      if (a.op === 'search') { await new Promise((r) => setTimeout(r, 500)); const f = a.form; F.last = { form: f, name: f.item ? f.item.label : f.text || 'Rare Boots, +90 to maximum Life +1', total: 1284, at: Date.now(), url: 'https://www.pathofexile.com/trade/search/Demo/abc', unknown: [], left: 90, error: '', listings: make(10, 0) }; }
      if (a.op === 'more' && F.last) { await new Promise((r) => setTimeout(r, 400)); F.last.listings = F.last.listings.concat(make(10, F.last.listings.length)); F.last.left -= 10; }
      if ((a.op === 'whisper' || a.op === 'travel') && F.last) F.last.listings.find((l) => l.id === a.id).asked = Date.now();
      if (a.op === 'save') F.saved = [{ name: a.form.item ? a.form.item.label : a.form.text || 'Search', form: a.form }].concat(F.saved);
      if (a.op === 'unsave') F.saved = F.saved.filter((s) => s.name !== a.name);
      if (a.op === 'live') { const key = `L${F.live.searches.length}`; F.live.searches.push({ key, name: a.form.item ? a.form.item.label : 'Rare Boots, +90 to maximum Life +1', state: 'live', error: '', since: Date.now(), hits: 3, form: a.form }); F.live.feed = make(3, 20).map((x, i) => ({ ...x, live: key, at: Date.now() - i * 40000 })).concat(F.live.feed); F.live.searches.push({ key: 'Lx', name: 'Headhunter Leather Belt', state: 'closed', error: 'the connection dropped', since: Date.now() - 3600000, hits: 0, form: null }); }
      if (a.op === 'unlive') F.live.searches = F.live.searches.filter((x) => x.key !== a.key);
      if (a.op === 'clearfeed') F.live.feed = [];
      if (a.op === 'signin') F.site = true;
      if (a.op === 'signout') F.site = false;
      return view();
    },
    // The Ultimatum page: a made-up public tab, so the page can be looked at in a browser.
    onUltimatumProgress: () => {},
    ultimatum: async (a) => {
      if (a.op === 'get') return { last: null, busy: false, league: 'Keepers' };
      const kinds = [['Exalted Orb', 4, 14], ['Orb of Scouring', 15, 0.4], ['Chaos Orb', 10, 1], ['Divine Orb', 1, 212], ['Vaal Orb', 12, 0.6], ['Orb of Annulment', 3, 9]];
      const items = [];
      for (let i = 0; i < 46; i++) {
        const [name, count, each] = kinds[i % kinds.length], x = (i * 5) % 12, y = Math.floor(i / 4) % 5;
        const u = { id: `u${i}`, challenge: i % 3 ? 'Survive' : 'Defeat waves of enemies', areaLevel: i % 2 ? 83 : 69, sacrifice: { name, count }, reward: 'Doubles sacrificed Currency', mods: ['Stormcaller Runes II', 'Razor Dance III', 'Hindering Flasks'], tab: 'Ultimatum', x, y, listed: null, note: '' };
        u.value = { kind: 'double', chaos: count * each, cost: count * each, why: `You put in ${count} × ${name} and get twice that back.` };
        if (i === 7) { u.reward = 'Mirrored Rare Item'; u.sacrifice = { name: 'Rare Ring', count: 1 }; u.value = { kind: 'unknown', chaos: null, cost: null, why: 'No price for "Mirrored Rare Item".' }; }
        if (i === 9) { u.reward = "Atziri's Acuity"; u.sacrifice = { name: "Atziri's Step", count: 1 }; u.value = { kind: 'item', chaos: 330, prize: 340, cost: 10, why: "Atziri's Acuity less what you put in." }; }
        u.find = `"${u.sacrifice.name} x${u.sacrifice.count}" "Level: ${u.areaLevel}"`;
        if (!items.some((o) => o.x === x && o.y === y)) items.push(u);
      }
      items.sort((p, q) => (q.value.chaos === null ? -1 : q.value.chaos) - (p.value.chaos === null ? -1 : p.value.chaos));
      const cells = {}; for (const u of items) cells[`${u.x},${u.y}`] = u.id;
      await new Promise((r) => setTimeout(r, 600));
      return { last: { at: Date.now(), account: a.account || 'Name#1234', league: 'Keepers', total: items.length, items, tabs: [{ name: 'Ultimatum', kind: 'slots', cols: 12, rows: 5, cells, count: items.length, shape: 'x 0-59, y 0-0' }, { name: 'MAPS', kind: 'grid', cols: 12, rows: 12, cells: { '0,0': 'u1', '1,0': 'u2', '0,1': 'u3', '5,7': 'u4' }, count: 4, shape: 'x 0-5, y 0-7' }] }, busy: false, league: 'Keepers' };
    },
    setConfig: async (patch) => { merge(state.config, patch); listener(state); return true; },
    action: async (a) => {
      if (a && a.type === 'troubleToggle') {
        const t = state.trouble;
        if (t.recording) { t.recording = false; t.rev++; } else Object.assign(t, { recording: true, startedAt: Date.now(), video: true });
        listener(state);
      }
      if (a && a.type === 'sessionClock') {
        const c = state.summary.clock, ms = c.ms + (c.running ? Date.now() - state.summary.now : 0);
        Object.assign(c, { ms, running: a.id === 'start' || a.id === 'resume', paused: a.id === 'pause' });
        state.summary.now = Date.now(); listener(state);
      }
      // The tracker's recordings: a line with the recording's link goes into the box's text.
      if (a && (a.type === 'troubleTrack' || a.type === 'troubleUntrack') && window.demoTracker) {
        for (const it of window.demoTracker) {
          const recs = (it.recordings || []).filter((r) => r !== a.id);
          it.recordings = a.type === 'troubleTrack' && it.number === Number(a.issue) ? [...recs, a.id] : recs;
        }
      }
      if (a && a.type === 'resetKeys') { merge(state.config, { hotkeys: { ...KEYS.hotkeys }, trade: { hotkeys: { ...KEYS.trade } }, inventory: { key: 'Tab' } }); listener(state); }
      return true;
    },
    // Open index.html?account to look at the registration window, ?account=in for a logged-in one.
    account: async (q) => {
      const c = state.status.cloud;
      if (q.type === 'register' && q.name.toLowerCase() === 'taken') return { error: 'That name is taken. Pick another one.' };
      if (q.type === 'register' || q.type === 'login') Object.assign(c, { signedIn: true, name: q.name, waiting: 0, sentAt: Date.now() });
      if (q.type === 'logout' || q.type === 'delete') Object.assign(c, { signedIn: false, name: '' });
      return { error: '' };
    },
    itemsList: async () => {
      const seen = state.unknown[0].image;
      const pic = (id, extra = {}) => ({ id, seen, sharp: true, by: 'Divine', auto: false, onlyHere: false, over: null, doubt: null, ...extra });
      const row = (name, category, ninja, pictures = [], extra = {}) => ({ name, method: 'picture', icon: null, category, ninja, own: null, chaos: ninja, official: true, counted: true, seen: null, pictures, ...extra });
      const read = (min, source, score) => ({ at: now - min * 60000, source, score });
      const rows = [
        row('Chaos Orb', 'Currency', 1, [pic('mine:0', { auto: true })], { seen: read(2, 'learned', 99) }),
        row('Eldritch Chaos Orb', 'Currency', 27, [pic('mine:1', { doubt: { name: 'Chaos Orb', icon: null } })], { seen: read(40, 'learned', 97) }),
        row('Divine Orb', 'Currency', 212, [], { seen: read(2, 'art', 91) }),
        row('Exalted Orb', 'Currency', 14, [pic('shared:2', { by: 'Marek', sharp: false })], { seen: read(1500, 'shared', 98) }),
        row('Orb of Fusing', 'Currency', 0.3, [], { seen: read(2, 'art', 88) }),
        row('Portal Scroll', 'Currency', 0.01, [pic('mine:4', { auto: true, onlyHere: true, by: '' })], { counted: false, seen: read(2, 'learned', 99) }),
        row('Stacked Deck', 'Currency', 2.1, [], { own: 3, chaos: 3 }),
        row('Vaal Orb', 'Currency', 1.4, [], { official: false }),
        row('Ritual Thread', 'Thread', 3.2, [pic('mine:2', { auto: true })], { seen: read(9, 'learned', 99) }),
        row('Legion Thread', 'Thread', 6.5),
        row('Immortal Astrolabe', 'Astrolabe', 12, [pic('shared:0', { by: 'Marek', sharp: false }), pic('shared:1', { by: 'Anna', sharp: false, over: 'Royal Astrolabe' })]),
        row('Map (Tier 16)', 'Map', 4, [], { method: 'tier', official: false, seen: read(12, 'map', 93) }),
        row('My League Thing', 'Other', null, [pic('mine:6', { onlyHere: true, by: '' })], { official: false }),
      ];
      const labels = { Currency: 'Currency', Thread: 'Threads', Astrolabe: 'Astrolabes', Map: 'Maps', Other: 'Other names' };
      const categories = Object.keys(labels).map((id) => ({ id, label: labels[id], count: rows.filter((r) => r.category === id).length, icon: null }));
      return { me: 'Divine', canUpload: true, named: 3, rows, categories };
    },
    troubleList: async () => [
      { id: '20261124-201500-Divine4k', kind: 'note', images: 0, startedAt: now - 120000, endedAt: now - 120000, by: 'Divine4k', note: 'The Items page shows last league.', sent: null, events: 0, videoBytes: 0 },
      { id: '20261124-170509-Divine4k', startedAt: now - 3600000, endedAt: now - 3600000 + 95000, by: 'Divine4k', note: 'Timer kept running after I went to the hideout.\nIt only stopped when I entered the next map.', sent: { at: now - 3000000, url: 'https://github.com/Divine4k/poeapp-reports/tree/main/recordings/20261124-170509-Divine4k' }, events: 412, videoBytes: 9123456, state: 'fixed', statusBy: 'Divine4k', statusAt: now - 1000000, issue: 12 },
      { id: '20261124-190000-Marek', startedAt: now - 300000, endedAt: now - 300000 + 63000, by: 'Marek', note: 'Overlay covers my flasks after I resize the game.', sent: { at: now - 240000, url: 'https://github.com/Divine4k/poeapp-reports/tree/main/recordings/20261124-190000-Marek' }, events: 230, videoBytes: 6400000, remote: true, seen: false, type: 'suggestion', state: 'in progress', statusBy: 'Divine4k', statusAt: now - 50000 },
      { id: '20261124-181200-Divine4k', startedAt: now - 600000, endedAt: now - 600000 + 41000, by: 'Divine4k', note: '', sent: null, events: 96, videoBytes: 0, videoProblem: 'The screen could not be recorded.' },
    ],
    troubleDetails: async (id) => {
      const list = await window.api.troubleList();
      const m = list.find((r) => r.id === id);
      const ev = [
        { t: 0, kind: 'start', version: 'abc1234', by: 'Divine4k' }, { t: 310.4, kind: 'key', dir: 'down', key: 'Tab' }, { t: 420.9, kind: 'key', dir: 'up', key: 'Tab' },
        { t: 610.2, kind: 'key', dir: 'down', key: 'W' }, { t: 655.7, kind: 'key', dir: 'up', key: 'W' }, { t: 702.1, kind: 'key', dir: 'down', key: 'W' }, { t: 741.3, kind: 'key', dir: 'up', key: 'W' },
        { t: 980.6, kind: 'mouse', dir: 'down', button: 'left', x: 1650, y: 820 }, { t: 1060.0, kind: 'mouse', dir: 'up', button: 'left', x: 1650, y: 820 },
        { t: 1500, kind: 'log', line: '2026/11/24 17:05:11 123456 abc [DEBUG Client 1234] Got Instance Details from login server' },
        { t: 1800, kind: 'log', line: '2026/11/24 17:05:11 123456 abc [INFO Client 1234] : You have entered Celestial Hideout.' },
        { t: 1820, kind: 'state', map: { id: 'r4', name: 'Strand', running: true, deaths: 0, loot: 5, lootValue: 260 } },
        { t: 2400, kind: 'mouse', dir: 'down', button: 'left', x: 1650, y: 820 }, { t: 2900, kind: 'hotkey', job: 'clipboard', key: 'F8' },
        { t: 3100, kind: 'notice', text: 'Counted 3 Chaos Orb as loot from this map.', bad: false }, { t: 5200, kind: 'notice', text: 'The inventory was not open.', bad: true },
        { t: 9000, kind: 'stop' },
      ];
      return { ...m, video: m.videoBytes ? { bytes: m.videoBytes, width: 1600, height: 900, mime: 'video/webm' } : null, events: ev };
    },
    troubleVideo: async () => null,
    troubleNew: async () => '20261124-201500-Divine4k',
    troubleAddImage: async () => '',
    troubleImage: async () => null,
    // Under the hood (open index.html?account=in&role=admin): made-up numbers through the real Diag.
    hoodPage: () => {},
    hood: async (q) => {
      const D = window.Diagnostics;
      if (!window.demoHood || (q && q.op === 'reset')) {
        let t = Date.now() - 31 * 60000;
        const d = window.demoHood = new D.Diag({ now: () => t });
        d.pc = '16 threads (made-up processor), 32 GB memory, Windows_NT 10.0';
        let k = 7;
        const rnd = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
        for (let i = 0; i < 372; i++) {
          t += 5000;
          const busy = i > 200 && i < 230;
          d.sample({ cpu: 0.6 + rnd() * 1.2 + (busy ? 6 + rnd() * 3 : 0), mem: 412 + i * 0.35 + rnd() * 6, pcCpu: 38 + rnd() * 14 + (busy ? 25 : 0), pcFree: 14200 - i * 2, parts: [
            { name: 'Main process', cpu: 0.3 + rnd() * 0.5 + (busy ? 4 : 0), mem: 118 + i * 0.2 }, { name: 'Main window', cpu: 0.2 + rnd() * 0.4, mem: 142 + i * 0.1 }, { name: 'Drawing (GPU)', cpu: 0.1 + rnd() * 0.3, mem: 96 },
            { name: 'Trade overlay', cpu: rnd() * 0.1, mem: 38 }, { name: 'Price check window', cpu: rnd() * 0.2 + (busy ? 1.5 : 0), mem: 44 }, { name: 'Network Service', cpu: rnd() * 0.1, mem: 21 }] });
          d.time('state update: put together', 0.4 + rnd() * 1.6); d.time('state update: sent to the window', 0.3 + rnd()); d.time('window: drawing a state update, mapping page', 0.5 + rnd() * 4);
          if (i % 3 === 0) { d.time('inventory: capture of the screen', 28 + rnd() * 40, '2560x1440'); d.time('inventory: reading the slots', i === 210 ? 212 : 4 + rnd() * 9, '14 recognised'); }
          if (i % 40 === 5) { d.time('price check: copy from the game', 55 + rnd() * 60); d.time('web: trade site, search', 240 + rnd() * 500, 'POST /api/trade/search/Standard -> 200'); d.time('web: trade site, listings', 180 + rnd() * 300); d.time('price check: from the key to the answer', i === 205 ? 3180 : 600 + rnd() * 900, 'gear'); }
          if (i % 60 === 0) d.time('web: poe.ninja', 300 + rnd() * 400);
          if (i % 25 === 0) d.time('file: session.json (the app waits)', 3 + rnd() * 9);
          if (i === 210) d.stall('main process', 236);
          if (i === 215) d.stall('main window', 118);
          if (i === 300) d.error('web: trade site, search', 'POST /api/trade/search/Standard answered 429 (too many requests: the site asks the app to slow down)');
        }
        d.gauge('One state update', 184, 'KB');
        d.facts = { App: '0.53.0, installed', 'Built on': 'Electron 33, Chrome 130', Screens: '2560x1440 at scale 1, 144 Hz; 1920x1080 at scale 1', Game: 'running, in front; log read; keys helper on' };
        d.count('inventory: reading by itself', 118); d.count('inventory: not read, another program was in front', 41); d.count('inventory: looked, and the inventory was not open', 63);
        d.gauge('Main process: its own data', 61, 'MB'); d.gauge('Items named on this PC', 412, ''); d.gauge('Maps in this session', 14, '');
        d.note('hotkey', 'App key Ctrl+D (priceCheck)'); d.note('state', 'Changed: map Strand running, 12 loot (84c)'); d.note('notice', 'No item under the mouse in game.', true);
        d.now = () => Date.now();
      }
      if (q && q.op === 'copy') { try { await navigator.clipboard.writeText(D.report(window.demoHood.snapshot())); } catch (_) { return false; } return true; }
      const snap = window.demoHood.snapshot();
      return { ...snap, log: snap.log.slice(-400), logAll: snap.log.length, every: 5000, lastRun: true };
    },
    dev: async (q) => {
      if (q.type === 'github') return { repo: 'Divine4k/poeapp-reports', hasToken: true, tokenEnd: 'x9Qa', by: 'Divine4k', at: now - 86400000 };
      if (q.type === 'users') return { users: [['Divine4k', 'admin', 31], ['Marek', 'moderator', 12], ['Anna', '', 4], ['newplayer', '', 0]].map(([name, role, sessions], i) => ({ name, role, sessions, last: sessions ? now - i * 86400000 : 0, created: now - (40 - i) * 86400000 })) };
      return { ok: true };
    },
    // The Tracker page (open index.html?account=in&role=admin to see it). Kept while the page is open.
    tracker: async (q) => {
      const day = 86400000;
      const mk = (number, title, status, priority, body, age, extra = {}) => ({ number, parent: null, tab: '', title, body, status, priority, dropped: false, labels: [], progress: window.Steps.progress(body), url: `https://github.com/Divine4k/poeapp/issues/${number}`, by: 'Divine4k', created: now - age * day, updated: now - age * day / 2, closed: status === 'done' || status === 'dropped' ? now - day : 0, ...extra });
      const list = (window.demoTracker = window.demoTracker || [
        mk(14, 'Pick a new name for the app', 'idea', 'normal', 'Map Companion is too narrow now that it does trade and price checks.', 6),
        mk(18, 'Read the items', 'todo', 'normal', '', 2, { parent: 12 }),
        mk(30, 'Timeless jewel search', 'doing', 'high', '', 3, { tab: 'Jewels' }),
        mk(31, 'Use my build', 'testing', 'normal', '', 2, { parent: 30 }),
        mk(32, 'Cluster jewels', 'idea', 'normal', '', 1, { tab: 'Jewels' }),
        mk(19, 'Show the total', 'blocked', 'normal', '', 2, { parent: 12 }),
        mk(20, 'Board view', 'testing', 'normal', '', 1, { parent: 11 }),
        mk(21, 'Map view with lines', 'doing', 'high', '', 1, { parent: 11 }),
        mk(15, 'Heist contract value in the price check', 'considering', 'low', '', 3),
        mk(12, 'Price checker', 'todo', 'high', 'Read a whole stash tab and price it.\n\n- [x] Find the tab grid\n- [ ] Read the items\n- [ ] Show the total', 9, { recordings: ['20261124-170509-Divine4k'] }),
        mk(16, 'More map pictures (Crimson Temple, Cemetery)', 'hold', 'normal', '', 2, { labels: ['look'] }),
        mk(11, 'Tracker page', 'doing', 'high', '- [x] Issues on GitHub\n- [x] The board\n- [ ] Claude works from it', 1),
        mk(9, 'Bundle Inter font', 'done', 'normal', '', 20),
        mk(8, 'Separate launcher window', 'dropped', 'normal', '', 25, { dropped: true }),
      ]);
      if (q.type === 'list') return { repo: state.config.trackerRepo || 'Divine4k/poeapp', items: list.map((i) => ({ ...i })) };
      if (q.type === 'add') { const it = mk(Math.max(...list.map((i) => i.number)) + 1, q.title, q.status || 'idea', 'normal', '', 0, { parent: q.parent ?? null, tab: q.tab && q.tab !== 'Main' ? q.tab : '' }); list.push(it); return { item: { ...it } }; }
      if (q.type === 'notes') { const it = list.find((i) => i.number === q.number); return { notes: (it && it.noteList) || [] }; }
      if (q.type === 'addNote') { const it = list.find((i) => i.number === q.number); const n = { id: Date.now(), by: 'Divine4k', at: Date.now(), text: q.text }; it.noteList = [...(it.noteList || []), n]; it.notes = it.noteList.length; return { note: n }; }
      if (q.type === 'renameTab') { for (const i of list) if (i.tab === q.from) i.tab = q.to; return { from: q.from, to: q.to }; }
      if (q.type === 'removeTab') { for (const i of list) if (i.tab === q.name) i.tab = ''; return { name: q.name }; }
      if (q.type === 'delete') { const at = list.findIndex((i) => i.number === q.number); for (const c of list) if (c.parent === q.number) c.parent = null; list.splice(at, 1); return { number: q.number }; }
      if (q.type === 'parent') { const it = list.find((i) => i.number === q.number); it.parent = q.parent; return { item: { ...it } }; }
      if (q.type === 'update') {
        const it = list.find((i) => i.number === q.number);
        Object.assign(it, q.patch, { updated: Date.now() }); if (q.patch.tab !== undefined) it.tab = q.patch.tab === 'Main' ? '' : q.patch.tab; if (q.patch.tags) { it.labels = q.patch.tags; delete it.tags; }
        it.progress = window.Steps.progress(it.body); it.dropped = it.status === 'dropped'; it.closed = it.status === 'done' || it.status === 'dropped' ? it.closed || Date.now() : 0;
        return { item: { ...it } };
      }
      return { error: 'Unknown request.' };
    },
    runSnapshot: async (id) => ({ cols: 12, rows: 5, trips: (id === 'r3' || id === 'r4' ? [1, 2] : [1]).map((trip) => ({ trip, at: now, image: gridImage(), cells: trip === 2 ? snapCells().map((c) => ({ ...c, carried: true, carriedQty: c.qty })) : snapCells() })) }),
    savedSession: async (id) => { const x = state.sessions.find((q) => q.id === id); return { ...x, runs: runs.slice(0, 3) }; },
    inventory: async () => {
      const img = state.unknown[0].image;
      const mk = (cell, status, name, qty, each, source, score) => ({ cell, status, name, qty, each, total: each * qty, source, score, guess: status === 'unknown' ? { name: 'Vaal Orb', score: 61 } : null, image: img });
      return { rev: 1, at: now, cols: 12, rows: 5, cells: [mk(0, 'item', 'Chaos Orb', 20, 1, 'art', 97), mk(1, 'item', 'Divine Orb', 2, 212, 'learned', 99), mk(2, 'unknown', null, 17, 0), mk(12, 'remembered', 'Vaal Orb', 9, 0.6), mk(13, 'skipped', null, 0, 0), mk(14, 'item', 'Abyss Thread', 6, 5.5, 'shared', 98)] };
    },
    priceCategories: async () => ({ chaosIcon: dot('#c9a227'), divineIcon: dot('#e8dcc0'), groups: [{ group: 'General', categories: [{ id: 'Currency', label: 'Currency', count: 108, icon: dot('#c9a227') }, { id: 'Fragment', label: 'Fragments', count: 66, icon: dot('#b5651d') }, { id: 'Thread', label: 'Threads', count: 10, icon: dot('#8e6bd1') }, { id: 'Essence', label: 'Essences', count: 105, icon: dot('#3aa6a6') }] }, { group: 'Equipment and gems', categories: [{ id: 'UniqueWeapon', label: 'Unique Weapons', count: 400, icon: dot('#a83232') }, { id: 'SkillGem', label: 'Skill Gems', count: 8123, icon: dot('#5b8dd9') }] }, { group: 'Atlas', categories: [{ id: 'Map', label: 'Maps', count: 300, icon: dot('#6aa84f') }] }] }),
    priceList: async () => ({ total: 108, rows: [['Mirror of Kalandra', 190000, 4, 12000], ['Divine Orb', 212, 41, 19388425], ['Exalted Orb', 14, -8, 420000], ['Legion Thread', 5.9, 305, 732000], ['Chaos Orb', 1, null, null]].map(([name, chaos, change, volume], i) => ({ name, chaos, change, volume, icon: dot(['#d7d7e0', '#e8dcc0', '#d4a017', '#8e6bd1', '#c9a227'][i]), listings: null, category: 'Currency', spark: change == null ? null : [0, change * 0.2, change * (i % 2 ? 0.9 : 0.4), change * 0.6, change * 0.8, change] })) }),
    logCheck: async () => ({ path: 'D:\\SteamLibrary\\steamapps\\common\\Path of Exile\\logs\\Client.txt', ok: true, error: null, now, stats: { size: 48234567, modifiedAt: now - 4000, bytes: 9000, lines: 212, lastGrowthAt: now - 4000 }, inMap: false, mapName: null, location: { kind: 'other', code: 'JungleValley_Atlas', name: 'Jungle Valley' },
      trace: [{ at: now - 4000, raw: '[DEBUG Client 1234] Generating level 83 area "JungleValley_Atlas" with seed 123456', type: 'area', kind: 'other', code: 'JungleValley_Atlas', did: 'Nothing: the area name "JungleValley_Atlas" does not begin with "Map", so it is not treated as a map' }, { at: now - 3000, raw: '[INFO Client 1234] : You have entered Jungle Valley.', type: 'entered', did: '' }, { at: now - 90000, raw: '[DEBUG Client 1234] Generating level 60 area "HideoutCrucible" with seed 1', type: 'area', kind: 'hideout', code: 'HideoutCrucible', did: 'Nothing: hideout or town, no map running' }] }),
    search: async (q) => Object.keys(price).filter((n) => n.toLowerCase().includes(q.toLowerCase())).map((name) => ({ name, chaos: price[name] })),
  };
})();
