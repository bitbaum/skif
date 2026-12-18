#!/usr/bin/env node
/**
 * The public header and footer, in a real Chromium against the production
 * build (.github/workflows/ci.yml): / and /act at 320, 360, 390, 768, 1024, 1100,
 * 1280 and 1440px, menu closed and open, and the footer. Screenshots and
 * report.json go to CHROME_OUT, uploaded as an artifact so a change to the
 * chrome can be compared with the page before it.
 *
 * It fails when the emergency button is not in view, covered, or not
 * reachable by Tab, in any of those states, or when the footer does not
 * start with the emergency numbers: Skif is a safety product, and those two
 * hold at every width (src/components/site/site-header.tsx, public-footer.tsx).
 *
 *   BASE_URL=http://localhost:3000 node scripts/ci/chrome-shots.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.CHROME_OUT ?? "chrome-shots";
const PAGES = [
  ["home", "/"],
  ["act", "/act"],
];
const WIDTHS = [320, 360, 390, 768, 1024, 1100, 1280, 1440];
/** The bar's emergency button: sitekit's pinned slot, or the header row
 * before sitekit. Not the Emergency entry inside a menu or panel. */
const EMERGENCY =
  '.sk-pinned a[href$="/emergency"], header > div > a[href$="/emergency"]';
/** The control that opens the menu: sitekit's phone menu or first section panel. */
const OPENERS = [
  ".sk-grouped-menu > summary",
  ".sk-panel > summary",
  // The header before sitekit, so the same script can shoot the page before a change.
  'button[aria-controls="phone-menu"]',
  "header nav button[aria-expanded]",
];

/** The first match that is on screen, or null. */
async function firstVisible(page, selectors) {
  for (const s of selectors) {
    for (const el of await page.locator(s).all())
      if (await el.isVisible()) return el;
  }
  return null;
}

/** Whether the emergency link is in view and on top (not under a sheet). */
async function emergencyShown(page) {
  return page.evaluate((sel) => {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) continue;
      if (
        r.left < 0 ||
        r.right > innerWidth ||
        r.top < 0 ||
        r.bottom > innerHeight
      )
        continue;
      const hit = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      if (hit && el.contains(hit))
        return {
          x: Math.round(r.left),
          y: Math.round(r.top),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
    }
    return null;
  }, EMERGENCY);
}

/**
 * What a before/after ledger compares, measured rather than eyeballed: the
 * header's height and what its row shows, and the featured photo of an open
 * panel (the source the browser chose and its bytes). Recorded, never failed.
 */
async function measureHeader(page) {
  return page.evaluate(() => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width && r.height
        ? { w: Math.round(r.width), h: Math.round(r.height) }
        : null;
    };
    const header = document.querySelector("header");
    const stage = [...(header?.querySelectorAll("span") ?? [])].find(
      (s) => s.children.length === 0 && /beta/i.test(s.textContent ?? ""),
    );
    const img = [...document.querySelectorAll("header img")].find(
      (i) => i.getBoundingClientRect().width > 0,
    );
    const chevron = document.querySelector(
      ".sk-panel > summary svg, header nav button[aria-expanded] svg",
    );
    // The menu button's icon: sitekit's glyph (its inked size, measured on a
    // canvas in the glyph's own font) or the header's svg before sitekit.
    const menuIcon = (() => {
      const glyph = [
        ...document.querySelectorAll(
          ".sk-grouped-menu > summary span[aria-hidden], .sk-grouped-menu > summary .sk-menu-closed span[aria-hidden]",
        ),
      ].find((el) => el.getBoundingClientRect().width > 0);
      if (glyph && !glyph.closest("summary")?.querySelector("svg")) {
        const c = getComputedStyle(glyph);
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
        const m = ctx.measureText(glyph.textContent ?? "");
        return {
          kind: "glyph",
          text: glyph.textContent,
          fontSize: c.fontSize,
          inkW: +(m.actualBoundingBoxLeft + m.actualBoundingBoxRight).toFixed(1),
          inkH: +(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent).toFixed(1),
          button: box(glyph.closest("summary")),
        };
      }
      const svg = [
        ...document.querySelectorAll(
          '.sk-grouped-menu > summary svg, button[aria-controls="phone-menu"] svg',
        ),
      ].find((el) => el.getBoundingClientRect().width > 0);
      if (!svg) return null;
      // The drawn lines: the geometry's box plus the stroke, in CSS px.
      const vb = svg.viewBox.baseVal;
      const scale = vb && vb.width ? svg.getBoundingClientRect().width / vb.width : 1;
      const g = svg.getBBox();
      const sw = parseFloat(getComputedStyle(svg.querySelector("path, line, rect") ?? svg).strokeWidth) || 0;
      return {
        kind: "svg",
        ...box(svg),
        viewBox: svg.getAttribute("viewBox"),
        inkW: +((g.width + sw) * scale).toFixed(1),
        inkH: +((g.height + sw) * scale).toFixed(1),
        stroke: +(sw * scale).toFixed(2),
      };
    })();
    const entry = img?.currentSrc
      ? performance.getEntriesByName(img.currentSrc)[0]
      : null;
    return {
      header: box(header),
      stage: stage
        ? { text: stage.textContent, ...box(stage), clipped: stage.scrollWidth > stage.clientWidth }
        : null,
      chevron: chevron
        ? {
            ...box(chevron),
            stroke: getComputedStyle(chevron).strokeWidth,
            viewBox: chevron.getAttribute("viewBox"),
          }
        : null,
      menuIcon,
      rowActions: Boolean(
        box(document.querySelector(".sk-masthead-row > .sk-account-actions")),
      ),
      featured: img
        ? {
            currentSrc: img.currentSrc,
            natural: img.naturalWidth,
            shown: box(img),
            bytes: entry ? entry.encodedBodySize || entry.transferSize : null,
          }
        : null,
    };
  });
}

/** Tab presses until the emergency link has focus, or null within 80. */
async function tabsToEmergency(page) {
  for (let i = 1; i <= 80; i++) {
    await page.keyboard.press("Tab");
    const here = await page.evaluate((sel) => {
      const a = document.activeElement;
      return Boolean(a && a.matches(sel));
    }, EMERGENCY);
    if (here) return i;
  }
  return null;
}

const browser = await chromium.launch();
const report = [];
const failures = [];
await mkdir(OUT, { recursive: true });

for (const [name, url] of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(BASE + url, { waitUntil: "load" });
    await page.waitForTimeout(800);
    const row = { page: name, width };

    row.closed = await emergencyShown(page);
    row.closedMeasure = await measureHeader(page);
    row.closedTabs = await tabsToEmergency(page);
    row.sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    await page.keyboard.press("Escape");
    await page.evaluate(() =>
      document.activeElement instanceof HTMLElement
        ? document.activeElement.blur()
        : null,
    );
    await page.screenshot({
      path: path.join(OUT, `${name}-${width}-closed.png`),
    });

    const opener = await firstVisible(page, OPENERS);
    if (opener) {
      await opener.click();
      await page.waitForTimeout(400);
      await page.screenshot({
        path: path.join(OUT, `${name}-${width}-open.png`),
      });
      await page.waitForLoadState("networkidle").catch(() => {});
      row.openMeasure = await measureHeader(page);
      row.open = await emergencyShown(page);
      row.openTabs = await tabsToEmergency(page);
    } else {
      row.open = "no menu";
    }

    if (!row.closed)
      failures.push(
        `${name} ${width}px: emergency button not in view (menu closed)`,
      );
    if (!row.closedTabs)
      failures.push(
        `${name} ${width}px: emergency button not reachable by Tab (menu closed)`,
      );
    if (opener && !row.open)
      failures.push(
        `${name} ${width}px: emergency button not in view (menu open)`,
      );
    if (opener && !row.openTabs)
      failures.push(
        `${name} ${width}px: emergency button not reachable by Tab (menu open)`,
      );
    if (row.sideways > 0)
      failures.push(
        `${name} ${width}px: scrolls sideways by ${row.sideways}px`,
      );

    if (name === "home") {
      await page.goto(BASE + url, { waitUntil: "load" });
      await page.waitForTimeout(800);
      const box = await page.evaluate(() => {
        const numbers = document.querySelector(
          '[aria-labelledby="emergency-title"]',
        );
        const footer = document.querySelector("footer");
        if (!numbers || !footer) return null;
        const n = numbers.getBoundingClientRect();
        const f = footer.getBoundingClientRect();
        const firstTel = document.querySelector('a[href^="tel:"]');
        const firstFooterLink = footer.querySelector('a:not([href^="tel:"])');
        return {
          top: n.top + scrollY,
          bottom: Math.max(n.bottom, f.bottom) + scrollY,
          numbersFirst:
            Boolean(firstTel && numbers.contains(firstTel)) &&
            (!firstFooterLink ||
              n.top <= firstFooterLink.getBoundingClientRect().top),
          numbers: [...numbers.querySelectorAll('a[href^="tel:"]')].map((a) =>
            a.getAttribute("href"),
          ),
        };
      });
      row.footerHeadings = await page.evaluate(() => {
        const h = document.querySelector("footer nav h2, footer nav h3");
        if (!h) return null;
        const c = getComputedStyle(h);
        return {
          text: h.textContent,
          font: c.fontFamily.split(",")[0],
          size: c.fontSize,
          weight: c.fontWeight,
          lineHeight: c.lineHeight,
          tracking: c.letterSpacing,
          transform: c.textTransform,
          color: c.color,
        };
      });
      row.footer = box && {
        numbersFirst: box.numbersFirst,
        numbers: box.numbers,
        height: Math.round(box.bottom - box.top),
      };
      if (!box || !box.numbersFirst)
        failures.push(
          `footer ${width}px: does not start with the emergency numbers`,
        );
      if (box) {
        await page.screenshot({
          path: path.join(OUT, `footer-${width}.png`),
          fullPage: true,
          clip: { x: 0, y: box.top, width, height: box.bottom - box.top },
        });
      }
    }
    report.push(row);
    await page.close();
  }
}
/** Each page's <head> as a share card or a search engine reads it, so a
 * change to the root metadata is compared tag by tag with the page before. */
const HEAD_PAGES = ["/", "/act", "/library", "/emergency", "/privacy", "/de", "/fr/act"];
const heads = {};
for (const url of HEAD_PAGES) {
  const page = await browser.newPage();
  await page.goto(BASE + url, { waitUntil: "domcontentloaded" });
  heads[url] = await page.evaluate(() => {
    const strip = (v) => v ?? "";
    const tags = [`title=${document.title}`];
    for (const m of document.head.querySelectorAll("meta[name], meta[property]")) {
      const k = m.getAttribute("name") ?? m.getAttribute("property");
      if (/^(description|application-name|og:|twitter:)/.test(k))
        tags.push(`${k}=${strip(m.getAttribute("content"))}`);
    }
    for (const l of document.head.querySelectorAll("link[rel]")) {
      const r = l.getAttribute("rel");
      if (/canonical|icon|manifest|alternate/.test(r))
        tags.push(`link ${r}${l.hreflang ? `[${l.hreflang}]` : ""}=${strip(l.getAttribute("href"))}`);
    }
    return tags;
  });
  await page.close();
}
await browser.close();
await writeFile(
  path.join(OUT, "report.json"),
  JSON.stringify({ base: BASE, report, heads, failures }, null, 2),
);
for (const row of report) console.log(JSON.stringify(row));
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
