/**
 * TENBIN COFFEE — Complete Figma Design Generator
 * ─────────────────────────────────────────────────
 * HOW TO USE:
 *   1. Open Figma (web or desktop)
 *   2. Open the file "3D-coffeeshop-wireframe" (or any Figma file)
 *   3. Go to Menu → Plugins → Development → Open Console
 *   4. Paste this entire script and press Enter
 *   5. The script will build out all pages and frames automatically
 *
 * This generates:
 *   • Page 1 — Desktop (1440px wide): Navbar, Hero, Services, Gallery, Coffee Finder, Footer
 *   • Page 2 — Mobile (390px wide): All sections responsive
 *   • Page 3 — Components: Buttons, Cards, Badges, Tags
 *   • Page 4 — Tokens: Color palette, Typography scale
 */

(async () => {

  // ─── DESIGN TOKENS ────────────────────────────────────────────────────────
  const T = {
    // Colors
    bg:          { r: 0.031, g: 0.027, b: 0.024, a: 1 }, // #080706
    bgCard:      { r: 1,     g: 1,     b: 1,     a: 0.018 },
    bgCardHover: { r: 1,     g: 1,     b: 1,     a: 0.034 },
    accent:      { r: 1,     g: 0.655, b: 0.149, a: 1 }, // #FFA726
    accentDark:  { r: 0.784, g: 0.471, b: 0,     a: 1 }, // #C77800
    accentLight: { r: 1,     g: 0.718, b: 0.302, a: 1 }, // #FFB74D
    white:       { r: 1,     g: 1,     b: 1,     a: 1 },
    white70:     { r: 1,     g: 1,     b: 1,     a: 0.70 },
    white50:     { r: 1,     g: 1,     b: 1,     a: 0.50 },
    white40:     { r: 1,     g: 1,     b: 1,     a: 0.40 },
    white25:     { r: 1,     g: 1,     b: 1,     a: 0.25 },
    white10:     { r: 1,     g: 1,     b: 1,     a: 0.10 },
    white05:     { r: 1,     g: 1,     b: 1,     a: 0.05 },
    accentAlpha: { r: 1,     g: 0.655, b: 0.149, a: 0.10 },
    // Typography
    monoFont: { family: "Courier New",   style: "Regular" },
    sansFont: { family: "Inter",         style: "Regular" },
    sansBold: { family: "Inter",         style: "Bold" },
    sansMed:  { family: "Inter",         style: "Medium" },
    // Spacing
    gap: 24,
    sectionPadX: 80,
    sectionPadY: 128,
  };

  // ─── HELPERS ──────────────────────────────────────────────────────────────

  async function loadFonts() {
    try {
      await figma.loadFontAsync({ family: "Inter",       style: "Regular" });
      await figma.loadFontAsync({ family: "Inter",       style: "Medium" });
      await figma.loadFontAsync({ family: "Inter",       style: "Bold" });
      await figma.loadFontAsync({ family: "Inter",       style: "SemiBold" });
      await figma.loadFontAsync({ family: "Courier New", style: "Regular" });
      await figma.loadFontAsync({ family: "Courier New", style: "Bold" });
    } catch(e) {
      console.log("Font load warning:", e.message);
    }
  }

  function solid(color) {
    return [{ type: "SOLID", color: { r: color.r, g: color.g, b: color.b }, opacity: color.a ?? 1 }];
  }

  function noFill() { return []; }

  function border(color, weight = 1) {
    return [{ type: "SOLID", color: { r: color.r, g: color.g, b: color.b }, opacity: color.a ?? 1 }];
  }

  function rect(parent, { x=0, y=0, w=100, h=40, fill=null, stroke=null, strokeW=1, radius=0, name="Rect" }) {
    const r = figma.createRectangle();
    r.name = name;
    r.x = x; r.y = y;
    r.resize(w, h);
    r.fills = fill ? solid(fill) : noFill();
    if (stroke) { r.strokes = border(stroke); r.strokeWeight = strokeW; r.strokeAlign = "INSIDE"; }
    r.cornerRadius = radius;
    parent.appendChild(r);
    return r;
  }

  function txt(parent, { x=0, y=0, w=null, text="", size=14, font=null, color=null, align="LEFT", name="Text", lineH=null, letterSpace=0 }) {
    const t = figma.createText();
    t.name = name;
    t.fontName = font || T.sansFont;
    t.characters = text;
    t.fontSize = size;
    t.fills = solid(color || T.white);
    t.textAlignHorizontal = align;
    if (letterSpace) t.letterSpacing = { value: letterSpace, unit: "PIXELS" };
    if (lineH) t.lineHeight = { value: lineH, unit: "PIXELS" };
    if (w) t.resize(w, t.height);
    t.x = x; t.y = y;
    parent.appendChild(t);
    return t;
  }

  function frame(parent, { x=0, y=0, w=100, h=100, fill=null, stroke=null, strokeW=1, radius=0, name="Frame", clip=false, auto=false, dir="VERTICAL", pad=0, gap=0 }) {
    const f = figma.createFrame();
    f.name = name;
    f.x = x; f.y = y;
    f.resize(w, h);
    f.fills = fill ? solid(fill) : noFill();
    if (stroke) { f.strokes = border(stroke); f.strokeWeight = strokeW; f.strokeAlign = "INSIDE"; }
    f.cornerRadius = radius;
    f.clipsContent = clip;
    if (auto) {
      f.layoutMode = dir;
      f.primaryAxisSizingMode = "AUTO";
      f.counterAxisSizingMode = "AUTO";
      f.itemSpacing = gap;
      if (typeof pad === "number") {
        f.paddingTop = f.paddingBottom = f.paddingLeft = f.paddingRight = pad;
      } else {
        f.paddingTop = pad.top || 0;
        f.paddingBottom = pad.bottom || 0;
        f.paddingLeft = pad.left || 0;
        f.paddingRight = pad.right || 0;
      }
    }
    if (parent) parent.appendChild(f);
    return f;
  }

  // ─── PAGE SETUP ───────────────────────────────────────────────────────────

  async function setupPage(name) {
    let page = figma.root.children.find(p => p.name === name);
    if (!page) {
      page = figma.createPage();
      page.name = name;
    }
    figma.currentPage = page;
    return page;
  }

  // ─── SECTION: NAVBAR ──────────────────────────────────────────────────────

  function buildNavbar(page, w=1440) {
    const nav = frame(page, { name: "Navbar", w, h: 72, fill: T.bg });

    // Logo
    txt(nav, { x: 80, y: 24, text: "TENBIN", size: 18, font: T.sansBold, color: T.white, name: "Logo / TENBIN" });
    txt(nav, { x: 163, y: 27, text: "coffee", size: 14, font: T.monoFont, color: T.white25, name: "Logo / coffee" });

    // Nav links
    const links = ["Roasts", "How It Works", "Coffee Finder"];
    const linkStartX = w / 2 - 160;
    links.forEach((link, i) => {
      txt(nav, { x: linkStartX + i * 140, y: 26, text: link, size: 14, font: T.sansMed, color: T.white50, name: `NavLink / ${link}` });
    });

    // Right actions
    txt(nav, { x: w - 250, y: 26, text: "Cart [0]", size: 14, font: T.monoFont, color: T.white50, name: "Cart" });
    txt(nav, { x: w - 180, y: 26, text: "Sign In", size: 14, font: T.monoFont, color: T.white50, name: "Sign In" });

    // Join button
    const joinBtn = frame(nav, { x: w - 110, y: 18, w: 68, h: 34, fill: T.accentAlpha, stroke: T.accent, strokeW: 1, radius: 6, name: "Join Button" });
    txt(joinBtn, { x: 10, y: 8, text: "Join →", size: 12, font: T.monoFont, color: T.accent });

    // Bottom border
    rect(nav, { x: 0, y: 71, w, h: 1, fill: T.white10, name: "Border / Bottom" });

    return nav;
  }

  // ─── SECTION: HERO ────────────────────────────────────────────────────────

  function buildHero(page, yOffset=72, w=1440) {
    const hero = frame(page, { name: "Hero", x: 0, y: yOffset, w, h: 900, fill: T.bg });

    // Background grid lines
    const grid = rect(hero, { x: 0, y: 0, w, h: 900, name: "BG / Grid Overlay" });
    grid.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 }, opacity: 0.012 }];

    // LEFT CONTENT (x=80, y=120)
    const leftX = T.sectionPadX;
    const leftY = 120;

    // Status badge
    const statusBadge = frame(hero, { x: leftX, y: leftY, w: 380, h: 24, name: "Badge / Status" });
    rect(statusBadge, { x: 0, y: 6, w: 8, h: 8, fill: T.accent, radius: 4, name: "Dot" });
    txt(statusBadge, { x: 16, y: 2, text: "> ROASTING NOW // BATCH 042 — SINGLE-ORIGIN SERIES", size: 10, font: T.monoFont, color: T.accent, name: "Status Text" });

    // Main headline
    txt(hero, { x: leftX, y: leftY + 40, text: "Precision", size: 84, font: T.sansMed, color: T.white, name: "H1 / Line 1" });
    txt(hero, { x: leftX, y: leftY + 130, text: "meets", size: 84, font: T.sansMed, color: T.accent, name: "H1 / Line 2 (accent)" });
    txt(hero, { x: leftX, y: leftY + 220, text: "organic.", size: 84, font: T.sansMed, color: T.white, name: "H1 / Line 3" });

    // Barista status card
    const baristaCard = frame(hero, { x: leftX, y: leftY + 330, w: 520, h: 90, fill: T.accentAlpha, stroke: { ...T.accent, a: 0.12 }, strokeW: 1, radius: 12, name: "Card / Barista Status" });
    txt(baristaCard, { x: 20, y: 14, text: "BARISTA ONLINE  ▋", size: 10, font: T.monoFont, color: T.accent, name: "Status Label" });
    txt(baristaCard, { x: 20, y: 34, w: 480, text: "Good morning.", size: 16, font: T.sansMed, color: T.white, name: "Time Headline" });
    txt(baristaCard, { x: 20, y: 58, w: 480, text: "Your ritual starts here — precision-roasted for first light.", size: 13, font: T.sansFont, color: T.white40, name: "Time Subtext" });

    // Body paragraph
    txt(hero, { x: leftX, y: leftY + 440, w: 520, text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua — sealed in our signature 6×6×6 cube.", size: 16, font: T.sansFont, color: T.white40, lineH: 28, name: "Body / Paragraph" });

    // Shipping label
    txt(hero, { x: leftX, y: leftY + 530, text: "Free shipping over $40  ·  Roasted to order  ·  100% traceable origin", size: 10, font: T.monoFont, color: T.white25, name: "Shipping Label" });

    // CTAs
    const ctaShop = frame(hero, { x: leftX, y: leftY + 568, w: 160, h: 52, fill: T.white, radius: 4, name: "CTA / Shop Roasts" });
    txt(ctaShop, { x: 26, y: 14, text: "Shop Roasts", size: 14, font: { family: "Inter", style: "SemiBold" }, color: T.bg, name: "CTA Label" });

    const ctaFind = frame(hero, { x: leftX + 176, y: leftY + 568, w: 176, h: 52, stroke: { ...T.accent, a: 0.28 }, strokeW: 1, radius: 4, name: "CTA / Find My Coffee" });
    txt(ctaFind, { x: 24, y: 14, text: "Find My Coffee", size: 14, font: T.sansMed, color: T.white70, name: "CTA Label" });

    // Stats bar
    rect(hero, { x: leftX, y: leftY + 660, w: 520, h: 1, fill: T.white10, name: "Stats / Divider" });
    const stats = [
      { value: "±0.2°C", label: "ROAST PRECISION", color: T.accent },
      { value: "042",    label: "CURRENT BATCH",   color: T.white70 },
      { value: "4",      label: "ORIGINS",          color: T.white70 },
      { value: "100%",   label: "TRACEABLE",        color: T.accentLight },
    ];
    stats.forEach((s, i) => {
      txt(hero, { x: leftX + i * 130, y: leftY + 678, text: s.value, size: 22, font: T.sansMed, color: s.color, name: `Stat / ${s.label} Value` });
      txt(hero, { x: leftX + i * 130, y: leftY + 706, text: s.label, size: 9,  font: T.monoFont, color: T.white25, name: `Stat / ${s.label} Label` });
    });

    // RIGHT — Cube placeholder
    const cubeArea = frame(hero, { x: w - 680, y: 60, w: 600, h: 780, name: "Cube / Container" });

    // Corner brackets
    const cornerColor = { ...T.accent, a: 0.2 };
    rect(cubeArea, { x: 16,  y: 16,  w: 28, h: 2,  fill: cornerColor, name: "Corner TL H" });
    rect(cubeArea, { x: 16,  y: 16,  w: 2,  h: 28, fill: cornerColor, name: "Corner TL V" });
    rect(cubeArea, { x: 556, y: 16,  w: 28, h: 2,  fill: cornerColor, name: "Corner TR H" });
    rect(cubeArea, { x: 582, y: 16,  w: 2,  h: 28, fill: cornerColor, name: "Corner TR V" });
    rect(cubeArea, { x: 16,  y: 742, w: 28, h: 2,  fill: cornerColor, name: "Corner BL H" });
    rect(cubeArea, { x: 16,  y: 736, w: 2,  h: 28, fill: cornerColor, name: "Corner BL V" });
    rect(cubeArea, { x: 556, y: 742, w: 28, h: 2,  fill: cornerColor, name: "Corner BR H" });
    rect(cubeArea, { x: 582, y: 736, w: 2,  h: 28, fill: cornerColor, name: "Corner BR V" });

    // Cube box
    const cube = frame(cubeArea, { x: 160, y: 220, w: 280, h: 280, stroke: { ...T.accent, a: 0.25 }, strokeW: 1, radius: 8, name: "Cube / 3D Box" });
    rect(cube, { x: 0, y: 0, w: 280, h: 280, fill: { r: 1, g: 0.655, b: 0.149, a: 0.04 }, name: "Cube / Fill" });
    txt(cube, { x: 72, y: 110, text: "6×6×6", size: 36, font: T.sansMed, color: { ...T.accent, a: 0.8 }, align: "CENTER", name: "Cube / Label" });
    txt(cube, { x: 72, y: 152, text: "BATCH 042", size: 12, font: T.monoFont, color: T.white25, align: "CENTER", name: "Cube / Sublabel" });

    // Floating metrics
    const metrics = [
      { label: "Roast Temp", value: "196°C", x: 0,   y: 160 },
      { label: "Batch No.",  value: "042",   x: 456,  y: 110 },
      { label: "Cup Score",  value: "97.4",  x: 468,  y: 480 },
      { label: "Altitude",   value: "1,900m",x: 0,    y: 490 },
    ];
    metrics.forEach(m => {
      const chip = frame(cubeArea, { x: m.x, y: m.y, w: 90, h: 42, fill: { ...T.accent, a: 0.05 }, stroke: { ...T.accent, a: 0.12 }, strokeW: 1, radius: 6, name: `Metric / ${m.label}` });
      txt(chip, { x: 8, y: 6,  text: m.value, size: 11, font: T.monoFont, color: T.accent, name: "Value" });
      txt(chip, { x: 8, y: 22, text: m.label.toUpperCase(), size: 8, font: T.monoFont, color: T.white25, name: "Label" });
    });

    // Ambient glow
    const glow = rect(hero, { x: w - 680, y: 60, w: 600, h: 780, name: "FX / Ambient Glow" });
    glow.fills = [{ type: "SOLID", color: { r: 1, g: 0.655, b: 0.149 }, opacity: 0.035 }];

    return hero;
  }

  // ─── SECTION: HOW IT WORKS / SERVICES ───────────────────────────────────

  function buildServices(page, yOffset, w=1440) {
    const section = frame(page, { name: "Section / How It Works", x: 0, y: yOffset, w, h: 680, fill: T.bg });

    // Header
    txt(section, { x: T.sectionPadX, y: T.sectionPadY, text: "01 // HOW IT WORKS", size: 10, font: T.monoFont, color: T.white25, name: "Section Label" });
    txt(section, { x: T.sectionPadX, y: T.sectionPadY + 24, text: "Smarter roasting.", size: 52, font: T.sansMed, color: T.white, name: "H2 / Line 1" });
    txt(section, { x: T.sectionPadX, y: T.sectionPadY + 82, text: "Better every cup.", size: 52, font: T.sansMed, color: T.white, name: "H2 / Line 2" });

    // Cards
    const cards = [
      {
        tag: "MOD_01", title: "Precision Roast Profiling",
        desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Our roasters analyze real-time atmospheric data — elevation, humidity, ambient temperature — and carefully adjust roasting curves for each single-origin batch.",
        stat: "±0.2°C precision", metric: "99.8%", metricLabel: "BATCH ACCURACY",
        accent: T.accent, icon: "◈",
      },
      {
        tag: "MOD_02", title: "X-Ray Bean Inspection",
        desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Every bean is visually inspected using near-infrared imaging. Defects, density anomalies, and moisture irregularities are flagged before roasting.",
        stat: "100% traceable", metric: "10,000+", metricLabel: "BEANS / BATCH",
        accent: T.accentLight, icon: "◉",
      },
      {
        tag: "MOD_03", title: "Secure Commerce",
        desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Built on a headless architecture with PCI-compliant tokenized payments. Your card data never touches our servers. Global CDN ensures sub-100ms delivery.",
        stat: "<100ms load", metric: "256-bit", metricLabel: "TLS ENCRYPTION",
        accent: T.accentDark, icon: "◇",
      },
    ];

    const cardW = (w - T.sectionPadX * 2 - T.gap * 2) / 3;
    const cardY = 300;

    cards.forEach((card, i) => {
      const cx = T.sectionPadX + i * (cardW + T.gap);
      const cardFrame = frame(section, { x: cx, y: cardY, w: cardW, h: 340, fill: T.bgCard, stroke: T.white10, strokeW: 1, radius: 12, name: `Card / ${card.title}` });

      txt(cardFrame, { x: 24, y: 24, text: card.tag, size: 9, font: T.monoFont, color: T.white25, name: "Tag" });

      const badge = frame(cardFrame, { x: cardW - 130, y: 20, w: 106, h: 28, fill: { ...card.accent, a: 0.08 }, stroke: { ...card.accent, a: 0.25 }, strokeW: 1, radius: 16, name: "Stat Badge" });
      txt(badge, { x: 10, y: 6, text: card.stat, size: 10, font: T.monoFont, color: card.accent, name: "Stat Text" });

      txt(cardFrame, { x: 24, y: 62, text: card.icon, size: 24, font: T.sansFont, color: card.accent, name: "Icon" });
      txt(cardFrame, { x: 52, y: 66, text: card.title, size: 20, font: T.sansMed, color: T.white, name: "Title" });

      txt(cardFrame, { x: 24, y: 108, w: cardW - 48, text: card.desc, size: 14, font: T.sansFont, color: T.white40, lineH: 22, name: "Description" });

      rect(cardFrame, { x: 24, y: 304, w: cardW - 48, h: 1, fill: T.white10, name: "Divider" });
      txt(cardFrame, { x: 24, y: 314, text: card.metric, size: 18, font: T.sansMed, color: card.accent, name: "Metric Value" });
      txt(cardFrame, { x: 24, y: 338, text: card.metricLabel, size: 9, font: T.monoFont, color: T.white25, name: "Metric Label" });
    });

    return section;
  }

  // ─── SECTION: GALLERY ─────────────────────────────────────────────────────

  function buildGallery(page, yOffset, w=1440) {
    const section = frame(page, { name: "Section / Our Roasts", x: 0, y: yOffset, w, h: 780, fill: T.bg });

    txt(section, { x: T.sectionPadX, y: T.sectionPadY, text: "02 // SINGLE-ORIGIN COLLECTION", size: 10, font: T.monoFont, color: T.white25, name: "Section Label" });
    txt(section, { x: T.sectionPadX, y: T.sectionPadY + 24, text: "Our Roasts", size: 52, font: T.sansMed, color: T.white, name: "H2" });
    txt(section, { x: w - T.sectionPadX - 220, y: T.sectionPadY + 36, text: "Scroll or wheel  ·  Click to inspect →", size: 10, font: T.monoFont, color: T.white25, name: "Hint" });

    // Scroll progress bar
    rect(section, { x: T.sectionPadX, y: T.sectionPadY + 78, w: 200, h: 1, fill: T.white10, radius: 1, name: "Progress / Track" });
    rect(section, { x: T.sectionPadX, y: T.sectionPadY + 78, w: 60,  h: 1, fill: T.accent, radius: 1, name: "Progress / Fill" });

    const products = [
      { name: "Ethiopia Yirgacheffe", roast: "Light Roast",    notes: "Floral · Bergamot · White Peach",    price: "$28", sku: "TC-1041", origin: "Gedeo Zone, Ethiopia · 1,800–2,200m", accent: T.accentLight },
      { name: "Colombia Supremo",     roast: "Medium Roast",   notes: "Milk Chocolate · Caramel · Red Apple",price: "$26", sku: "TC-1042", origin: "Huila Dept., Colombia · 1,600–1,900m", accent: T.accent },
      { name: "Sumatra Mandheling",   roast: "Dark Roast",     notes: "Dark Cocoa · Cedar · Black Pepper",   price: "$26", sku: "TC-1043", origin: "North Sumatra, Indonesia · 1,000–1,500m", accent: { r: 0.553, g: 0.431, b: 0.388, a: 1 } },
      { name: "Guatemala Acatenango", roast: "Espresso Roast", notes: "Hazelnut · Brown Sugar · Dried Citrus",price: "$29", sku: "TC-1044", origin: "Chimaltenango, Guatemala · 1,700–2,000m", accent: { r: 1, g: 0.561, b: 0, a: 1 } },
    ];

    const cardW = 320;
    const cardH = 480;
    const cubeBoxH = 280;

    products.forEach((p, i) => {
      const cx = T.sectionPadX + i * (cardW + 24);
      const cy = 220;
      const card = frame(section, { x: cx, y: cy, w: cardW, h: cardH, fill: T.bg, name: `Product / ${p.name}` });

      // Cube area
      const cubeBox = frame(card, { x: 0, y: 0, w: cardW, h: cubeBoxH, fill: { ...p.accent, a: 0.06 }, stroke: { ...p.accent, a: 0.15 }, strokeW: 1, radius: 12, name: "Cube Area" });

      // Cube representation
      const cubeInner = frame(cubeBox, { x: cardW/2 - 60, y: cubeBoxH/2 - 60, w: 120, h: 120, stroke: { ...p.accent, a: 0.4 }, strokeW: 1, radius: 6, name: "Cube" });
      rect(cubeInner, { x: 0, y: 0, w: 120, h: 120, fill: { ...p.accent, a: 0.06 }, name: "Cube Fill" });
      txt(cubeInner, { x: 12, y: 44, text: p.sku, size: 11, font: T.monoFont, color: { ...p.accent, a: 0.6 }, name: "SKU" });
      txt(cubeInner, { x: 12, y: 62, text: p.roast, size: 10, font: T.monoFont, color: T.white40, name: "Roast" });

      // Price badge
      const priceBadge = frame(cubeBox, { x: cardW - 72, y: 16, w: 56, h: 28, fill: { r: 0, g: 0, b: 0, a: 0.55 }, stroke: { ...p.accent, a: 0.3 }, strokeW: 1, radius: 4, name: "Price Badge" });
      txt(priceBadge, { x: 10, y: 6, text: p.price, size: 13, font: T.monoFont, color: p.accent, name: "Price" });

      // SKU bottom
      txt(cubeBox, { x: 16, y: cubeBoxH - 28, text: p.sku, size: 10, font: T.monoFont, color: { ...p.accent, a: 0.45 }, name: "SKU Bottom" });

      // Info
      txt(card, { x: 0, y: cubeBoxH + 16, text: p.name, size: 20, font: T.sansMed, color: T.white, name: "Product Name" });

      const roastBadge = frame(card, { x: cardW - 110, y: cubeBoxH + 16, w: 106, h: 24, fill: { ...p.accent, a: 0.08 }, stroke: { ...p.accent, a: 0.22 }, strokeW: 1, radius: 20, name: "Roast Badge" });
      txt(roastBadge, { x: 8, y: 4, text: p.roast, size: 10, font: T.monoFont, color: p.accent, name: "Roast Text" });

      txt(card, { x: 0, y: cubeBoxH + 46, text: p.notes, size: 11, font: T.monoFont, color: T.white40, name: "Tasting Notes" });
      txt(card, { x: 0, y: cubeBoxH + 74, w: cardW, text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.", size: 13, font: T.sansFont, color: T.white40, lineH: 20, name: "Description" });
      txt(card, { x: 0, y: cubeBoxH + 132, text: p.origin, size: 10, font: T.monoFont, color: T.white25, name: "Origin" });

      // CTA
      txt(card, { x: 0, y: cubeBoxH + 168, text: "Add to Cart →", size: 11, font: T.monoFont, color: p.accent, name: "Add to Cart" });
      txt(card, { x: 130, y: cubeBoxH + 168, text: "Details ↗", size: 10, font: T.monoFont, color: T.white25, name: "Details" });
    });

    return section;
  }

  // ─── SECTION: COFFEE FINDER ───────────────────────────────────────────────

  function buildFinder(page, yOffset, w=1440) {
    const section = frame(page, { name: "Section / Coffee Finder", x: 0, y: yOffset, w, h: 660, fill: T.bg });

    const panelW = (w - T.sectionPadX * 2 - 1) / 2;

    // Outer card
    const card = frame(section, { x: T.sectionPadX, y: T.sectionPadY, w: w - T.sectionPadX*2, h: 500, fill: { r: 1, g: 0.655, b: 0.149, a: 0.03 }, stroke: T.white10, strokeW: 1, radius: 24, name: "Finder Card" });

    // Left — Quiz panel
    txt(card, { x: 56, y: 48, text: "03 // COFFEE FINDER", size: 10, font: T.monoFont, color: T.accent, name: "Section Label" });
    txt(card, { x: 56, y: 68, text: "Find Your Perfect Pour", size: 36, font: T.sansMed, color: T.white, name: "H2" });
    txt(card, { x: 56, y: 118, w: panelW - 56, text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Answer three quick questions and we will match you to the ideal single-origin roast.", size: 14, font: T.sansFont, color: T.white40, lineH: 22, name: "Description" });

    // Match Score
    txt(card, { x: 56, y: 196, text: "MATCH SCORE", size: 9, font: T.monoFont, color: T.white25, name: "Match Label" });
    txt(card, { x: panelW - 30, y: 193, text: "38%", size: 13, font: T.monoFont, color: T.accent, name: "Match Value" });
    rect(card, { x: 56, y: 218, w: panelW - 56, h: 2, fill: T.white10, radius: 1, name: "Progress Track" });
    rect(card, { x: 56, y: 218, w: (panelW - 56) * 0.38, h: 2, fill: T.accent, radius: 1, name: "Progress Fill" });

    // Quiz step
    txt(card, { x: 56, y: 250, text: "STEP 1 / 3", size: 9, font: T.monoFont, color: T.white25, name: "Step Counter" });
    txt(card, { x: 56, y: 278, text: "> How do you brew?", size: 13, font: T.monoFont, color: T.white70, name: "Question" });

    const options = ["Espresso", "Pour Over", "French Press", "AeroPress", "Cold Brew"];
    let optX = 56;
    options.forEach(opt => {
      const optW = opt.length * 8 + 32;
      const optBtn = frame(card, { x: optX, y: 312, w: optW, h: 36, stroke: T.white10, strokeW: 1, radius: 20, name: `Option / ${opt}` });
      txt(optBtn, { x: 12, y: 8, text: opt, size: 13, font: T.sansMed, color: T.white40, name: "Option Text" });
      optX += optW + 12;
    });

    // Selected state — first option highlighted
    const selBtn = frame(card, { x: 56, y: 312, w: 100, h: 36, fill: T.accent, radius: 20, name: "Option / Espresso (Selected)" });
    txt(selBtn, { x: 16, y: 8, text: "Espresso", size: 13, font: T.sansMed, color: T.bg, name: "Selected Text" });

    // Next button
    txt(card, { x: 56, y: 370, text: "Next →", size: 13, font: T.monoFont, color: T.white70, name: "Next Button" });

    // Divider
    rect(card, { x: panelW + 1, y: 0, w: 1, h: 500, fill: T.white10, name: "Divider" });

    // Right — Visual panel
    const rightX = panelW + 56;
    const ringSize = 220;
    const ringCx = rightX + (panelW - ringSize) / 2;

    // Ambient rings
    const ring1 = rect(card, { x: ringCx, y: 140, w: ringSize, h: ringSize, stroke: { ...T.accent, a: 0.08 }, strokeW: 1, name: "Ring / Inner" });
    ring1.fills = noFill();

    const ring2 = rect(card, { x: ringCx - 40, y: 100, w: ringSize + 80, h: ringSize + 80, stroke: { ...T.white, a: 0.03 }, strokeW: 1, name: "Ring / Outer" });
    ring2.fills = noFill();

    // Step labels
    const steps = ["BREW", "FLAVOUR", "STRENGTH"];
    const stepStartX = rightX + 20;
    steps.forEach((s, i) => {
      const stepBadge = frame(card, { x: stepStartX + i * 120, y: 416, w: 100, h: 28, fill: { ...T.accent, a: 0.06 }, stroke: { ...T.accent, a: 0.45 }, strokeW: 1, radius: 4, name: `Step / ${s}` });
      txt(stepBadge, { x: 10, y: 6, text: s, size: 9, font: T.monoFont, color: T.accent, name: "Step Text" });
    });

    return section;
  }

  // ─── SECTION: FOOTER ──────────────────────────────────────────────────────

  function buildFooter(page, yOffset, w=1440) {
    const footer = frame(page, { name: "Footer", x: 0, y: yOffset, w, h: 380, fill: T.bg });

    // Top border
    rect(footer, { x: 0, y: 0, w, h: 1, fill: T.white10, name: "Border / Top" });

    // Brand
    txt(footer, { x: T.sectionPadX, y: 64, text: "TENBIN", size: 20, font: T.sansBold, color: T.white, name: "Logo / TENBIN" });
    txt(footer, { x: T.sectionPadX + 90, y: 68, text: "coffee", size: 14, font: T.monoFont, color: T.white25, name: "Logo / coffee" });
    txt(footer, { x: T.sectionPadX, y: 100, w: 260, text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Precision-roasted specialty coffee sealed in a perfect 6×6×6 cube. Built for people who take coffee seriously.", size: 13, font: T.sansFont, color: T.white40, lineH: 20, name: "Brand Description" });

    // Social links
    const socials = ["Twitter", "Instagram", "GitHub"];
    socials.forEach((s, i) => {
      txt(footer, { x: T.sectionPadX + i * 80, y: 190, text: s, size: 10, font: T.monoFont, color: T.white25, name: `Social / ${s}` });
    });

    // Link columns
    const cols = {
      Shop:    ["All Roasts", "Subscriptions", "Gift Cards", "Bundles"],
      Company: ["Our Story", "Our Process", "Sourcing", "Press"],
      Support: ["FAQ", "Shipping", "Returns", "Contact"],
    };
    let colX = T.sectionPadX + 340;
    Object.entries(cols).forEach(([colName, items]) => {
      txt(footer, { x: colX, y: 64, text: colName.toUpperCase(), size: 9, font: T.monoFont, color: T.white25, name: `Col / ${colName} Header` });
      items.forEach((item, i) => {
        txt(footer, { x: colX, y: 92 + i * 26, text: item, size: 13, font: T.sansFont, color: T.white40, name: `Col / ${item}` });
      });
      colX += 160;
    });

    // Bottom bar
    rect(footer, { x: T.sectionPadX, y: 312, w: w - T.sectionPadX*2, h: 1, fill: T.white10, name: "Bottom / Divider" });
    txt(footer, { x: T.sectionPadX, y: 328, text: "© 2026 TENBIN Labs, Inc.  ·  WebGL Powered  ·  All rights reserved.", size: 11, font: T.monoFont, color: T.white25, name: "Copyright" });

    const legal = ["Privacy Policy", "Terms of Service", "Cookie Settings"];
    legal.forEach((l, i) => {
      txt(footer, { x: w - T.sectionPadX - 460 + i * 150, y: 328, text: l, size: 10, font: T.monoFont, color: T.white25, name: `Legal / ${l}` });
    });

    return footer;
  }

  // ─── COMPONENTS PAGE ──────────────────────────────────────────────────────

  function buildComponents(page) {
    const W = 1440;

    // Section header
    txt(page, { x: 80, y: 80, text: "TENBIN COFFEE — Design Components", size: 28, font: T.sansBold, color: T.white, name: "Page Title" });
    txt(page, { x: 80, y: 120, text: "Core UI components and design tokens", size: 14, font: T.sansFont, color: T.white40, name: "Page Subtitle" });

    // ── Buttons ──
    txt(page, { x: 80, y: 200, text: "BUTTONS", size: 9, font: T.monoFont, color: T.white25, name: "Section / Buttons Label" });

    // Primary
    const btnPrimary = frame(page, { x: 80, y: 224, w: 160, h: 52, fill: T.white, radius: 4, name: "Button / Primary" });
    txt(btnPrimary, { x: 28, y: 14, text: "Shop Roasts", size: 14, font: { family: "Inter", style: "SemiBold" }, color: T.bg, name: "Label" });

    // Secondary
    const btnSecondary = frame(page, { x: 256, y: 224, w: 176, h: 52, stroke: { ...T.accent, a: 0.28 }, strokeW: 1, radius: 4, name: "Button / Secondary" });
    txt(btnSecondary, { x: 24, y: 14, text: "Find My Coffee", size: 14, font: T.sansMed, color: T.white70, name: "Label" });

    // Accent
    const btnAccent = frame(page, { x: 448, y: 224, w: 140, h: 52, fill: T.accent, radius: 4, name: "Button / Accent" });
    txt(btnAccent, { x: 20, y: 14, text: "Add to Cart →", size: 14, font: { family: "Inter", style: "SemiBold" }, color: T.bg, name: "Label" });

    // Ghost
    const btnGhost = frame(page, { x: 604, y: 224, w: 80, h: 52, stroke: T.white10, strokeW: 1, radius: 4, name: "Button / Ghost" });
    txt(btnGhost, { x: 16, y: 14, text: "Details ↗", size: 14, font: T.sansFont, color: T.white40, name: "Label" });

    // ── Badges ──
    txt(page, { x: 80, y: 320, text: "BADGES & TAGS", size: 9, font: T.monoFont, color: T.white25, name: "Section / Badges Label" });

    const badges = [
      { text: "Light Roast",    bg: { ...T.accentLight, a: 0.08 }, border: { ...T.accentLight, a: 0.22 }, color: T.accentLight },
      { text: "Medium Roast",   bg: { ...T.accent, a: 0.08 },      border: { ...T.accent, a: 0.22 },      color: T.accent },
      { text: "Dark Roast",     bg: { r: 0.553, g: 0.431, b: 0.388, a: 0.08 }, border: { r: 0.553, g: 0.431, b: 0.388, a: 0.22 }, color: { r: 0.553, g: 0.431, b: 0.388, a: 1 } },
      { text: "Espresso Roast", bg: { r: 1, g: 0.561, b: 0, a: 0.08 }, border: { r: 1, g: 0.561, b: 0, a: 0.22 }, color: { r: 1, g: 0.561, b: 0, a: 1 } },
    ];

    let badgeX = 80;
    badges.forEach(b => {
      const bW = b.text.length * 7 + 28;
      const badgeFrame = frame(page, { x: badgeX, y: 348, w: bW, h: 28, fill: b.bg, stroke: b.border, strokeW: 1, radius: 20, name: `Badge / ${b.text}` });
      txt(badgeFrame, { x: 10, y: 5, text: b.text, size: 10, font: T.monoFont, color: b.color, name: "Text" });
      badgeX += bW + 12;
    });

    // ── Color Palette ──
    txt(page, { x: 80, y: 420, text: "COLOR PALETTE", size: 9, font: T.monoFont, color: T.white25, name: "Section / Colors Label" });

    const palette = [
      { name: "Background",    hex: "#080706", color: T.bg },
      { name: "Accent Gold",   hex: "#FFA726", color: T.accent },
      { name: "Accent Dark",   hex: "#C77800", color: T.accentDark },
      { name: "Accent Light",  hex: "#FFB74D", color: T.accentLight },
      { name: "White 100%",    hex: "#FFFFFF", color: T.white },
      { name: "White 50%",     hex: "#FFFFFF 50", color: T.white50 },
      { name: "White 25%",     hex: "#FFFFFF 25", color: T.white25 },
    ];

    palette.forEach((p, i) => {
      const px = 80 + i * 88;
      rect(page, { x: px, y: 448, w: 72, h: 72, fill: p.color, radius: 8, stroke: p.name === "Background" ? T.white10 : null, strokeW: 1, name: `Swatch / ${p.name}` });
      txt(page, { x: px, y: 528, text: p.name, size: 10, font: T.sansFont, color: T.white50, name: `${p.name} Name` });
      txt(page, { x: px, y: 544, text: p.hex, size: 9, font: T.monoFont, color: T.white25, name: `${p.name} Hex` });
    });

    // ── Typography ──
    txt(page, { x: 80, y: 616, text: "TYPOGRAPHY", size: 9, font: T.monoFont, color: T.white25, name: "Section / Type Label" });

    const typeScale = [
      { text: "Hero — 84px / Inter Medium",   size: 48, font: T.sansMed },
      { text: "H2 — 52px / Inter Medium",     size: 36, font: T.sansMed },
      { text: "H3 — 36px / Inter Medium",     size: 28, font: T.sansMed },
      { text: "Body — 16px / Inter Regular",  size: 18, font: T.sansFont },
      { text: "Small — 14px / Inter Regular", size: 15, font: T.sansFont },
      { text: "Mono — 11px / Courier New",    size: 12, font: T.monoFont },
    ];

    let tyY = 648;
    typeScale.forEach(t => {
      txt(page, { x: 80, y: tyY, text: t.text, size: t.size, font: t.font, color: T.white, name: `Type / ${t.text}` });
      tyY += t.size + 16;
    });
  }

  // ─── TOKENS PAGE ──────────────────────────────────────────────────────────

  function buildTokens(page) {
    txt(page, { x: 80, y: 80, text: "TENBIN COFFEE — Design Tokens", size: 28, font: T.sansBold, color: T.white, name: "Page Title" });

    const tokens = [
      { category: "COLOR", tokens: [
        { name: "color/bg",          value: "#080706" },
        { name: "color/accent",      value: "#FFA726" },
        { name: "color/accentDark",  value: "#C77800" },
        { name: "color/accentLight", value: "#FFB74D" },
        { name: "color/white",       value: "#FFFFFF" },
      ]},
      { category: "TYPOGRAPHY", tokens: [
        { name: "font/heading/family", value: "Inter" },
        { name: "font/heading/weight", value: "Medium (500)" },
        { name: "font/body/family",    value: "Inter" },
        { name: "font/body/weight",    value: "Regular (400)" },
        { name: "font/mono/family",    value: "Courier New" },
        { name: "font/mono/weight",    value: "Regular (400)" },
      ]},
      { category: "SPACING", tokens: [
        { name: "spacing/section-pad-x", value: "80px" },
        { name: "spacing/section-pad-y", value: "128px" },
        { name: "spacing/card-gap",      value: "24px" },
        { name: "spacing/card-pad",      value: "24px" },
      ]},
      { category: "RADIUS", tokens: [
        { name: "radius/card",   value: "12px" },
        { name: "radius/badge",  value: "20px (full)" },
        { name: "radius/button", value: "4px" },
        { name: "radius/panel",  value: "24px" },
      ]},
    ];

    let tyY = 150;
    tokens.forEach(cat => {
      txt(page, { x: 80, y: tyY, text: cat.category, size: 9, font: T.monoFont, color: T.white25, name: `Category / ${cat.category}` });
      tyY += 24;
      cat.tokens.forEach(t => {
        txt(page, { x: 80,  y: tyY, text: t.name,  size: 13, font: T.monoFont, color: T.white70, name: `Token / Name / ${t.name}` });
        txt(page, { x: 380, y: tyY, text: t.value, size: 13, font: T.monoFont, color: T.accent,  name: `Token / Value / ${t.name}` });
        tyY += 24;
      });
      tyY += 16;
    });
  }

  // ─── MOBILE PAGE ──────────────────────────────────────────────────────────

  function buildMobileHero(page) {
    const w = 390;
    const hero = frame(page, { name: "Mobile / Hero", x: 0, y: 0, w, h: 844, fill: T.bg });

    // Navbar mobile
    const nav = frame(hero, { name: "Mobile Navbar", x: 0, y: 0, w, h: 64 });
    txt(nav, { x: 24, y: 20, text: "TENBIN", size: 16, font: T.sansBold, color: T.white, name: "Logo" });
    txt(nav, { x: 90, y: 23, text: "coffee", size: 12, font: T.monoFont, color: T.white25, name: "Logo Sub" });

    // Hamburger
    rect(nav, { x: w - 40, y: 20, w: 20, h: 2, fill: T.white70, name: "Hamburger 1" });
    rect(nav, { x: w - 40, y: 28, w: 20, h: 2, fill: T.white70, name: "Hamburger 2" });
    rect(nav, { x: w - 40, y: 36, w: 20, h: 2, fill: T.white70, name: "Hamburger 3" });

    // Content
    txt(hero, { x: 24, y: 96, text: "> ROASTING NOW // BATCH 042", size: 9, font: T.monoFont, color: T.accent, name: "Status" });
    txt(hero, { x: 24, y: 118, text: "Precision", size: 52, font: T.sansMed, color: T.white, name: "H1 Line 1" });
    txt(hero, { x: 24, y: 174, text: "meets", size: 52, font: T.sansMed, color: T.accent, name: "H1 Line 2" });
    txt(hero, { x: 24, y: 230, text: "organic.", size: 52, font: T.sansMed, color: T.white, name: "H1 Line 3" });

    // Barista card
    const bCard = frame(hero, { x: 24, y: 308, w: w - 48, h: 88, fill: T.accentAlpha, stroke: { ...T.accent, a: 0.12 }, strokeW: 1, radius: 12, name: "Barista Card" });
    txt(bCard, { x: 16, y: 12, text: "BARISTA ONLINE  ▋", size: 9, font: T.monoFont, color: T.accent });
    txt(bCard, { x: 16, y: 30, text: "Good morning.", size: 14, font: T.sansMed, color: T.white });
    txt(bCard, { x: 16, y: 52, w: w - 80, text: "Your ritual starts here — precision-roasted for first light.", size: 12, font: T.sansFont, color: T.white40, lineH: 18 });

    txt(hero, { x: 24, y: 418, w: w - 48, text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt — sealed in our signature 6×6×6 cube.", size: 14, font: T.sansFont, color: T.white40, lineH: 22 });

    // CTAs
    const shopBtn = frame(hero, { x: 24, y: 524, w: w - 48, h: 52, fill: T.white, radius: 4, name: "CTA / Shop Roasts" });
    txt(shopBtn, { x: (w-48)/2 - 52, y: 14, text: "Shop Roasts", size: 14, font: { family: "Inter", style: "SemiBold" }, color: T.bg });

    const findBtn = frame(hero, { x: 24, y: 588, w: w - 48, h: 52, stroke: { ...T.accent, a: 0.28 }, strokeW: 1, radius: 4, name: "CTA / Find My Coffee" });
    txt(findBtn, { x: (w-48)/2 - 60, y: 14, text: "Find My Coffee", size: 14, font: T.sansMed, color: T.white70 });

    // Stats
    rect(hero, { x: 24, y: 664, w: w - 48, h: 1, fill: T.white10 });
    const mStats = [
      { value: "±0.2°C", label: "PRECISION", color: T.accent },
      { value: "042",    label: "BATCH",      color: T.white70 },
      { value: "4",      label: "ORIGINS",    color: T.white70 },
    ];
    mStats.forEach((s, i) => {
      txt(hero, { x: 24 + i * 114, y: 680, text: s.value, size: 20, font: T.sansMed, color: s.color });
      txt(hero, { x: 24 + i * 114, y: 706, text: s.label, size: 8, font: T.monoFont, color: T.white25 });
    });

    return hero;
  }

  // ─── MAIN BUILD ───────────────────────────────────────────────────────────

  try {
    console.log("Loading fonts...");
    await loadFonts();

    // ── Desktop Page ──
    console.log("Building Desktop page...");
    const desktopPage = await setupPage("🖥️ Desktop — 1440px");
    desktopPage.fills = [{ type: "SOLID", color: { r: 0.18, g: 0.18, b: 0.18 } }];
    figma.currentPage = desktopPage;

    let yPos = 0;
    const navbar = buildNavbar(desktopPage);
    yPos += 72;

    const hero = buildHero(desktopPage, yPos);
    yPos += 900 + 32;

    const services = buildServices(desktopPage, yPos);
    yPos += 680 + 32;

    const gallery = buildGallery(desktopPage, yPos);
    yPos += 780 + 32;

    const finder = buildFinder(desktopPage, yPos);
    yPos += 660 + 32;

    const footer = buildFooter(desktopPage, yPos);

    // ── Mobile Page ──
    console.log("Building Mobile page...");
    const mobilePage = await setupPage("📱 Mobile — 390px");
    mobilePage.fills = [{ type: "SOLID", color: { r: 0.18, g: 0.18, b: 0.18 } }];
    figma.currentPage = mobilePage;
    buildMobileHero(mobilePage);

    // ── Components Page ──
    console.log("Building Components page...");
    const compPage = await setupPage("🧩 Components");
    compPage.fills = [{ type: "SOLID", color: { r: 0.18, g: 0.18, b: 0.18 } }];
    figma.currentPage = compPage;
    buildComponents(compPage);

    // ── Tokens Page ──
    console.log("Building Tokens page...");
    const tokensPage = await setupPage("🎨 Design Tokens");
    tokensPage.fills = [{ type: "SOLID", color: { r: 0.18, g: 0.18, b: 0.18 } }];
    figma.currentPage = tokensPage;
    buildTokens(tokensPage);

    // Switch back to desktop
    figma.currentPage = desktopPage;

    // Zoom to fit desktop
    const allNodes = desktopPage.children;
    if (allNodes.length) figma.viewport.scrollAndZoomIntoView(allNodes);

    console.log("✅ TENBIN Coffee design file built successfully!");
    console.log("Pages created: Desktop · Mobile · Components · Design Tokens");
    figma.notify("✅ TENBIN Coffee design file built! 4 pages created.", { timeout: 6000 });

  } catch (err) {
    console.error("Error:", err);
    figma.notify("❌ Error building design: " + err.message, { error: true });
  }

})();
