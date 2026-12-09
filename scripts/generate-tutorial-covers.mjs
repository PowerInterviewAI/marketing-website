// Renders the cover (poster) of each narrated tutorial into public/media/tutorials/NN-<slug>.webp.
//   node scripts/generate-tutorial-covers.mjs            every cover
//   node scripts/generate-tutorial-covers.mjs 11 12      only these
//
// One layout: the brand, "Video tutorial N of 10", the title, a one-line summary and the length on
// the left; on the right a real frame of that tutorial, cropped above its burned-in subtitle. The
// frame and the length are read from the tutorial's own .mp4, so a re-recorded video only needs a
// re-run (and a new `at` if the moment moved). Needs ffmpeg/ffprobe on PATH and Microsoft Edge.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { ROOT, dataUri, openRenderer } from './lib/render-html.mjs';

const DIR = join(ROOT, 'public/media/tutorials');

/**
 * at: the second of the video the cover's frame is taken from.
 * full: the whole screen is the subject (Word, LeetCode, the diagram); otherwise the frame is cropped
 * to the app window, which sits centred on the recording's backdrop.
 * tag: in place of "Video tutorial N of 10", for a tutorial outside the English series (the live
 * interview recorded in another language), whose cover is written in that language.
 */
const TUTORIALS = [
  {
    slug: '01-your-account',
    title: 'Your account',
    sub: 'Create, sign in, sign out and reset a password',
    at: 30,
  },
  {
    slug: '02-setup-and-home',
    title: 'Setup and the home screen',
    sub: 'The first-run wizard, step by step',
    at: 40,
  },
  {
    slug: '03-live-interview',
    title: 'The live interview',
    sub: 'Every control, in a real session',
    at: 80,
  },
  {
    slug: '04-saving-an-interview',
    title: 'Saving an interview',
    sub: 'Word or Markdown, and the report inside',
    at: 100,
    full: true,
  },
  {
    slug: '05-coding-round-stealth',
    title: 'A coding round in stealth mode',
    sub: 'Triggered suggestions, one hotkey at a time',
    at: 234,
    full: true,
  },
  {
    slug: '06-diagram-triggered-suggestion',
    title: 'Describing a diagram',
    sub: 'Triggered suggestions for system design',
    at: 72,
    full: true,
  },
  {
    slug: '07-mock-interview',
    title: 'The mock interview',
    sub: 'From setup to the scored report',
    at: 200,
  },
  {
    slug: '08-languages-and-settings',
    title: 'Languages and settings',
    sub: 'Interview language, app language, every setting',
    at: 95,
  },
  {
    slug: '09-window-and-stealth',
    title: 'Window control and stealth mode',
    sub: 'Every shortcut, step by step',
    at: 130,
  },
  {
    slug: '10-plans-website-notices',
    title: 'Plans, the website and notices',
    sub: 'Passes, checkout, password and alerts',
    at: 45,
  },
  {
    slug: '11-live-interview-es',
    tag: 'Tutorial en español',
    title: 'La entrevista en directo',
    sub: 'Cada control, en una sesión real',
    at: 95,
  },
  {
    slug: '12-live-interview-ja',
    tag: '日本語チュートリアル',
    title: 'ライブ面接',
    sub: 'すべての操作を実際のセッションで',
    at: 100,
  },
];
// The English series the "N of 10" tag counts.
const SERIES = TUTORIALS.filter((t) => !t.tag).length;
const ONLY = process.argv.slice(2).map(Number);

const WIDTH = 1280;
const HEIGHT = 720;

const duration = (file) => {
  const s = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
      { encoding: 'utf8' }
    )
  );
  // Rounded as a whole first, so 2:59.6 reads 3:00, never 2:60.
  const total = Math.round(s);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = ({ number, tag, title, sub, length, frame, logo }) => `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #07070a;
    font-family: Inter, 'Segoe UI', 'Yu Gothic UI', 'Hiragino Sans', sans-serif; color: #fff; -webkit-font-smoothing: antialiased; position: relative; }
  .glow { position: absolute; border-radius: 50%; pointer-events: none; }
  .g1 { width: 900px; height: 900px; left: -320px; top: -420px; background: radial-gradient(closest-side, rgba(255,130,40,.28), transparent); }
  .g2 { width: 1000px; height: 1000px; right: -380px; bottom: -560px; background: radial-gradient(closest-side, rgba(255,160,60,.16), transparent); }
  .grid { position: absolute; inset: 0; opacity: .5;
    background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
    background-size: 48px 48px; mask-image: radial-gradient(ellipse at 30% 40%, #000 30%, transparent 75%); }
  .num { position: absolute; left: 34px; bottom: -70px; font-size: 300px; font-weight: 800; line-height: 1;
    color: transparent; -webkit-text-stroke: 2px rgba(255,159,46,.13); letter-spacing: -.04em; }
  .left { position: absolute; left: 64px; top: 64px; width: 470px; }
  .brand { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 650; color: #e9e9ef; }
  .brand img { width: 38px; height: 38px; border-radius: 9px; }
  .tag { display: inline-flex; margin-top: 72px; padding: 8px 16px; border-radius: 999px; font-size: 14px; font-weight: 700;
    letter-spacing: .14em; color: #ff9f2e; background: rgba(255,159,46,.10); border: 1px solid rgba(255,159,46,.35); }
  h1 { margin-top: 24px; font-size: 50px; line-height: 1.07; font-weight: 780; letter-spacing: -.02em; }
  p { margin-top: 18px; font-size: 21px; line-height: 1.4; color: #b4b4c0; }
  .len { display: inline-flex; align-items: center; gap: 10px; margin-top: 34px; padding: 10px 18px 10px 12px; border-radius: 999px;
    font-size: 18px; font-weight: 650; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14); }
  .len i { width: 30px; height: 30px; border-radius: 50%; background: #ff9f2e; display: grid; place-items: center; }
  .len i::after { content: ''; margin-left: 3px; border-left: 11px solid #120a02; border-top: 7px solid transparent; border-bottom: 7px solid transparent; }
  .shot { position: absolute; right: -40px; top: 128px; width: 720px; perspective: 1600px; }
  .shot .frame { border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,.14);
    box-shadow: 0 40px 90px rgba(0,0,0,.65), 0 0 0 8px rgba(255,255,255,.03), 0 0 120px rgba(255,140,40,.18);
    transform: rotateY(-9deg) rotateX(2deg); transform-origin: left center; }
  .shot img { display: block; width: 100%; }
</style></head><body>
  <div class="glow g1"></div><div class="glow g2"></div><div class="grid"></div>
  <div class="num">${String(number).padStart(2, '0')}</div>
  <div class="left">
    <div class="brand"><img src="${logo}" alt="">Power Interview AI</div>
    <div class="tag">${escape(tag.toUpperCase())}</div>
    <h1>${escape(title)}</h1>
    <p>${escape(sub)}</p>
    <div class="len"><i></i>${length}</div>
  </div>
  <div class="shot"><div class="frame"><img src="${frame}" alt=""></div></div>
</body></html>`;

const work = mkdtempSync(join(tmpdir(), 'tutorial-covers-'));
const logo = dataUri('public/brand/logo.png', 'image/png');
const renderer = await openRenderer();
try {
  for (const [i, t] of TUTORIALS.entries()) {
    if (ONLY.length && !ONLY.includes(i + 1)) continue;
    const video = join(DIR, `${t.slug}.mp4`);
    const still = join(work, `${t.slug}-frame.png`);
    // Always above the burned-in subtitle: the screen's upper 80%, or the centred app window.
    const crop = t.full
      ? 'crop=iw*0.84:ih*0.80:iw*0.08:ih*0.02'
      : 'crop=iw*0.64:ih*0.74:iw*0.18:ih*0.12';
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-ss',
      String(t.at),
      '-i',
      video,
      '-frames:v',
      '1',
      '-vf',
      crop,
      still,
    ]);
    const png = join(work, `${t.slug}.png`);
    await renderer.render({
      html: html({
        number: i + 1,
        tag: t.tag ?? `Video tutorial ${i + 1} of ${SERIES}`,
        title: t.title,
        sub: t.sub,
        length: duration(video),
        frame: `data:image/png;base64,${readFileSync(still).toString('base64')}`,
        logo,
      }),
      width: WIDTH,
      height: HEIGHT,
      output: png,
    });
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-i',
      png,
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      join(DIR, `${t.slug}.webp`),
    ]);
    console.log(`  ${t.slug}.webp`);
  }
} finally {
  await renderer.close();
  rmSync(work, { recursive: true, force: true });
}
