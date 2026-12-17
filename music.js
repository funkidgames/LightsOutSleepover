/* FunKid Games settings bar + music player.
   Every song here is an original tune made right in the browser with Web Audio
   (no recordings, no downloads). Players make their own playlists, saved on this device. */
(function () {
  'use strict';

  // ---------- Original songs ----------
  // m: melody in 8th notes, numbers = semitones above the key, "." rest, "-" hold. "|" is just for reading.
  // c: chord root for each bar (8 steps). b: bass per step (1 root, 5 fifth, 8 octave, . rest).
  // d: drums per step (k kick, s snare, h hat, x kick+hat, . rest).
  var SONGS = [
    { id: 'banana', name: 'Banana Boogie', emoji: '🍌', key: 60, bpm: 128, wave: 'square',
      m: '0 4 7 4 9 7 4 . | 5 9 12 9 14 12 9 . | 7 11 14 11 12 - 11 9 | 5 4 2 4 0 - . .',
      c: [0, 5, 7, 0], b: '1.1.5.1.', d: 'x.hsk.hs' },
    { id: 'rocket', name: 'Rocket Recess', emoji: '🚀', key: 62, bpm: 140, wave: 'sawtooth',
      m: '0 . 0 7 . 7 12 - | 10 - 9 7 5 - 7 . | 0 . 0 7 . 7 12 14 | 15 - 14 12 10 - 12 .',
      c: [0, 0, 5, 7], b: '1818181 8', d: 'k.skk.s.' },
    { id: 'pixel', name: 'Pixel Picnic', emoji: '🧺', key: 65, bpm: 116, wave: 'square',
      m: '12 7 4 7 12 - 14 12 | 9 5 0 5 9 - 11 9 | 7 4 0 4 7 9 11 12 | 14 - 12 - 7 - . .',
      c: [0, 5, 7, 7], b: '1.5.1.5.', d: 'k.h.s.h.' },
    { id: 'marsh', name: 'Moonlight Marshmallow', emoji: '🌙', key: 57, bpm: 84, wave: 'triangle',
      m: '0 - 4 - 7 - 11 - | 9 - 7 - 4 - . . | 5 - 9 - 12 - 9 - | 7 - - - . . . .',
      c: [0, 9, 5, 7], b: '1...5...', d: 'k...s...' },
    { id: 'turtle', name: 'Turbo Turtle', emoji: '🐢', key: 64, bpm: 152, wave: 'square',
      m: '7 7 9 7 12 11 . . | 7 7 9 7 14 12 . . | 7 7 19 16 12 11 9 . | 17 17 16 12 14 12 . .',
      c: [0, 7, 5, 0], b: '1.1.1.1.', d: 'x.hsx.hs' },
    { id: 'bubble', name: 'Bubblegum Bounce', emoji: '🫧', key: 67, bpm: 120, wave: 'triangle',
      m: '0 2 4 . 4 2 0 . | 4 5 7 . 7 5 4 . | 7 9 7 5 4 2 0 . | 2 - 4 - 0 - . .',
      c: [0, 0, 7, 0], b: '1.8.1.8.', d: 'k.hhs.hh' },
    { id: 'dino', name: 'Dino Disco', emoji: '🦖', key: 55, bpm: 118, wave: 'sawtooth',
      m: '12 . 12 . 15 . 12 10 | 7 . 7 . 10 . 7 5 | 3 . 3 5 7 . 10 . | 12 - - - . . . .',
      c: [0, 5, 3, 7], b: '18181818', d: 'xhshxhsh' },
    { id: 'snow', name: 'Snow Day Shuffle', emoji: '❄️', key: 62, bpm: 104, wave: 'triangle',
      m: '4 . 4 . 4 - . . | 4 . 4 . 4 - . . | 4 . 7 . 0 . 2 . | 4 - - - . . . .',
      c: [0, 0, 5, 7], b: '1.5.1.5.', d: 'k.h.s.hh' },
    { id: 'jungle', name: 'Jungle Jump', emoji: '🐒', key: 60, bpm: 134, wave: 'square',
      m: '0 3 5 7 . 7 10 7 | 5 . 3 . 0 - . . | 0 3 5 7 . 10 12 10 | 7 . 5 3 5 - . .',
      c: [0, 5, 0, 7], b: '1.1.5.5.', d: 'k.skk.sh' },
    { id: 'starfish', name: 'Sleepy Starfish', emoji: '⭐', key: 64, bpm: 76, wave: 'sine',
      m: '7 - 4 - 0 - 4 - | 5 - 9 - 7 - . . | 4 - 2 - 0 - 2 - | 4 - - - - - . .',
      c: [0, 5, 0, 7], b: '1...1...', d: '....s...' },
    { id: 'robot', name: 'Robot Rollerskate', emoji: '🤖', key: 58, bpm: 124, wave: 'square',
      m: '0 0 12 0 0 12 0 10 | 7 7 12 7 7 12 7 5 | 3 3 12 3 3 12 3 5 | 7 - 10 - 12 - . .',
      c: [0, 0, 8, 10], b: '1.1.1.1.', d: 'x.hsx.hs' },
    { id: 'poo', name: 'Drive-Thru Poo-Poo Panic', emoji: '💩', key: 60, bpm: 132, wave: 'square',
      m: '0 0 4 7 . 7 9 7 | 5 5 9 12 . 12 . . | 7 7 11 14 . 14 12 11 | 12 . 7 . 0 - . . | 0 0 4 7 . 7 9 7 | 5 5 9 12 . 12 . . | 14 12 11 9 7 5 4 2 | 0 . . . 12 - . .',
      c: [0, 5, 7, 0, 0, 5, 7, 0], b: '1.5.1.5.', d: 'k.hsk.hf' },
    { id: 'toots', name: 'The Toot-Toot Orchestra', emoji: '💨', key: 45, bpm: 104, wave: 'toot',
      m: '0 . 4 . 7 - . . | 5 . 9 . 12 - . . | 7 7 9 7 5 4 2 . | 0 - - . 24 . . . | 0 . 4 . 7 - . . | 5 . 9 . 12 - . . | 12 11 9 7 5 4 2 4 | 0 - - - . 26 24 .',
      c: [0, 5, 7, 0, 0, 5, 7, 0], b: '1.5.1.5.', d: 'k...s...' },
    { id: 'pancake', name: 'Pancake Parade', emoji: '🥞', key: 65, bpm: 112, wave: 'square',
      m: '0 . 4 . 7 . 12 . | 11 . 7 . 9 - . . | 5 . 9 . 12 . 9 . | 7 . 4 . 0 - . .',
      c: [0, 7, 5, 0], b: '1.5.1.5.', d: 'k.s.k.s.' }
  ];
  var BY_ID = {};
  SONGS.forEach(function (s) {
    s.steps = s.m.replace(/\|/g, ' ').trim().split(/\s+/);
    s.bass = s.b.replace(/ /g, '.').split('');
    s.drum = s.d.split('');
    BY_ID[s.id] = s;
  });
  // Real songs play through YouTube's own player (official uploads), so nothing is copied or hosted here.
  var YT_SONGS = [
    { id: 'y-duck', name: 'The Duck Song', by: 'Bryant Oden', emoji: '🦆', yt: 'MtN1YnoL46Q', tag: 'funny' },
    { id: 'y-burgers', name: 'Burgers in the Back', by: 'CaseOh', emoji: '🍔', yt: 'QgOLYPZWK_E', tag: 'funny' },
    { id: 'y-eatit', name: 'Eat It', by: '"Weird Al" Yankovic', emoji: '🍽️', yt: 'ZcJjMnHoIBI', tag: 'funny' },
    { id: 'y-duck4', name: 'The Duck Song 4', by: 'Bryant Oden', emoji: '🍋', yt: 'hVfF_LGGN-Q', tag: 'funny' },
    { id: 'y-pigeon', name: 'One Fat Pigeon', by: 'MXN', emoji: '🐦', yt: 'xgfBur2xThg', tag: 'funny' },
    { id: 'y-meta', name: 'METAMORPHOSIS', by: 'INTERWORLD', emoji: '🏎️', yt: '317RHaFF7Xk', tag: 'phonk' },
    { id: 'y-rapture', name: 'RAPTURE', by: 'INTERWORLD', emoji: '⚡', yt: '7cO4NPBEDSw', tag: 'phonk' },
    { id: 'y-override', name: 'Override', by: 'KSLV Noh', emoji: '🔊', yt: 'e-Z1WSwqkDs', tag: 'phonk' },
    { id: 'y-sahara', name: 'Sahara', by: 'Hensonn', emoji: '🏜️', yt: 'kvHvxKHYMBA', tag: 'phonk' },
    { id: 'y-crystals', name: 'Crystals', by: 'Isolate.exe', emoji: '💎', yt: 'Ov6ymmqp27s', tag: 'phonk' },
    { id: 'y-closeeyes', name: 'Close Eyes', by: 'DVRST', emoji: '🌙', yt: 'OSbhFr5TzkQ', tag: 'phonk' },
    { id: 'y-funkabnormal', name: 'Funk Abnormal', by: '28 Dxze & windscrib', emoji: '🔥', yt: 'XFdZstdPK_s', tag: 'phonk' },
    { id: 'y-happy', name: 'Happy', by: 'Pharrell Williams', emoji: '😊', yt: 'ZbZSe6N_BXs', tag: 'chill' },
    { id: 'y-cantstop', name: "Can't Stop the Feeling!", by: 'Justin Timberlake', emoji: '🕺', yt: 'ru0K8uYEZWw', tag: 'chill' },
    { id: 'y-countonme', name: 'Count on Me', by: 'Bruno Mars', emoji: '🤝', yt: '6k8cpUkKK4c', tag: 'chill' },
    { id: 'y-riptide', name: 'Riptide', by: 'Vance Joy', emoji: '🌊', yt: 'uJ_1HMAGb4k', tag: 'chill' },
    { id: 'y-viva', name: 'Viva La Vida', by: 'Coldplay', emoji: '👑', yt: 'dvgZkm1xWPE', tag: 'chill' }
  ];
  YT_SONGS.forEach(function (s) { BY_ID[s.id] = s; });
  var LIBRARY = YT_SONGS.concat(SONGS);
  function ids(arr) { return arr.map(function (s) { return s.id; }); }
  function tagged(t) { return ids(YT_SONGS.filter(function (s) { return s.tag === t; })); }
  var BUILTIN = [
    { id: '__funny', name: 'Funny', emoji: '🤪', songs: tagged('funny').concat(['poo', 'toots']) },
    { id: '__phonk', name: 'Phonk', emoji: '🏎️', songs: tagged('phonk') },
    { id: '__chill', name: 'Chill', emoji: '😎', songs: tagged('chill') },
    { id: '__all', name: 'FunKid Tunes', emoji: '🎶', songs: ids(SONGS) }
  ];
  var EMOJIS = ['🎵', '🎸', '🥁', '🎹', '🦄', '🐶', '🐱', '🚗', '⚽', '🌈', '🍕', '🔥', '🌊', '💎', '👾', '😎'];
  var ALL = '__funny';

  // ---------- Saved settings ----------
  var KEY = 'funkidMusic';
  var st = { on: false, vol: 0.6, shuffle: false, playlists: [], list: ALL, idx: 0 };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) for (var k in saved) st[k] = saved[k]; } catch (e) {}
  st.playlists = (st.playlists || []).filter(function (p) { return p && p.id; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function getList(id) {
    if (id === '__all_lib') return { id: id, name: 'All songs', emoji: '🎧', songs: ids(LIBRARY) };
    for (var b = 0; b < BUILTIN.length; b++) if (BUILTIN[b].id === id) return BUILTIN[b];
    for (var i = 0; i < st.playlists.length; i++) if (st.playlists[i].id === id) return st.playlists[i];
    return null;
  }
  function playable(list) { return list ? list.songs.filter(function (id) { return BY_ID[id]; }) : []; }
  if (!getList(st.list) || st.list === '__all_lib') { st.list = ALL; st.idx = 0; }

  // ---------- Audio engine ----------
  var ctx = null, master = null, noise = null, timer = null;
  var song = null, step = 0, nextTime = 0, playedUntil = 0, playing = false;
  var SONG_SECONDS = 70;

  function initAudio() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = st.vol * 0.35; master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    var data = noise.getChannelData(0);
    for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function tone(midi, t, dur, type, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq(midi);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, dur));
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function tootNote(midi, t, dur) { // a fart that plays a note
    var f0 = freq(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    var flap = ctx.createOscillator(), fg = ctx.createGain(), wob = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f0; o2.frequency.value = f0 * 0.5;
    o.frequency.setValueAtTime(f0 * 1.04, t); o.frequency.linearRampToValueAtTime(f0, t + 0.05);
    o.frequency.setValueAtTime(f0, t + dur * 0.75); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + dur);
    flap.frequency.value = 22 + Math.random() * 10; fg.gain.value = f0 * 0.06; wob.gain.value = 0.25;
    flap.connect(fg); fg.connect(o.frequency); flap.connect(wob); wob.connect(g.gain);
    lp.type = 'lowpass'; lp.frequency.value = Math.min(2400, f0 * 4); lp.Q.value = 6;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 0.015);
    g.gain.setValueAtTime(0.4, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
    [o, o2, flap].forEach(function (x) { x.start(t); x.stop(t + dur + 0.06); });
  }
  function toot(t) { // silly whoopee-cushion sound
    var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(65, t + 0.28);
    lfo.frequency.value = 28; lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 420;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.32); lfo.start(t); lfo.stop(t + 0.32);
  }
  function hit(kind, t) {
    if (kind === 'f') return toot(t);
    if (kind === 'k') {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.16);
      return;
    }
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gn = ctx.createGain();
    src.buffer = noise; f.type = 'highpass';
    var len = kind === 's' ? 0.12 : 0.04;
    f.frequency.value = kind === 's' ? 1500 : 7000;
    gn.gain.setValueAtTime(kind === 's' ? 0.35 : 0.12, t); gn.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f); f.connect(gn); gn.connect(master); src.start(t); src.stop(t + len + 0.02);
  }
  function scheduleStep(t) {
    var s = song, eighth = 60 / s.bpm / 2;
    var i = step % s.steps.length, tok = s.steps[i];
    var bar = Math.floor(step / 8) % s.c.length, chord = s.c[bar];
    if (tok !== '.' && tok !== '-') {
      var hold = 1, j = i + 1;
      while (j < s.steps.length && s.steps[j] === '-') { hold++; j++; }
      if (s.wave === 'toot') tootNote(s.key + parseInt(tok, 10), t, eighth * hold * 0.85); else
      tone(s.key + parseInt(tok, 10), t, eighth * hold * 0.9, s.wave, s.wave === 'sine' || s.wave === 'triangle' ? 0.35 : 0.13);
    }
    var bn = s.bass[step % s.bass.length];
    if (bn !== '.') tone(s.key - 24 + chord + (bn === '5' ? 7 : bn === '8' ? 12 : 0), t, eighth * 0.9, 'triangle', 0.4);
    var dn = s.drum[step % s.drum.length];
    if (dn === 'x') { hit('k', t); hit('h', t); } else if (dn !== '.') hit(dn, t);
  }
  function tick() {
    if (!playing || !song || song.yt) return;
    while (nextTime < ctx.currentTime + 0.15) {
      if (nextTime >= playedUntil && step % song.steps.length === 0) { next(true); return; }
      scheduleStep(nextTime);
      nextTime += 60 / song.bpm / 2; step++;
    }
  }
  function startSong(s) {
    if (s.yt) { synthOff(); song = s; playing = true; ytPlay(s.yt); render(); return; }
    ytStop();
    if (!initAudio()) return;
    if (ctx.state === 'suspended') ctx.resume();
    song = s; step = 0; nextTime = ctx.currentTime + 0.08;
    // play whole loops of the tune for about SONG_SECONDS
    var loopLen = s.steps.length * 60 / s.bpm / 2;
    playedUntil = nextTime + Math.max(1, Math.round(SONG_SECONDS / loopLen)) * loopLen - 0.01;
    playing = true;
    if (!timer) timer = setInterval(tick, 25);
    render();
  }
  function synthOff() {
    if (ctx && ctx.state === 'running') ctx.suspend();
  }
  // ---------- YouTube player ----------
  var yt = null, ytReady = false, ytWant = null, ytLoading = false;
  function ytLoad() {
    if (ytLoading) return; ytLoading = true;
    var prevCb = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (prevCb) try { prevCb(); } catch (e) {}
      yt = new YT.Player('fkyt', {
        width: '240', height: '135',
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, fs: 0, iv_load_policy: 3, disablekb: 1, enablejsapi: 1, origin: location.origin },
        events: {
          onReady: function () { ytReady = true; yt.setVolume(Math.round(st.vol * 100)); if (ytWant) { yt.loadVideoById(ytWant); ytWant = null; } },
          onStateChange: function (e) {
            if (e.data === 1) { ytFails = 0; clearTimeout(ytCheck); }
            if (e.data === 0 && playing && song && song.yt) next(true);
          },
          onError: function () { ytFailed(); }
        }
      });
    };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
  }
  // If YouTube won't play a song here (the uploader turned off playing on other sites,
  // or it asks to sign in), stop on it and show a "Watch on YouTube" button instead of skipping.
  var ytFails = 0, ytCheck = null, blocked = null;
  function ytFailed() {
    clearTimeout(ytCheck);
    if (!playing || !song || !song.yt) return;
    var s = song;
    stop();
    blocked = s;
    render();
  }
  function ytPlay(id) {
    clearTimeout(ytCheck);
    ytCheck = setTimeout(function () {
      var stt = ytReady ? yt.getPlayerState() : -1;
      if (stt !== 1 && stt !== 3) ytFailed();
    }, 12000);
    videoBox.style.display = 'block';
    if (ytReady) { yt.setVolume(Math.round(st.vol * 100)); yt.loadVideoById(id); }
    else { ytWant = id; ytLoad(); }
  }
  function ytStop() {
    clearTimeout(ytCheck); ytWant = null; videoBox.style.display = 'none';
    if (ytReady) try { yt.pauseVideo(); } catch (e) {}
  }
  function stop() {
    ytStop();
    playing = false;
    if (master && ctx) { // fade out what's already scheduled
      var g = master.gain; g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(g.value, ctx.currentTime); g.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
      var c = ctx; setTimeout(function () { if (!playing) c.suspend(); g.value = st.vol * 0.35; }, 200);
    }
    render();
  }
  function currentSongs() { return playable(getList(st.list)); }
  function playIndex(i) {
    blocked = null; note = '';
    var was = st.idx, ids = currentSongs();
    if (!ids.length) { st.list = ALL; ids = currentSongs(); }
    st.idx = ((i % ids.length) + ids.length) % ids.length;
    if (navigator.onLine === false && BY_ID[ids[st.idx]].yt) { // no internet: YouTube songs can't play, use our own FunKid Tunes
      var k = 0, back = i < was ? -1 : 1;
      while (k < ids.length && BY_ID[ids[st.idx]].yt) { st.idx = ((st.idx + back) % ids.length + ids.length) % ids.length; k++; }
      if (BY_ID[ids[st.idx]].yt) { st.list = '__all'; ids = currentSongs(); st.idx = 0; }
      note = '📴 No internet: playing FunKid Tunes';
    }
    st.on = true; save();
    startSong(BY_ID[ids[st.idx]]);
  }
  function next(auto) {
    var ids = currentSongs();
    if (st.shuffle && ids.length > 1) {
      var r; do { r = Math.floor(Math.random() * ids.length); } while (r === st.idx);
      playIndex(r);
    } else playIndex(st.idx + 1);
  }
  function prev() { playIndex(st.idx - 1); }
  function toggle() { if (playing) { st.on = false; save(); stop(); } else playIndex(st.idx); }
  function playSongNow(id) { // play a song from the library right away
    var cur = currentSongs(), at = cur.indexOf(id);
    if (at < 0) { st.list = '__all_lib'; at = ids(LIBRARY).indexOf(id); }
    playIndex(at);
  }

  // ---------- Look ----------
  var css = '' +
    '#fkbar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;align-items:center;gap:10px;padding:10px 14px;' +
    'background:rgba(22,16,52,.94);backdrop-filter:blur(8px);border-top:2px solid #ffd23f55;font-family:inherit;color:#f4f0ff}' +
    '#fkbar button,#fkpanel button{font:inherit;font-weight:900;border:0;cursor:pointer;border-radius:12px;color:#2b2150;background:#ffd23f;padding:8px 12px;font-size:15px}' +
    '#fkbar button.ghost,#fkpanel button.ghost{background:#ffffff1c;color:#f4f0ff}' +
    '#fkbar .np{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}' +
    '#fkbar .np small{display:block;color:#aaa3d8;font-weight:400;font-size:12px}' +
    '#fkbar input[type=range]{width:110px;accent-color:#ffd23f}' +
    '#fkbar .eq{display:inline-flex;gap:2px;align-items:flex-end;height:16px;margin-right:6px;vertical-align:middle}' +
    '#fkbar .eq i{width:4px;background:#7be36b;border-radius:2px;height:4px}' +
    '#fkbar.on .eq i{animation:fkeq .7s ease-in-out infinite alternate}' +
    '#fkbar .eq i:nth-child(2){animation-delay:.2s!important;background:#7be3ff}#fkbar .eq i:nth-child(3){animation-delay:.4s!important;background:#ff7ab6}' +
    '@keyframes fkeq{from{height:3px}to{height:16px}}' +
    '#fkpanel{position:fixed;right:12px;bottom:72px;z-index:51;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 100px);overflow:auto;' +
    'background:#1d1645;border:2px solid #ffd23f66;border-radius:22px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.6);color:#f4f0ff;display:none}' +
    '#fkpanel.open{display:block}' +
    '#fkpanel h3{margin:0 0 10px;font-size:22px}#fkpanel h4{margin:16px 0 8px;font-size:16px;color:#ffd23f}' +
    '#fkpanel .row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:#ffffff0f;margin-bottom:6px}' +
    '#fkpanel .row.cur{background:#ffd23f26;outline:2px solid #ffd23f88}' +
    '#fkpanel .row .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#fkpanel .row button{padding:5px 9px;font-size:13px}' +
    '#fkpanel .set{display:flex;align-items:center;gap:10px;margin-bottom:8px}' +
    '#fkpanel input[type=text]{flex:1;font:inherit;font-size:16px;padding:8px 10px;border-radius:10px;border:2px solid #ffffff33;background:#120f26;color:#fff}' +
    '#fkpanel .emo{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}' +
    '#fkpanel .emo button{background:#ffffff14;padding:4px 7px;font-size:18px}#fkpanel .emo button.sel{background:#ffd23f}' +
    '#fkpanel .muted{color:#aaa3d8;font-size:14px;margin:4px 0}' +
    '#fkpanel .x{float:right}' +
    '#fkbar .ytbtn{background:#ff3b3b;color:#fff;font-weight:900;text-decoration:none;border-radius:12px;padding:8px 12px;font-size:15px;white-space:nowrap}' +
    '#fkvideo{position:fixed;right:12px;bottom:72px;z-index:49;width:240px;height:135px;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.6);border:2px solid #ffd23f66;background:#000;display:none}' +
    '#fkvideo iframe{width:240px;height:135px;display:block}' +
    '#fkpanel.open~#fkvideo{visibility:hidden}' +
    '#fkpanel .by{color:#aaa3d8;font-size:12px}' +
    'body{padding-bottom:80px}' +
    '@media (max-width:560px){#fkbar input[type=range]{width:70px}#fkbar .hide-sm{display:none}}';
  var styleEl = document.createElement('style'); styleEl.textContent = css; document.head.appendChild(styleEl);

  var bar = document.createElement('div'); bar.id = 'fkbar';
  var panel = document.createElement('div'); panel.id = 'fkpanel';
  var videoBox = document.createElement('div'); videoBox.id = 'fkvideo'; videoBox.innerHTML = '<div id="fkyt"></div>';
  document.body.appendChild(panel); document.body.appendChild(videoBox); document.body.appendChild(bar);

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var note = '', view = 'home', editId = null, newEmoji = '🎵';

  function render() {
    var list = getList(st.list), ids = currentSongs();
    var cur = blocked || (playing && song ? song : BY_ID[ids[st.idx]] || SONGS[0]);
    bar.className = playing ? 'on' : '';
    bar.innerHTML =
      '<button class="ghost" data-a="prev" title="Back" aria-label="Previous song">⏮</button>' +
      '<button data-a="toggle" aria-label="' + (playing ? 'Pause music' : 'Play music') + '">' + (playing ? '⏸' : '▶️') + '</button>' +
      '<button class="ghost" data-a="next" title="Next" aria-label="Next song">⏭</button>' +
      '<div class="np"><span class="eq"><i></i><i></i><i></i></span>' + cur.emoji + ' ' + esc(cur.name) + (cur.by ? ' · ' + esc(cur.by) : '') +
      '<small>' + (blocked ? 'This song only plays on YouTube' : note ? esc(note) : esc(list.emoji + ' ' + list.name) + (st.shuffle ? ' · 🔀 shuffle' : '')) + '</small></div>' +
      (blocked ? '<a class="ytbtn" href="https://www.youtube.com/watch?v=' + encodeURIComponent(blocked.yt) + '" target="_blank" rel="noopener">▶️ Watch on YouTube</a>' : '') +
      '<span class="hide-sm">🔈</span><input type="range" min="0" max="1" step="0.05" value="' + st.vol + '" data-a="vol" aria-label="Volume">' +
      '<button data-a="settings" aria-label="Settings">⚙️ <span class="hide-sm">Settings</span></button>';
    if (panel.classList.contains('open')) renderPanel();
  }

  function renderPanel() {
    var h = '<button class="ghost x" data-a="close" aria-label="Close settings">✕</button>';
    if (view === 'edit') {
      var p = getList(editId);
      if (!p) { view = 'home'; return renderPanel(); }
      h += '<h3>' + p.emoji + ' Edit playlist</h3>' +
        '<div class="set"><input type="text" maxlength="30" value="' + esc(p.name) + '" data-a="rename" aria-label="Playlist name"></div>' +
        '<div class="emo">' + EMOJIS.map(function (e) { return '<button class="' + (e === p.emoji ? 'sel' : '') + '" data-a="pemoji" data-v="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
        '<h4>Songs in this playlist (' + p.songs.length + ')</h4>';
      if (!p.songs.length) h += '<p class="muted">Empty! Add songs from the list below. ⬇️</p>';
      p.songs.forEach(function (id, i) {
        var s = BY_ID[id]; if (!s) return;
        h += '<div class="row"><span class="t">' + (i + 1) + '. ' + s.emoji + ' ' + esc(s.name) + (s.by ? ' <span class="by">' + esc(s.by) + '</span>' : '') + '</span>' +
          '<button class="ghost" data-a="up" data-v="' + i + '" aria-label="Move up">⬆</button>' +
          '<button class="ghost" data-a="down" data-v="' + i + '" aria-label="Move down">⬇</button>' +
          '<button class="ghost" data-a="remove" data-v="' + i + '" aria-label="Remove">✕</button></div>';
      });
      h += '<h4>Add songs</h4>';
      var lastGroup = '';
      LIBRARY.forEach(function (s) {
        var g = s.tag ? { funny: '🤪 Funny', phonk: '🏎️ Phonk', chill: '😎 Chill' }[s.tag] : '🎶 FunKid Tunes';
        if (g !== lastGroup) { h += '<p class="muted"><b>' + g + '</b></p>'; lastGroup = g; }
        h += '<div class="row"><span class="t">' + s.emoji + ' ' + esc(s.name) + (s.by ? ' <span class="by">' + esc(s.by) + '</span>' : '') + '</span>' +
          '<button class="ghost" data-a="hear" data-v="' + s.id + '" aria-label="Listen">👂</button>' +
          '<button data-a="add" data-v="' + s.id + '">➕ Add</button></div>';
      });
      h += '<div class="set" style="margin-top:12px"><button data-a="playlist" data-v="' + p.id + '">▶️ Play it</button>' +
        '<button class="ghost" data-a="home">✅ Done</button></div>';
    } else if (view === 'new') {
      h += '<h3>✨ New playlist</h3><div class="set"><input type="text" maxlength="30" placeholder="Name your playlist" id="fkname"></div>' +
        '<div class="emo">' + EMOJIS.map(function (e) { return '<button class="' + (e === newEmoji ? 'sel' : '') + '" data-a="nemoji" data-v="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
        '<div class="set"><button data-a="create">Make it!</button><button class="ghost" data-a="home">Cancel</button></div>';
    } else {
      h += '<h3>⚙️ Settings</h3>' +
        '<div class="set"><b>🎵 Music</b><button data-a="toggle">' + (playing ? '⏸ Turn off' : '▶️ Turn on') + '</button></div>' +
        '<div class="set"><b>🔊 Volume</b><input type="range" min="0" max="1" step="0.05" value="' + st.vol + '" data-a="vol" style="flex:1;accent-color:#ffd23f" aria-label="Volume"></div>' +
        '<div class="set"><b>🔀 Shuffle</b><button class="' + (st.shuffle ? '' : 'ghost') + '" data-a="shuffle">' + (st.shuffle ? 'On' : 'Off') + '</button></div>' +
        '<h4>My playlists</h4>';
      BUILTIN.concat(st.playlists).forEach(function (p) {
        var n = playable(p).length;
        h += '<div class="row' + (p.id === st.list ? ' cur' : '') + '"><span class="t">' + p.emoji + ' ' + esc(p.name) + ' <span class="muted">(' + n + ')</span></span>' +
          '<button data-a="playlist" data-v="' + p.id + '" aria-label="Play">▶️</button>' +
          (p.id.indexOf('__') === 0 ? '' : '<button class="ghost" data-a="edit" data-v="' + p.id + '" aria-label="Edit">✏️</button>' +
            '<button class="ghost" data-a="del" data-v="' + p.id + '" aria-label="Delete">🗑️</button>') + '</div>';
      });
      if (!st.playlists.length) h += '<p class="muted">Make your own playlist with any songs you like!</p>';
      h += '<div class="set" style="margin-top:8px"><button data-a="new">➕ New playlist</button></div>' +
        '<p class="muted">Songs play from YouTube. FunKid Tunes are our own made-up songs. Your playlists are saved on this device.</p>';
    }
    panel.innerHTML = h;
    var nm = panel.querySelector('#fkname'); if (nm) nm.focus();
  }

  function act(a, v, el) {
    var p = editId && getList(editId);
    switch (a) {
      case 'toggle': toggle(); break;
      case 'next': next(); break;
      case 'prev': prev(); break;
      case 'settings': panel.classList.toggle('open'); view = 'home'; renderPanel(); break;
      case 'close': panel.classList.remove('open'); break;
      case 'home': view = 'home'; renderPanel(); break;
      case 'shuffle': st.shuffle = !st.shuffle; save(); render(); renderPanel(); break;
      case 'new': view = 'new'; newEmoji = '🎵'; renderPanel(); break;
      case 'nemoji': newEmoji = v; var keep = (panel.querySelector('#fkname') || {}).value || ''; renderPanel(); panel.querySelector('#fkname').value = keep; break;
      case 'create':
        var name = ((panel.querySelector('#fkname') || {}).value || '').trim() || 'My Playlist';
        var np = { id: 'p' + Date.now().toString(36), name: name.slice(0, 30), emoji: newEmoji, songs: [] };
        st.playlists.push(np); save(); editId = np.id; view = 'edit'; renderPanel(); break;
      case 'edit': editId = v; view = 'edit'; renderPanel(); break;
      case 'del':
        var dp = getList(v);
        if (dp && confirm('Delete "' + dp.name + '"?')) {
          st.playlists = st.playlists.filter(function (x) { return x.id !== v; });
          if (st.list === v) { st.list = ALL; st.idx = 0; }
          save(); render(); renderPanel();
        }
        break;
      case 'playlist': st.list = v; if (!playable(getList(v)).length) { alert('Add some songs to this playlist first!'); break; } playIndex(0); renderPanel(); break;
      case 'pemoji': if (p) { p.emoji = v; save(); render(); renderPanel(); } break;
      case 'add': if (p) { p.songs.push(v); save(); render(); renderPanel(); } break;
      case 'remove': if (p) { p.songs.splice(+v, 1); save(); render(); renderPanel(); } break;
      case 'up': case 'down':
        if (p) { var i = +v, j = a === 'up' ? i - 1 : i + 1; if (j >= 0 && j < p.songs.length) { var t = p.songs[i]; p.songs[i] = p.songs[j]; p.songs[j] = t; save(); render(); renderPanel(); } }
        break;
      case 'hear': playSongNow(v); break;
    }
  }

  function onClick(e) {
    var el = e.target.closest('[data-a]'); if (!el || el.tagName === 'INPUT') return;
    act(el.getAttribute('data-a'), el.getAttribute('data-v'), el);
  }
  bar.addEventListener('click', onClick); panel.addEventListener('click', onClick);
  function onInput(e) {
    var a = e.target.getAttribute('data-a');
    if (a === 'vol') { st.vol = +e.target.value; save(); if (master && playing) master.gain.value = st.vol * 0.35; if (ytReady) yt.setVolume(Math.round(st.vol * 100)); if (e.type === 'change') render(); }
    if (a === 'rename') { var p = getList(editId); if (p) { p.name = e.target.value.slice(0, 30) || 'My Playlist'; save(); render(); } }
  }
  bar.addEventListener('input', onInput); panel.addEventListener('input', onInput);
  bar.addEventListener('change', onInput); panel.addEventListener('change', onInput);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'fkname') act('create'); });

  // Browsers only let sound start after a tap, so if music was on last time, start it on the first tap anywhere.
  if (st.on) {
    var resume = function (e) {
      document.removeEventListener('pointerdown', resume, true);
      if (!playing && st.on && !(e.target.closest && e.target.closest('#fkbar,#fkpanel'))) playIndex(st.idx);
    };
    document.addEventListener('pointerdown', resume, true);
  }

  render();
  window.FunKidMusic = { songs: SONGS, state: st, play: playIndex, stop: stop, isPlaying: function () { return playing; }, current: function () { return song && song.id; } };
})();
