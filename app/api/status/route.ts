import { NextResponse } from "next/server";
import axios from "axios";
import * as cheerio from "cheerio";
import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";

export const runtime = "nodejs";

type Status = {
  ouvintes: number;
  locutor: string;
  programacao: string;
  faixaAtual: string;
  historico: string[];
};

const CACHE_TTL_MS = 15_000;
let cache: { t: number; data: Status } | null = null;

const EMPTY: Status = {
  ouvintes: 0,
  locutor: "—",
  programacao: "—",
  faixaAtual: "—",
  historico: []
};

function ok(data: Status) {
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, max-age=5, s-maxage=5"
    }
  });
}

export async function GET() {
  try {
    if (cache && Date.now() - cache.t < CACHE_TTL_MS) return ok(cache.data);

    const a = await tryMetropolys();
    if (a) return cacheOk(a);

    const b = await tryShoutcast();
    if (b) return cacheOk(b);

    const c = await tryPanelScrape();
    if (c) return cacheOk(c);

    return cacheOk(EMPTY);
  } catch (e) {
    console.error("status error", e);
    return ok(EMPTY);
  }
}

function cacheOk(data: Status) {
  cache = { t: Date.now(), data };
  return ok(data);
}

async function tryMetopolysFetch(url: string) {
  return axios.get(url, {
    timeout: 6000,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      "Accept": "application/json,text/plain,*/*",
      "Referer": process.env.STATUS_REFERER ?? "https://radiohabb.live",
      "Origin": process.env.STATUS_ORIGIN ?? "https://radiohabb.live"
    },
    validateStatus: () => true
  });
}

async function tryMetropolys(): Promise<Status | null> {
  const url = process.env.STATUS_URL_METROPOLYS ?? "https://metropolys.ovh/player/php/status.php";
  try {
    const { data } = await tryMetopolysFetch(url);
    if (!data || typeof data !== "object" || data.error) return null;

    const ouvintes = Number((data as any)?.listeners ?? (data as any)?.ouvintes ?? 0) || 0;
    const faixaAtual = (data as any)?.song ?? (data as any)?.track ?? (data as any)?.faixa ?? "—";
    const locutor = (data as any)?.locutor ?? (data as any)?.dj ?? "—";
    const programacao = (data as any)?.programa ?? (data as any)?.programacao ?? "—";
    const historico: string[] =
      Array.isArray((data as any)?.history) ? (data as any).history.slice(0, 2).map((x: any) => x.title ?? x) : [];

    if (!ouvintes && locutor === "—" && programacao === "—" && faixaAtual === "—") return null;

    return { ouvintes, locutor, programacao, faixaAtual, historico };
  } catch {
    return null;
  }
}

async function tryShoutcast(): Promise<Status | null> {
  const base = process.env.STREAM_BASE ?? "https://sonicpanel.oficialserver.com:8342";
  const candidates = [`${base}/7.html`, `${base}/7.html?sid=1`, `${base}/7.html?sid=0`];

  for (const url of candidates) {
    try {
      const { data, status } = await axios.get(url, { timeout: 6000, responseType: "text", validateStatus: () => true });
      if (status !== 200 || typeof data !== "string") continue;

      const csv = data.replace(/<[^>]+>/g, "").trim();
      const parts = csv.split(",");
      if (parts.length < 7) continue;
      const ouvintes = Number(parts[0]) || 0;
      const faixaAtual = parts[6] || "—";

      return { ouvintes, locutor: "—", programacao: "—", faixaAtual, historico: [] };
    } catch {}
  }
  return null;
}

async function tryPanelScrape(): Promise<Status | null> {
  const loginUrl = process.env.PANEL_LOGIN_URL ?? "https://hlive.ovh/painel/inicio";
  const USER = process.env.PANEL_USERNAME;
  const PASS = process.env.PANEL_PASSWORD;
  if (!USER || !PASS) return null;

  let browser: puppeteer.Browser | null = null;
  try {
    const execPath = await chromium.executablePath();
    browser = await puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: execPath,
      headless: chromium.headless
    });

    const page = await browser.newPage();
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118 Safari/537.36");
    await page.goto(loginUrl, { waitUntil: "domcontentloaded", timeout: 20000 });

    const userSel = 'input[type="text"], input[type="email"]';
    const passSel = 'input[type="password"]';
    const submitSel = "button, input[type=submit]";

    await page.type(userSel, USER, { delay: 20 });
    await page.type(passSel, PASS, { delay: 20 });
    await page.click(submitSel);
    await page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 20000 }).catch(() => {});

    const html = await page.content();
    const $ = cheerio.load(html);
    const allText = $("body").text().replace(/\s+/g, " ").toLowerCase();

    const numberFrom = (label: RegExp) => {
      const m = allText.match(label);
      if (!m) return null;
      const num = (m[1] ?? "").replace(/[^\d]/g, "");
      return Number(num) || null;
    };

    let ouvintes = numberFrom(/ouvintes?\D+(\d{1,4})/) ?? 0;

    let faixaAtual = $("*[id*='faixa'], *[class*='faixa'], *:contains('Faixa atual'), *:contains('Música atual')").first().text().trim();
    if (!faixaAtual) {
      const tCandidate = $("*[id*='song'], *[class*='song'], *:contains('Tocando agora')").first().text().trim();
      faixaAtual = tCandidate || "—";
    }

    let locutor = $("*:contains('Locutor')").first().text().replace(/.*Locutor[:\s]*/i, "").trim();
    if (!locutor || locutor.toLowerCase() == "locutor") locutor = "—";

    let programacao = $("*:contains('Programa')").first().text().replace(/.*Programa[:\s]*/i, "").trim();
    if (!programacao || programacao.toLowerCase() == "programa") programacao = "—";

    const historico: string[] = [];
    $("li, tr, p")
      .filter((_, el) => $(el).text().toLowerCase().includes(" - ") || $(el).text().toLowerCase().includes("–"))
      .slice(0, 2)
      .each((_, el) => {
        const t = $(el).text().replace(/\s+/g, " ").trim();
        if (t.length > 3) historico.push(t);
      });

    const result: Status = {
      ouvintes: ouvintes || 0,
      locutor: locutor || "—",
      programacao: programacao || "—",
      faixaAtual: faixaAtual || "—",
      historico
    };

    if (result.ouvintes === 0 && result.locutor === "—" && result.programacao === "—" && result.faixaAtual === "—") {
      return null;
    }

    return result;
  } catch (e) {
    console.error("panel scrape error", e);
    return null;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
