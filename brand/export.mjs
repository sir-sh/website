// Run from the project root using npm run artwork. No model or network required.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const paper = '#faf7ed';
const green = '#143d35';
const gold = '#f3bf66';
const outputs = [];
const int = Math.round;
const campaigns = {
  local: { background: paper, ink: green, lines: ['Meet Sir.', 'Run locally.'], action: 'Install free' },
  terminal: { background: green, ink: paper, lines: ['Your scripts.', 'One command.'], action: 'Get the CLI' },
  registry: { background: gold, ink: green, lines: ['Find a workflow.', 'Read the YAML.'], action: 'Browse workflows' },
};

async function render(placement, width, height, concept = 'local', destination) {
  const { background, ink, lines, action } = placement === 'open-graph'
    ? { background: '#020716', ink: '#f3f6ff', lines: ['Meet Sir.', 'Your digital butler.'] }
    : campaigns[concept];
  const base = sharp({ create: { width, height, channels: 3, background } });
  const layers = [];
  const file = destination ?? `brand/exports/${placement}/${concept}-${width}x${height}.jpg`;

  // Use normalized boxes to recompose the layout instead of scaling a previous ad.
  async function place(image, x, y, w, h, centered = false) {
    const { data: input, info } = await image.resize({
      width: int(w * width), height: int(h * height), fit: 'inside',
    }).png().toBuffer({ resolveWithObject: true });
    const left = int(x * width - (centered ? info.width / 2 : 0));
    const top = int(y * height - info.height / 2);
    if (left < 0 || top < 0 || left + info.width > width || top + info.height > height) {
      throw new Error(`Out of bounds in ${file}`);
    }
    layers.push({ input, left, top });
  }

  function text(label, x, y, w, h, color = ink, face = 'Georgia Bold', centered = false) {
    const source = sharp({ text: { rgba: true, font: `${face} 160`, text: `<span foreground="${color}">${label}</span>` } });
    return place(source, x, y, w, h, centered);
  }

  const portrait = () => sharp('public/artwork/sir.webp');
  const icon = () => sharp('src/app/icon.svg', { density: 600 });
  const ratio = width / height;

  if (placement === 'open-graph') {
    await place(icon(), .055, .15, .076, .14);
    await text('sir.sh', .14, .15, .17, .08);
    await text(lines[0], .065, .43, .46, .15, ink, 'Arial Bold');
    await text(lines[1], .065, .615, .47, .12, '#94c9ff', 'Arial Bold');
    await text('Workflows  ·  Agents  ·  Widgets', .065, .84, .39, .055, '#b8ccea', 'Arial');
    await place(sharp('public/artwork/signal.svg'), .762, .59, .475, .4, true);
    await place(sharp('public/artwork/butler.webp'), .762, .625, .475, .75, true);
  } else if (placement === 'wallpaper' || placement === 'discord') {
    await place(portrait(), ratio >= 1 ? .68 : .5, ratio >= 1 ? .52 : .49, .78, ratio >= 1 ? .7 : .46, true);
    await text('sir.sh', ratio >= 1 ? .27 : .5, ratio >= 1 ? .52 : .78, .24, .1, ink, 'Georgia Bold', true);
  } else if (placement === 'youtube') {
    // All content inside the central 1546 x 423 broadcast-safe area.
    await text('sir.sh', .31, .49, .21, .11);
    await place(portrait(), .56, .5, .2, .28);
  } else if (placement === 'avatar') {
    await place(icon(), .5, .5, .68, .68, true);
  } else if (ratio > 5) {
    await text('sir.sh', .035, .48, .15, .34);
    await text(lines.join(' '), .235, .5, .49, .36);
    await text(action, .762, .5, .192, .18, ink, 'Arial Bold');
  } else if (ratio >= 1.5) {
    const x = placement === 'x-cover' ? .24 : .06;
    await text('sir.sh', x, .15, .28, .105);
    await text(lines[0], x, .42, .52, .155);
    await text(lines[1], x, .635, .54, .155);
    await text(action + '  →', x, .872, .47, .085, ink, 'Arial Bold');
    if (concept === 'local') {
      await place(portrait(), .789, .51, .41, .92, true);
    } else if (concept === 'terminal') {
      await text('$_', .795, .49, .25, .48, gold, 'Menlo Bold', true);
    } else {
      await place(icon(), .808, .5, .25, .65, true);
    }
  } else if (ratio < .7) {
    await text('sir.sh', .5, .19, .45, .05, ink, 'Georgia Bold', true);
    await place(portrait(), .5, .43, .64, .36, true);
    await text(lines.join(' '), .5, .675, .88, .065, ink, 'Georgia Bold', true);
    await text(action + '  →', .5, .755, .58, .039, ink, 'Arial Bold', true);
  } else {
    await text('sir.sh', .075, .13, .39, .103);
    await text(lines[0], .075, .37, .85, .139);
    await text(lines[1], .075, .565, .85, .139);
    await text(action + '  →', .075, .865, .5, .065, ink, 'Arial Bold');
    if (concept === 'local') await place(portrait(), .786, .827, .34, .338, true);
    if (concept === 'terminal') await text('$_', .69, .845, .245, .145, gold, 'Menlo Bold');
    if (concept === 'registry') await place(icon(), .728, .833, .182, .23);
  }

  await mkdir(dirname(file), { recursive: true });
  const image = await base.composite(layers).jpeg({ quality: 90, mozjpeg: true }).toFile(file);
  const limit = placement === 'servead' ? 2000000 : placement === 'google' ? 150000 : 1000000;
  if (image.width !== width || image.height !== height || image.size > limit || image.format !== 'jpeg') {
    throw new Error(`Check dimensions, format or size of ${file}`);
  }
  outputs.push({ file, placement, concept, width, height, bytes: image.size });
}

for (const concept of Object.keys(campaigns)) {
  for (const [width, height] of [[900, 300], [728, 90], [300, 250], [320, 100]]) {
    await render('servead', width, height, concept);
  }
}
for (const [width, height] of [
  [1920, 1080], [2560, 1440], [3840, 2160], [3440, 1440],
  [5120, 2160], [1080, 1920], [1440, 3200], [2048, 2732],
]) await render('wallpaper', width, height);

await render('github', 1280, 640);
await render('linkedin-x', 1200, 628, 'terminal');
await render('x-cover', 1500, 500);
await render('avatar', 400, 400);
await render('reddit', 1080, 1080, 'registry');
await render('instagram-facebook', 1080, 1920);
await render('google', 336, 280);
await render('youtube', 2560, 1440);
await render('discord', 960, 540);
await render('open-graph', 1200, 630, 'local', 'public/artwork/social.jpg');
await writeFile('brand/exports/manifest.json', JSON.stringify(outputs, null, 2) + '\n');
console.log(`Rendered and verified ${outputs.length} Sir assets.`);
