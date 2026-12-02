/**
 * Affiches des vidéos (public/video-posters/<id>.webp) + liste data/video-posters.json, lue par lib/videos.ts.
 *
 * Une page qui montre une vidéo ne charge rien de YouTube avant le clic : elle affiche une image servie par
 * le site. Ce script la fabrique.
 *   npx tsx --tsconfig tsconfig.json scripts/video-posters.ts
 *       vidéos déjà en ligne sans affiche : vignette YouTube (Short : oar2.jpg 1080x1920, sinon maxresdefault)
 *   npx tsx --tsconfig tsconfig.json scripts/video-posters.ts --local <id>=<fichier.mp4>[@secondes] …
 *       image tirée du MP4 (ffmpeg), pour une vidéo encore programmée
 * Lancé par deploy.yml avant le build (sans bloquer) : un Short qui passe en ligne a son affiche au déploiement suivant.
 */
import { execFileSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";
import sharp from "sharp";
import { videoIds } from "@/lib/videos";

const ROOT = resolve(__dirname, "..");
const DIR = join(ROOT, "public/video-posters");
const LIST = join(ROOT, "data/video-posters.json");
const SIZE = { short: { width: 405, height: 720 }, long: { width: 960, height: 540 } } as const;

mkdirSync(DIR, { recursive: true });
const have = new Set<string>(JSON.parse(readFileSync(LIST, "utf8")));
const kinds = new Map(videoIds().map((v) => [v.id, v]));

async function save(id: string, img: Buffer) {
  const kind = kinds.get(id)?.kind ?? "short";
  await sharp(img).resize({ ...SIZE[kind], fit: "cover", position: "centre" }).webp({ quality: 68 }).toFile(join(DIR, `${id}.webp`));
  have.add(id);
  console.log(`  ${id} (${kind})`);
}

async function fromYouTube(id: string, kind: "short" | "long"): Promise<Buffer | null> {
  for (const name of kind === "short" ? ["oar2", "maxresdefault"] : ["maxresdefault", "hqdefault"]) {
    const r = await fetch(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
    if (r.ok) return Buffer.from(await r.arrayBuffer());
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const li = args.indexOf("--local");
  if (li >= 0) {
    for (const spec of args.slice(li + 1)) {
      const m = spec.match(/^([\w-]{11})=(.+?)(?:@([\d.]+))?$/);
      if (!m) throw new Error(`--local attend <id>=<fichier.mp4>[@secondes] : ${spec}`);
      const [, id, file, at = "1.5"] = m;
      const jpg = execFileSync("ffmpeg", ["-v", "error", "-ss", at, "-i", file, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "mjpeg", "-q:v", "2", "-"]);
      await save(id, jpg);
    }
  } else {
    const now = new Date().toISOString();
    for (const v of kinds.values()) {
      if (v.live > now || (have.has(v.id) && existsSync(join(DIR, `${v.id}.webp`)))) continue;
      const img = await fromYouTube(v.id, v.kind).catch(() => null);
      if (img) await save(v.id, img);
      else console.log(`  ${v.id} : pas de vignette YouTube`);
    }
  }
  const list = [...have].filter((id) => existsSync(join(DIR, `${id}.webp`))).sort();
  writeFileSync(LIST, JSON.stringify(list, null, 1) + "\n");
  console.log(`${list.length} affiches`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
