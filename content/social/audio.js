// Sound for rendered videos: a synthesized music bed plus whooshes, ticks and pops at given times,
// mastered to -14 LUFS / -1 dBTP. Everything is generated here (python3 + ffmpeg), nothing is downloaded.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BPM = 110;
const BEAT = 60 / BPM;

const SFX = {
  whoosh: ['-f', 'lavfi', '-i', 'anoisesrc=d=0.4:c=pink:a=0.9', '-af',
    "bandpass=f=1800:width_type=o:w=2,volume='if(lt(t,0.25),t/0.25,max(0,1-(t-0.25)/0.15))':eval=frame,afade=t=out:st=0.33:d=0.07,highpass=f=300"],
  tick: ['-f', 'lavfi', '-i', "aevalsrc='0.6*sin(2*PI*2400*t)*exp(-t*90)':d=0.08:s=48000"],
  thud: ['-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(150-260*t)*t)*exp(-t*20)+0.12*sin(2*PI*900*t)*exp(-t*120)':d=0.26:s=48000"],
  pop: ['-f', 'lavfi', '-i', "aevalsrc='0.7*sin(2*PI*(900-3000*t)*t)*exp(-t*28)':d=0.18:s=48000"],
};
const LEAD = { whoosh: 0.2, tick: 0, thud: 0, pop: 0 };   // a whoosh peaks ~0.2 s after it starts
const GAIN = { whoosh: 0.55, tick: 0.45, thud: 0.8, pop: 0.6 };

/** Mix audio into a silent video. events: [{ type: 'whoosh'|'tick'|'thud'|'pop', at: seconds }] */
function addSound(videoIn, out, total, events) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snd-'));
  execFileSync('python3', [path.join(__dirname, 'audio_bed.py'), path.join(dir, 'bed.wav'), String(total + 0.5)]);
  for (const [k, args] of Object.entries(SFX)) execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-ar', '48000', '-ac', '2', path.join(dir, k + '.wav')]);
  // at most one effect per 0.45 s
  const ev = events.map((e) => ({ ...e, at: Math.max(0, e.at - LEAD[e.type]) })).sort((a, b) => a.at - b.at)
    .filter((e, i, a) => i === 0 || e.at - a[i - 1].at >= 0.45);
  const inputs = ['-i', videoIn, '-i', path.join(dir, 'bed.wav')];
  const filt = ['[1:a]volume=1.0[bed]'];
  const labels = ['[bed]'];
  ev.forEach((e, i) => {
    inputs.push('-i', path.join(dir, e.type + '.wav'));
    const ms = Math.round(e.at * 1000);
    filt.push(`[${i + 2}:a]adelay=${ms}|${ms},volume=${GAIN[e.type]}[e${i}]`);
    labels.push(`[e${i}]`);
  });
  filt.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=first,afade=t=out:st=${Math.max(0, total - 0.3).toFixed(2)}:d=0.3,loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[a]`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filt.join(';'), '-map', '0:v', '-map', '[a]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(3), '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
}

/** Round a duration to whole beats, so scene cuts land on the music's beat. */
const snap = (d) => Math.max(1, Math.round(d / BEAT)) * BEAT;

module.exports = { addSound, snap, BEAT };
