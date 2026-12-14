// dl_env.mjs — 从 CDN 拉 3D 环境资源并按 ~90MB 分卷打包（供 Release 存放）
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const BASE = "https://prd-storage-game-umamusume.akamaized.net/dl/resources/iOS/assetbundles";
const MANIFEST = new URL("./env-manifest-slim.json", import.meta.url).pathname;
const WORK = "/tmp/envb";
const DIST = "/tmp/dist";
const PART_BYTES = 90 * 1024 * 1024;
const CONC = Number(process.env.CONC || 4);
fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(DIST, { recursive: true });
const raw = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
// 精简清单格式：[hash, size]；旧格式为 [{h,l}]
const rows = Array.isArray(raw[0]) ? raw.map(([h, l]) => ({ h, l })) : raw;
console.log("清单", rows.length, "个，", (rows.reduce((a, o) => a + (o.l || 0), 0) / 1048576).toFixed(0) + "MB");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let idx = 0, ok = 0, fail = 0, bytes = 0;
const missing = [];
async function one(o) {
  const dest = WORK + "/" + o.h;
  if (fs.existsSync(dest) && fs.statSync(dest).size === o.l) { ok++; bytes += o.l; return; }
  const url = BASE + "/" + o.h.slice(0, 2) + "/" + o.h;
  for (let a = 0; a < 6; a++) {
    try {
      const r = await fetch(url);
      if (r.status === 403 || r.status === 429 || r.status === 503) { await sleep(1200 * (a + 1)); continue; }
      if (!r.ok) throw new Error("HTTP " + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      if (o.l && buf.length !== o.l) throw new Error("len " + buf.length);
      if (buf.subarray(0, 7).toString() !== "UnityFS") throw new Error("magic");
      fs.writeFileSync(dest, buf);
      ok++; bytes += buf.length;
      return;
    } catch (e) { await sleep(700 * (a + 1)); }
  }
  fail++; missing.push(o.n);
}
async function worker() {
  while (idx < rows.length) {
    const o = rows[idx++];
    await one(o);
    if ((ok + fail) % 200 === 0) console.log("进度", ok + fail, "/", rows.length, "成功", ok, "失败", fail, (bytes / 1048576).toFixed(0) + "MB");
    await sleep(60);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
console.log("下载完成 成功", ok, "失败", fail, (bytes / 1048576).toFixed(0) + "MB");
fs.writeFileSync(DIST + "/missing.txt", missing.join("\n"));

// 按累计大小分卷打包
const present = rows.filter(o => fs.existsSync(WORK + "/" + o.h));
let part = 1, acc = 0, list = [];
const flush = () => {
  if (!list.length) return;
  const name = `env-part${String(part).padStart(3, "0")}.tar`;
  const listFile = `/tmp/list-${part}.txt`;
  fs.writeFileSync(listFile, list.map(h => h).join("\n"));
  execFileSync("tar", ["-cf", DIST + "/" + name, "-C", WORK, "-T", listFile]);
  console.log("打包", name, (fs.statSync(DIST + "/" + name).size / 1048576).toFixed(0) + "MB", list.length, "个");
  part++; acc = 0; list = [];
};
for (const o of present) {
  if (acc + (o.l || 0) > PART_BYTES) flush();
  list.push(o.h); acc += (o.l || 0);
}
flush();
console.log("分卷完成，共", part - 1, "卷");
