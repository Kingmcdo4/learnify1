// Word-by-word captions as an ASS subtitle file: 2 to 3 words on screen, the spoken word highlighted.
const stamp = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = (s % 60).toFixed(2).padStart(5, '0');
  return `${h}:${String(m).padStart(2, '0')}:${sec}`;
};
const clean = (w) => w.replace(/[{}\\]/g, '').toUpperCase();

// '#RRGGBB' -> ASS colour order (blue, green, red)
const assColor = (hex) => { const h = (hex ?? '#FFD54A').replace('#', ''); return `&H${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}&`; };

export function makeAss(timeline, W, H, { font = 'Poppins', size = 92, accent } = {}) {
  const words = timeline.lines.flatMap((l) => l.words);
  // group words into short chunks that fit on one line
  const groups = []; let cur = [];
  for (const w of words) {
    const len = [...cur, w].map((x) => x.w).join(' ').length;
    if (cur.length && (len > 18 || cur.length >= 3 || /[.!?]$/.test(cur[cur.length - 1].w))) { groups.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) groups.push(cur);

  const events = [];
  groups.forEach((g, gi) => {
    const nextStart = groups[gi + 1]?.[0].start ?? timeline.duration;
    g.forEach((w, wi) => {
      const end = wi < g.length - 1 ? g[wi + 1].start : Math.min(w.end + 0.25, nextStart);
      const text = g.map((x, xi) => (xi === wi
        ? `{\\c${assColor(accent)}\\fscx112\\fscy112\\t(0,110,\\fscx100\\fscy100)}${clean(x.w)}{\\c&HFFFFFF&}`
        : clean(x.w))).join(' ');
      events.push(`Dialogue: 0,${stamp(w.start)},${stamp(Math.max(end, w.start + 0.05))},Cap,,0,0,0,,${text}`);
    });
  });

  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,${font},${size},&H00FFFFFF,&H000000FF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,9,4,8,60,60,${Math.round(H * 0.3)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${events.join('\n')}
`;
}
