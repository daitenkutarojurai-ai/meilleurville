// Répond à un lecteur ou à un partenaire par Brevo (SMTP), depuis bonjour@mavilleideale.fr (jamais depuis Gmail).
//   npx tsx scripts/send-reply.ts <destinataire> "<objet>" <message.txt>          → aperçu
//   npx tsx scripts/send-reply.ts <destinataire> "<objet>" <message.txt> --raw    → message brut, sans envoi
//   npx tsx scripts/send-reply.ts <destinataire> "<objet>" <message.txt> --send   → envoi
// Ajouter --en pour répondre au nom du site anglais, depuis hello@bestcitiesinfrance.com.
// Identifiants hors dépôt, communs à tous les projets : ~/.config/brevo/env (BREVO_SMTP_LOGIN, BREVO_SMTP_KEY).
// Le dépôt est public : garder les messages et les adresses hors du dépôt, et ne pas en faire un workflow GitHub.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const ENV_FILE = join(homedir(), ".config/brevo/env");
const args = process.argv.slice(2);
const SENDER = args.includes("--en")
  ? { email: "hello@bestcitiesinfrance.com", name: "Best Cities in France" }
  : { email: "bonjour@mavilleideale.fr", name: "MaVilleIdéale" };
const [to, subject, file, flag] = args.filter((a) => a !== "--en");
if (!/^[^\s<>"@]+@[^\s<>"@]+$/.test(to ?? "") || !subject || /[\r\n]/.test(subject) || !file) {
  console.error('Usage : send-reply.ts <destinataire> "<objet>" <message.txt> [--en] [--raw|--send]');
  process.exit(2);
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
// RFC 2047 : un mot encodé fait 75 caractères au plus, on découpe donc sans couper un caractère.
const header = (s: string) =>
  (s.match(/.{1,15}/gu) ?? []).map((part) => `=?UTF-8?B?${b64(part)}?=`).join("\r\n ");

const text = readFileSync(file, "utf8").trim();
const messageId = `<${randomUUID()}@${SENDER.email.split("@")[1]}>`;
const raw = [
  `From: ${header(SENDER.name)} <${SENDER.email}>`,
  `To: <${to}>`,
  `Subject: ${header(subject)}`,
  `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
  `Message-ID: ${messageId}`,
  "MIME-Version: 1.0",
  "Content-Type: text/plain; charset=utf-8",
  "Content-Transfer-Encoding: base64",
  "",
  ...(b64(text.replace(/\r?\n/g, "\r\n") + "\r\n").match(/.{1,76}/g) ?? []),
  "",
].join("\r\n");

function send() {
  const env = Object.fromEntries(
    (existsSync(ENV_FILE) ? readFileSync(ENV_FILE, "utf8") : "")
      .split("\n")
      .map((l) => l.match(/^([A-Z_]+)=(.*)$/))
      .filter((m) => m !== null)
      .map((m) => [m[1], m[2].trim()]),
  );
  const { BREVO_SMTP_LOGIN: login, BREVO_SMTP_KEY: key } = env;
  if (!login || !key) throw new Error(`BREVO_SMTP_LOGIN ou BREVO_SMTP_KEY absent de ${ENV_FILE}`);
  // Identifiants par l'entrée standard (jamais sur la ligne de commande, visible dans `ps`), message par un fichier privé.
  const dir = mkdtempSync(join(tmpdir(), "reply-"));
  try {
    writeFileSync(join(dir, "mail.eml"), raw, { mode: 0o600 });
    const res = spawnSync(
      "curl",
      ["-sS", "--ssl-reqd", "--max-time", "45", "--url", "smtp://smtp-relay.brevo.com:587",
        "--mail-from", SENDER.email, "--mail-rcpt", to, "--upload-file", join(dir, "mail.eml"), "-K", "-"],
      { input: `user = ${JSON.stringify(`${login}:${key}`)}\n`, encoding: "utf8" },
    );
    if (res.status !== 0) throw new Error(`Envoi refusé (curl ${res.status}) : ${res.stderr}`);
    console.log(`Accepté par Brevo. Message-ID ${messageId}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (flag === "--raw") process.stdout.write(raw);
else {
  console.log(`De : ${SENDER.name} <${SENDER.email}>\nÀ : ${to}\nObjet : ${subject}\n\n${text}\n`);
  if (flag !== "--send") console.log("Aperçu seulement. Ajouter --send pour envoyer.");
  else send();
}
