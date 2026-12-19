// Переключает иконку плагина на один из вариантов из assets/icons/.
//
//   node assets/build-icons.js            — список вариантов и какой сейчас стоит
//   node assets/build-icons.js segments   — поставить вариант segments
//
// Что делает: вписывает значок в PLUGIN_ICON_SVG в main.js (боковая панель и вкладка
// Obsidian), перезаписывает assets/icon.svg и assets/logo.svg и, если на компьютере
// есть Chrome или Edge, перерисовывает assets/logo-512/256/128.png.
//
// Свой вариант: положите в assets/icons/ SVG в сетке 24×24 с обводкой без заливки
// (как иконки Lucide) и запустите скрипт с его именем.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ICONS_DIR = path.join(__dirname, 'icons');
const MAIN_JS = path.join(ROOT, 'main.js');
const ICON_RE = /(const PLUGIN_ICON_SVG = ')(.*)(';)/;

const variants = fs.readdirSync(ICONS_DIR).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
const name = process.argv[2];

const innerOf = svg => svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).trim();

if (!name) {
    const current = (fs.readFileSync(MAIN_JS, 'utf8').match(ICON_RE) || [])[2] || '';
    console.log('Варианты:');
    for (const v of variants) {
        const inner = innerOf(fs.readFileSync(path.join(ICONS_DIR, v + '.svg'), 'utf8'));
        console.log(`  ${current.includes(inner) ? '*' : ' '} ${v}`);
    }
    console.log('\nnode assets/build-icons.js <имя>');
    process.exit(0);
}
if (!variants.includes(name)) {
    console.error(`Нет варианта "${name}". Есть: ${variants.join(', ')}`);
    process.exit(1);
}

const inner = innerOf(fs.readFileSync(path.join(ICONS_DIR, name + '.svg'), 'utf8'));
if (inner.includes("'")) throw new Error('В SVG не должно быть одинарных кавычек');

// 1. main.js: сетка 24 → viewBox 100, толщину линии берёт тема Obsidian
const main = fs.readFileSync(MAIN_JS, 'utf8');
if (!ICON_RE.test(main)) throw new Error('В main.js не найдена строка PLUGIN_ICON_SVG');
const obsidianSvg = `<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
fs.writeFileSync(MAIN_JS, main.replace(ICON_RE, (_, a, __, c) => a + obsidianSvg + c));

// 2. Однотонная иконка и цветной логотип
fs.writeFileSync(path.join(__dirname, 'icon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>\n`);

const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B6CFF"/><stop offset=".55" stop-color="#6A3DE8"/><stop offset="1" stop-color="#3B1F9E"/></linearGradient>
    <radialGradient id="hl" cx=".3" cy=".2" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="96" height="96" rx="22" fill="url(#bg)"/>
  <rect width="96" height="96" rx="22" fill="url(#hl)"/>
  <g transform="translate(18 18) scale(2.5)" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
</svg>
`;
const logoPath = path.join(__dirname, 'logo.svg');
fs.writeFileSync(logoPath, logo);

// 3. PNG через headless Chrome / Edge
const browsers = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean);
const browser = browsers.find(p => fs.existsSync(p));
if (!browser) {
    console.log(`Готово: ${name}. PNG не обновлены: не найден Chrome/Edge (можно указать CHROME_PATH).`);
    process.exit(0);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'my-tasks-icons-'));
const logoUrl = 'file:///' + logoPath.replace(/\\/g, '/');
for (const size of [512, 256, 128]) {
    const html = path.join(tmp, `${size}.html`);
    fs.writeFileSync(html, `<!DOCTYPE html><style>html,body{margin:0;background:transparent}img{display:block;width:${size}px;height:${size}px}</style><img src="${logoUrl}">`);
    execFileSync(browser, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
        '--default-background-color=00000000', `--window-size=${size},${size}`,
        `--screenshot=${path.join(__dirname, `logo-${size}.png`)}`, 'file:///' + html.replace(/\\/g, '/'),
    ], { stdio: 'ignore' });
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Готово: ${name}. Перезагрузите плагин в Obsidian, чтобы увидеть новую иконку.`);
