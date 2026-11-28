// Download each lesson reel from Gabriel's Drive folder (link-shared) and re-encode it for GitHub/Meta:
// libx264 crf 25 (max 3.5 Mbps), yuv420p tv/bt709, AAC 160k, faststart → videos/<stem>.mp4. Raw files are deleted
// after a verified encode. Rows already on Gabriel's IG/FB (posted 11-23/25/27) are skipped.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const FF = "C:/Users/monkh/devter-remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe";
const SKIP = new Set(["20260408_185434_01_fake_out_manipulation_final.mp4", "20260408_185434_02_fibonacci_yaj_tatah_final.mp4", "20260408_185434_04_retracement_duussaniig_batal_final.mp4"]);
const rows = JSON.parse(fs.readFileSync("sheet-rows.json", "utf8")).filter((r) => !SKIP.has(r.file));
fs.mkdirSync("raw", { recursive: true }); fs.mkdirSync("videos", { recursive: true });
const stem = (f) => f.replace(/_final\.mp4$/, "");
async function one(r) {
  const out = `videos/${stem(r.file)}.mp4`;
  if (fs.existsSync(out)) return "skip";
  const raw = `raw/${r.file}`;
  if (!fs.existsSync(raw) || fs.statSync(raw).size !== r.bytes) {
    execFileSync("curl", ["-sL", "--retry", "3", "-o", raw, `https://drive.usercontent.google.com/download?id=${r.driveId}&export=download&confirm=t`]);
    const got = fs.statSync(raw).size;
    if (got !== r.bytes) throw new Error(`${r.file}: size ${got} != ${r.bytes}`);
  }
  const tmp = `videos/${stem(r.file)}.tmp.mp4`;
  execFileSync(FF, ["-v", "error", "-y", "-i", raw, "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "25", "-maxrate", "3500k", "-bufsize", "7000k", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", tmp]);
  fs.renameSync(tmp, out);
  fs.unlinkSync(raw);
  return (fs.statSync(out).size / 1e6).toFixed(1) + "MB";
}
let i = 0, done = 0, bad = [];
const worker = async () => {
  while (i < rows.length) {
    const r = rows[i++];
    try { const s = await one(r); done++; console.log(`[${done}/${rows.length}] ${stem(r.file)} ${s}`); }
    catch (e) { bad.push(r.file); console.log("FAIL", r.file, String(e.message).slice(0, 200)); }
  }
};
await Promise.all([worker(), worker()]);
console.log("PIPELINE-DONE ok", done, "fail", bad.length, bad.join(" "));
