/* ================================================================================
   theme-engine.js — THEME ENGINE v4
   ใช้ร่วมกันทั้งหน้า admin (ตัวอย่างสด) / หน้าครู / หน้านักเรียน
   วิธีใช้: <script src="theme-engine.js?v=1"></script> ใส่ไว้ก่อนสคริปต์หลักของหน้า
   (ถ้าแก้ไฟล์นี้ ให้เปลี่ยนเลข ?v=2, ?v=3 เพื่อบังคับล้างแคช)
   ฟังก์ชัน/ตัวแปรทั้งหมดเป็นแบบ global เหมือนเดิม จึงเรียกใช้ได้เหมือนตอนอยู่ในหน้าเดียวกัน
   ================================================================================ */

/* รายชื่อฟอนต์ของธีม (ย้ายมาจาก admin.html เพราะเอนจินใช้ — admin.html ยังเรียกใช้ THEME_FONTS ได้ตามเดิม) */
const THEME_FONTS = {
    prompt: ['Prompt', 'Prompt', 'Prompt:wght@400;600;700'],
    kanit: ['Kanit', 'Kanit', 'Kanit:wght@400;600;700'],
    sarabun: ['Sarabun (ทางการ)', 'Sarabun', 'Sarabun:wght@400;600;700'],
    mitr: ['Mitr (หนาป้อม)', 'Mitr', 'Mitr:wght@400;500;600'],
    mali: ['Mali (ลายมือน่ารัก)', 'Mali', 'Mali:wght@400;600;700'],
    itim: ['Itim (ลายมือเด็ก)', 'Itim', 'Itim'],
    sriracha: ['Sriracha (ลายมือ)', 'Sriracha', 'Sriracha'],
    pattaya: ['Pattaya (หัวมน)', 'Pattaya', 'Pattaya'],
    charmonman: ['Charmonman (อักษรหวาน)', 'Charmonman', 'Charmonman:wght@400;700'],
    srisakdi: ['Srisakdi (ลายเส้น)', 'Srisakdi', 'Srisakdi:wght@400;700'],
    chakra: ['Chakra Petch (ไซไฟ)', 'Chakra Petch', 'Chakra+Petch:wght@400;600;700'],
    k2d: ['K2D', 'K2D', 'K2D:wght@400;600;700'],
    niramit: ['Niramit', 'Niramit', 'Niramit:wght@400;600;700'],
    athiti: ['Athiti', 'Athiti', 'Athiti:wght@400;600;700'],
    krub: ['Krub', 'Krub', 'Krub:wght@400;600;700'],
    pridi: ['Pridi (มีหัว)', 'Pridi', 'Pridi:wght@400;600;700']
};

/* ================================================================================
   THEME ENGINE v4 START
   เพิ่มใหม่: ความโปร่งใสกล่อง • สีตัวอักษรแยกส่วน • วิดีโอ • สติกเกอร์ปรับละเอียด • ไล่สี 3 สี/วงกลม • เงาตัวอักษร
   ================================================================================ */
const THEME_EL_KEYS = ["navBtn", "navUser", "sideHead", "sideItem", "cover", "subject", "ctitle", "cdesc", "clink", "cbtn", "cdanger", "badge", "fab", "mhead", "mfoot", "flabel", "finput", "tab", "drop", "stat", "task", "note", "muted", "trash", "dlgText", "h2", "band"];
function thNum(v, a, b, d) { v = Number(v); return isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d; }
function thImg(u) {
    u = String(u || '').trim();
    const m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1];
    return /^https:\/\/[^\s"'<>()\\]+$/.test(u) ? u.substring(0, 1000) : '';
}
function thFlt(v, a, b, d) { v = Number(v); return (v === null || !isFinite(v)) ? d : Math.round(Math.min(b, Math.max(a, v)) * 100) / 100; }
/* แปลงลิงก์แชร์ Google Drive (…/file/d/ID/view, open?id=, uc?id=) เป็นลิงก์เล่นตรงสำหรับแท็ก <video> */
function thVidDrive(u) {
    u = String(u || '').trim();
    const m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) || u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/) || u.match(/drive\.usercontent\.google\.com\/download\?(?:[^#]*&)?id=([\w-]+)/);
    return m ? 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download&confirm=t' : '';
}
function thVid(u) { u = String(u || '').trim(); const d = thVidDrive(u); if (d) return d; return /^https:\/\/[^\s"'<>()\\]+$/.test(u) ? u.substring(0, 1000) : ''; }
function cleanCfgBase(c) {
    c = c || {};
    const al = (v) => (v === undefined || v === null || v === '') ? 100 : thNum(v, 0, 100, 100);
    const hex = (v, d) => /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : d;
    const hex0 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : '';
    const txt = (v, n) => String(v || '').replace(/[<>"'`\\&]/g, '').trim().substring(0, n);
    const inl = (v, list, d) => list.indexOf(v) !== -1 ? v : d;
    const emo = (v, n) => Array.from(txt(v, 48)).slice(0, n).join('');
    const bool = (v, d) => (v === undefined || v === null || v === '') ? d : ((v === 0 || v === false || v === '0') ? 0 : 1);
    const rad = (v, max) => (v === '' || v == null || !isFinite(Number(v)) || Number(v) < 0) ? -1 : thNum(v, 0, max, -1);
    const o = {
        mode: c.mode === 'light' ? 'light' : 'dark',
        bg: hex(c.bg, '#0d1b2a'), surface: hex(c.surface, '#112233'), nav1: hex(c.nav1, '#0f2b48'), nav2: hex(c.nav2, '#1a365d'),
        card1: hex(c.card1, '#1b2e4b'), accent: hex(c.accent, '#ff9f43'), text: hex(c.text, '#e0e6ed'), strong: hex(c.strong, '#ffffff'),
        tagline: txt(c.tagline, 80),
        badge: inl(c.badge, ['NEW', 'HOT', 'SALE'], ''),
        /* ความโปร่งใสของกล่อง (100 = ทึบเหมือนเดิม) / เบลอด้านหลัง / สีกล่องเสริม */
        navAlpha: al(c.navAlpha), sideAlpha: al(c.sideAlpha), mainAlpha: al(c.mainAlpha), cardAlpha: al(c.cardAlpha), modalAlpha: al(c.modalAlpha), inputAlpha: al(c.inputAlpha),
        navBlur: thNum(c.navBlur, 0, 30, 0), sideBlur: thNum(c.sideBlur, 0, 30, 0), mainBlur: thNum(c.mainBlur, 0, 30, 0),
        card2: hex0(c.card2), sideBg: hex0(c.sideBg), modalBg: hex0(c.modalBg), inputBg: hex0(c.inputBg), lineColor: hex0(c.lineColor), cardShadowColor: hex0(c.cardShadowColor),
        /* สีตัวอักษรแยกส่วน (ว่าง = อัตโนมัติเหมือนเดิม) */
        pageTitle: hex0(c.pageTitle), navText: hex0(c.navText), sideText: hex0(c.sideText), cardText: hex0(c.cardText), cardTitle: hex0(c.cardTitle),
        muted: hex0(c.muted), btnText: hex0(c.btnText), inputText: hex0(c.inputText), placeholder: hex0(c.placeholder), modalText: hex0(c.modalText), modalTitle: hex0(c.modalTitle),
        /* สีละเอียดเพิ่มเติม: ชื่อหน้า • กล่องข้อมูลผู้ใช้ • ปุ่มเมนู/กลับหน้าหลัก • หัวข้อแถบข้าง • ชื่อวิชา • ลิงก์ • ป้ายช่องกรอก (ว่าง = อัตโนมัติ) */
        navTitle: hex0(c.navTitle), userLabel: hex0(c.userLabel), userValue: hex0(c.userValue), userSep: hex0(c.userSep), userBg: hex0(c.userBg), userLine: hex0(c.userLine),
        homeText: hex0(c.homeText), homeBg: hex0(c.homeBg), menuText: hex0(c.menuText), menuBg: hex0(c.menuBg),
        sideTitle: hex0(c.sideTitle), subject: hex0(c.subject), linkText: hex0(c.linkText), label: hex0(c.label),
        textShadow: inl(c.textShadow, ['soft', 'strong', 'glow', 'outline'], ''),
        /* ตัวอักษร / เคอร์เซอร์ */
        font: inl(c.font, Object.keys(THEME_FONTS), ''), titleFont: inl(c.titleFont, Object.keys(THEME_FONTS), ''),
        titleFx: inl(c.titleFx, ['gradient', 'shadow', 'glow', 'outline', 'rainbow'], ''),
        cursorImg: thImg(c.cursorImg), cursorSize: thNum(c.cursorSize, 16, 128, 32), cursorHot: inl(c.cursorHot, ['tl', 'c'], 'tl'),
        el: (function () {
            const r = {}, src = (c.el && typeof c.el === 'object') ? c.el : {}, NR = { bgA: [0, 100], bw: [0, 12], rad: [0, 80], fs: [8, 72], ls: [-3, 14], op: [0, 100] };
            THEME_EL_KEYS.forEach(function (k) {
                const e = src[k]; if (!e || typeof e !== 'object') return; const x = {};
                ['color', 'bg', 'bc'].forEach(function (p) { const h = hex0(e[p]); if (h) x[p] = h; });
                Object.keys(NR).forEach(function (p) { if (e[p] !== undefined && e[p] !== null && e[p] !== '' && isFinite(Number(e[p]))) x[p] = thNum(e[p], NR[p][0], NR[p][1], NR[p][0]); });
                const fw = inl(String(e.fw || ''), ['400', '500', '600', '700', '800', '900'], ''); if (fw) x.fw = fw;
                const sh = inl(e.sh, ['none', 'soft', 'strong', 'glow'], ''); if (sh) x.sh = sh;
                if (Object.keys(x).length) r[k] = x;
            });
            return r;
        })(),
        cursor: emo(c.cursor, 4), scrollTheme: bool(c.scrollTheme, 0),
        /* พื้นหลัง */
        bgGrad: hex0(c.bgGrad), bgAngle: thNum(c.bgAngle, 0, 360, 160), bgGrad2: hex0(c.bgGrad2), bgGradType: inl(c.bgGradType, ['radial'], ''),
        pattern: emo(c.pattern, 4), patSize: thNum(c.patSize, 30, 200, 90), patOpacity: thNum(c.patOpacity, 5, 90, 22),
        bgImage: thImg(c.bgImage), bgSize: inl(c.bgSize, ['cover', 'contain', 'tile'], 'cover'),
        bgFixed: bool(c.bgFixed, 1), bgOverlay: thNum(c.bgOverlay, 0, 95, 50),
        ambient: inl(c.ambient, ['aurora', 'stars', 'bokeh', 'fireflies'], ''), ambientLevel: thNum(c.ambientLevel, 10, 100, 50),
        frame: inl(c.frame, ['solid', 'dashed', 'dotted', 'double', 'neon'], ''), frameWidth: thNum(c.frameWidth, 2, 16, 6), frameColor: hex0(c.frameColor), frameEmoji: emo(c.frameEmoji, 4),
        /* รูปบนส่วนต่างๆ */
        navImage: thImg(c.navImage), navOverlay: thNum(c.navOverlay, 0, 95, 35),
        cardImage: thImg(c.cardImage), cardOverlay: thNum(c.cardOverlay, 0, 95, 60),
        sideImage: thImg(c.sideImage), sideOverlay: thNum(c.sideOverlay, 0, 95, 50),
        mainImage: thImg(c.mainImage), mainOverlay: thNum(c.mainOverlay, 0, 95, 60),
        /* การ์ด */
        radius: rad(c.radius, 32),
        cardBorder: inl(c.cardBorder, ['solid', 'dashed', 'dotted', 'none'], ''), cardBorderW: thNum(c.cardBorderW, 0, 8, 0), cardBorderColor: hex0(c.cardBorderColor),
        cardStyle: inl(c.cardStyle, ['glass', 'flat', 'neon', 'paper', 'sticker'], ''), glassBlur: thNum(c.glassBlur, 0, 30, 0),
        cardShadow: thNum(c.cardShadow, 0, 100, 0), cardHover: inl(c.cardHover, ['lift', 'tilt', 'glow', 'bounce', 'zoom'], ''),
        glow: c.glow ? 1 : 0,
        /* ปุ่ม / ช่องกรอก */
        btnStyle: inl(c.btnStyle, ['gradient', 'outline', 'soft', 'glass'], ''), btnColor: hex0(c.btnColor), btnColor2: hex0(c.btnColor2), btnRadius: rad(c.btnRadius, 40),
        btnShadow: inl(c.btnShadow, ['soft', 'glow', 'pop3d'], ''), btnHover: inl(c.btnHover, ['lift', 'pulse', 'wiggle', 'shine'], ''),
        inputStyle: inl(c.inputStyle, ['underline', 'pill', 'soft', 'glow'], ''),
        /* หน้าต่างสร้างกล่องงาน / ส่งงาน */
        modalAnim: inl(c.modalAnim, ['pop', 'slide', 'drop', 'zoom', 'flip'], ''), modalRadius: rad(c.modalRadius, 40),
        modalBorder: inl(c.modalBorder, ['solid', 'dashed', 'dotted', 'double', 'neon'], ''), modalGlow: bool(c.modalGlow, 0), modalGlass: bool(c.modalGlass, 0),
        modalHead: inl(c.modalHead, ['gradient', 'underline', 'pill'], ''), modalDeco: emo(c.modalDeco, 4), modalDecoPos: inl(c.modalDecoPos, ['tr', 'tl', 'top', 'diag'], 'tr'),
        backdropColor: hex0(c.backdropColor), backdropOpacity: thNum(c.backdropOpacity, 20, 90, 60), backdropBlur: thNum(c.backdropBlur, 0, 16, 0),
        dropStyle: inl(c.dropStyle, ['solid', 'dashed', 'dotted', 'glow'], ''), dropAnim: inl(c.dropAnim, ['pulse', 'wiggle'], ''),
        /* ฉลองความสำเร็จ */
        celebrate: inl(c.celebrate, ['confetti', 'burst', 'rain', 'fireworks'], ''), celebEmoji: emo(c.celebEmoji, 12), celebCount: thNum(c.celebCount, 10, 120, 44),
        celebText: txt(c.celebText, 60), celebText2: txt(c.celebText2, 60),
        /* ของตกลงมา / เมาส์ */
        fall: emo(c.fall, 10), fallCount: thNum(c.fallCount, 3, 40, 14), fallSpeed: thNum(c.fallSpeed, 3, 30, 12), fallSize: thNum(c.fallSize, 10, 60, 22),
        fallDir: inl(c.fallDir, ['up', 'diag'], 'down'), fallSpin: bool(c.fallSpin, 1), fallSway: bool(c.fallSway, 0),
        /* ของตกลงมา — ตัวเลือกเสริม (ค่าเริ่มต้น = พฤติกรรมเดิมทุกอย่าง) */
        fallLayer: inl(c.fallLayer, ['back', 'mix'], 'front'), fallBackPct: thNum(c.fallBackPct, 0, 100, 50),
        fallX1: thNum(c.fallX1, 0, 100, 0), fallX2: thNum(c.fallX2, 0, 100, 100),
        fallOpacity: thNum(c.fallOpacity, 10, 100, 85), fallBackOpacity: thNum(c.fallBackOpacity, 10, 100, 70),
        fallBlur: thFlt(c.fallBlur, 0, 8, 0), fallBackBlur: thFlt(c.fallBackBlur, 0, 8, 0), fallBackSmall: bool(c.fallBackSmall, 0),
        fallWind: thNum(c.fallWind, -60, 60, 0), fallGlow: hex0(c.fallGlow), fallSizeVar: thNum(c.fallSizeVar, 0, 100, 50),
        clickFx: inl(c.clickFx, ['sparkle', 'hearts', 'ripple', 'confetti'], ''), trail: emo(c.trail, 8),
        stickers: [], videos: []
    };
    const arr = Array.isArray(c.stickers) ? c.stickers.slice(0, 12) : [];
    if (!arr.length && c.mascotUrl) arr.push({ url: c.mascotUrl, pos: 'bl', size: 130, anim: 'sway', text: c.mascotText }); // ธีมรุ่นเก่า
    arr.forEach(s => {
        s = s || {};
        const url = thImg(s.url), em = emo(s.emoji, 4);
        if (!url && !em) return;
        o.stickers.push({
            url: url, emoji: url ? '' : em,
            pos: inl(s.pos, ['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br', 'free'], 'br'), x: thFlt(s.x, 0, 100, 50), y: thFlt(s.y, 0, 100, 50),
            size: thNum(s.size, 20, 600, 120), opacity: thNum(s.opacity, 10, 100, 100), off: thNum(s.off, 0, 400, 12),
            rotate: thNum(s.rotate, -180, 180, 0), flip: bool(s.flip, 0), shadow: bool(s.shadow, 0),
            anim: inl(s.anim, ['none', 'float', 'spin', 'pulse', 'sway', 'bounce', 'wiggle', 'heart', 'swing', 'tada', 'shake', 'rubber', 'flash', 'drift'], 'none'), layer: s.layer === 'back' ? 'back' : 'front',
            hideMobile: bool(s.hideMobile, 1), text: txt(s.text, 60),
            speed: thFlt(s.speed, 0.5, 3, 1), delay: thFlt(s.delay, 0, 10, 0), hue: thNum(s.hue, 0, 360, 0), gray: thNum(s.gray, 0, 100, 0), bright: thNum(s.bright, 50, 150, 100),
            blur: thFlt(s.blur, 0, 10, 0), round: thNum(s.round, 0, 50, 0), glowC: hex0(s.glowC), glowSize: thNum(s.glowSize, 4, 40, 14), bubbleBg: hex0(s.bubbleBg), bubbleText: hex0(s.bubbleText)
        });
    });
    (Array.isArray(c.videos) ? c.videos.slice(0, 4) : []).forEach(v => {
        v = v || {};
        if (v.mode === 'bg') return;   // ไม่รองรับวิดีโอพื้นหลังเต็มจออีกต่อไป (ตัดทิ้งตอนโหลด/บันทึก)
        const url = thVid(v.url); if (!url) return;
        o.videos.push({
            url: url, mode: 'box', pos: inl(v.pos, ['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'], 'br'),
            size: thNum(v.size, 80, 900, 280), off: thNum(v.off, 0, 400, 16), opacity: thNum(v.opacity, 5, 100, 100), radius: thNum(v.radius, 0, 80, 16),
            ratio: inl(v.ratio, ['16:9', '9:16', '1:1', '4:3'], '16:9'), fit: inl(v.fit, ['cover', 'contain'], 'cover'), shape: inl(v.shape, ['circle'], ''),
            speed: thFlt(v.speed, 0.25, 2, 1), dim: thNum(v.dim, 0, 90, 35), layer: v.layer === 'back' ? 'back' : 'front',
            loop: bool(v.loop, 1), shadow: bool(v.shadow, 1), border: bool(v.border, 0), hideMobile: bool(v.hideMobile, 1)
        });
    });
    return o;
}
/* ===== ตกแต่งรายหน้า (PAGE DECOR) — ธีมหนึ่งชุดมีของตกแต่งแยกแต่ละหน้า ขายทั้งชุดเหมือนธีม LINE ===== */
const PAGE_DECOR = [
    ['teacher', '👩‍🏫 หน้าครู'], ['student', '🎓 หน้านักเรียน'], ['box', '📦 ตอนสร้างกล่องงาน'], ['submit', '📤 ตอนส่งงาน'],
    ['assign', '🗂️ ประวัติสั่งงาน (ครู)'], ['assigndlg', '❓ กล่องยืนยัน (ประวัติสั่งงาน)'],
    ['subhist', '🕘 ประวัติส่งงาน (นักเรียน)'], ['subtrash', '🗑️ ถังขยะ (ประวัติส่งงาน)'], ['subdlg', '❓ กล่องยืนยัน (ประวัติส่งงาน)']
];
const PAGE_KEYS = PAGE_DECOR.map(a => a[0]);
const PAGE_MAX_STK = 8, PAGE_MAX_VID = 2;
const PAGE_FALL_KEYS = ['fall', 'fallCount', 'fallSpeed', 'fallSize', 'fallDir', 'fallSpin', 'fallSway', 'fallLayer', 'fallBackPct', 'fallX1', 'fallX2', 'fallOpacity', 'fallBackOpacity', 'fallBlur', 'fallBackBlur', 'fallBackSmall', 'fallWind', 'fallGlow', 'fallSizeVar'];
const PAGE_FRAME_KEYS = ['frame', 'frameWidth', 'frameColor', 'frameEmoji'];
function pageDecorDefaults() {
    const b = cleanCfgBase({}), o = { inherit: 1, stickers: [], videos: [] };
    ['ambient', 'ambientLevel'].concat(PAGE_FALL_KEYS, PAGE_FRAME_KEYS).forEach(k => { o[k] = b[k]; });
    return o;
}
/* กรองค่าธีมทั้งก้อน + ของตกลงแต่งรายหน้า (cfg.pages[หน้า]) — หน้าเก่าที่ไม่รู้จัก pages จะข้ามไปเฉยๆ */
function cleanCfg(c) {
    const o = cleanCfgBase(c), src = (c && c.pages && typeof c.pages === 'object') ? c.pages : null;
    if (!src) return o;
    const pg = {};
    PAGE_KEYS.forEach(k => {
        const p = src[k]; if (!p || typeof p !== 'object') return;
        const b = cleanCfgBase(p), keep = (p.inherit === 0 || p.inherit === false || p.inherit === '0') ? 0 : 1;
        const r = { inherit: keep, stickers: b.stickers.slice(0, PAGE_MAX_STK), videos: b.videos.slice(0, PAGE_MAX_VID) };
        if (b.ambient) { r.ambient = b.ambient; r.ambientLevel = b.ambientLevel; }
        if (b.fall) PAGE_FALL_KEYS.forEach(f => { r[f] = b[f]; });
        if (b.frame) PAGE_FRAME_KEYS.forEach(f => { r[f] = b[f]; });
        if (r.stickers.length || r.videos.length || r.ambient || r.fall || r.frame || !keep) pg[k] = r;
    });
    if (Object.keys(pg).length) o.pages = pg;
    return o;
}
/* รวมของตกแต่งส่วนกลาง + ของเฉพาะหน้า → ค่าที่ใช้ส่งให้ renderDecor(cfg, host) ของหน้านั้น
   key = teacher|student|box|submit|assign|assigndlg|subhist|subtrash|subdlg */
function themePageCfg(c, key) {
    const p = c && c.pages && c.pages[key]; if (!p) return c;
    const o = Object.assign({}, c);
    if (p.inherit === 0) { o.stickers = []; o.videos = []; o.ambient = ''; o.fall = ''; o.frame = ''; }
    o.stickers = (o.stickers || []).concat(p.stickers || []);
    o.videos = (o.videos || []).concat(p.videos || []);
    if (p.ambient) { o.ambient = p.ambient; o.ambientLevel = p.ambientLevel; }
    if (p.fall) PAGE_FALL_KEYS.forEach(f => { o[f] = p[f]; });
    if (p.frame) PAGE_FRAME_KEYS.forEach(f => { o[f] = p[f]; });
    return o;
}
function _hx(h) { h = String(h).replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function _mix(a, b, t) { const x = _hx(a), y = _hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
function _lum(h) { const c = _hx(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
function _rgba(h, a) { return 'rgba(' + _hx(h).join(',') + ',' + a + ')'; }
function _hsl(h) {
    const v = _hx(h).map(x => x / 255), mx = Math.max(v[0], v[1], v[2]), mn = Math.min(v[0], v[1], v[2]), d = mx - mn;
    let H = 0, S = 0; const L = (mx + mn) / 2;
    if (d) { S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = mx === v[0] ? (v[1] - v[2]) / d + (v[1] < v[2] ? 6 : 0) : mx === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4; H *= 60; }
    return [H, S * 100, L * 100];
}
function _fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}
/* คำนวณความสว่าง/อัตราส่วนความชัด + สีอัตโนมัติของข้อมูลผู้ใช้บนแถบบน */
function _rl(h) { const c = _hx(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function _cr(a, b) { const x = _rl(a), y = _rl(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function thNavMid(c) { return _mix(c.nav1, c.nav2, 0.5); }
function thOnNav(c) { return c.navText || (_lum(thNavMid(c)) > 0.62 ? '#0f172a' : '#ffffff'); }
function thUserVal(c) {
    if (c.userValue) return c.userValue;
    const mid = thNavMid(c);
    if (_cr(c.accent, mid) >= 3) return c.accent;
    /* สีเน้นกลืนกับแถบบน → ไล่ให้เข้ม/สว่างขึ้นจนอ่านออก (ยังคงโทนสีธีม และไม่เหมือนสีป้าย) */
    const toward = _lum(mid) > 0.62 ? '#000000' : '#ffffff';
    for (let t = 0.15; t <= 1.0001; t += 0.1) { const x = _mix(c.accent, toward, t); if (_cr(x, mid) >= 4.5) return x; }
    return thOnNav(c);
}
function themeVars(c) {
    const L = c.mode === 'light';
    return {
        '--bg': c.bg, '--surface': c.surface, '--nav1': c.nav1, '--nav2': c.nav2, '--card1': c.card1,
        '--card2': c.card2 || _mix(c.card1, c.bg, 0.45), '--card3': _mix(c.card1, c.accent, 0.14),
        '--sidebar': c.sideBg || c.nav2, '--modal': c.modalBg || c.surface, '--accent': c.accent, '--accent2': _mix(c.accent, '#000000', 0.18), '--accent-rgb': _hx(c.accent).join(','),
        '--on-accent': _lum(c.accent) > 0.55 ? '#0f172a' : '#ffffff',
        '--on-nav': c.navText || (_lum(_mix(c.nav1, c.nav2, 0.5)) > 0.62 ? '#0f172a' : '#ffffff'),
        '--on-side': c.sideText || c.navText || (_lum(_mix(c.nav1, c.nav2, 0.5)) > 0.62 ? '#0f172a' : '#ffffff'),
        '--text': c.text, '--strong': c.strong, '--muted': c.muted || _mix(c.text, c.bg, 0.4),
        '--panel': L ? 'rgba(15,23,42,0.04)' : 'rgba(0,0,0,0.25)', '--panel2': L ? 'rgba(15,23,42,0.05)' : 'rgba(0,0,0,0.3)',
        '--line': c.lineColor || (L ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.12)'),
        '--input-bg': c.inputBg || (L ? _mix(c.surface, c.text, 0.06) : 'rgba(0,0,0,0.25)')
    };
}
/* โหลดฟอนต์จาก Google Fonts ตามที่ธีมเลือก (เรียกทุกครั้งที่ใช้ธีม) */
function applyThemeFont(c) {
    let link = document.getElementById('thxFontLink');
    const keys = []; [c && c.font, c && c.titleFont].forEach(k => { if (k && THEME_FONTS[k] && keys.indexOf(k) === -1) keys.push(k); });
    if (!keys.length) { if (link) link.remove(); return; }
    const href = 'https://fonts.googleapis.com/css2?' + keys.map(k => 'family=' + THEME_FONTS[k][2]).join('&') + '&display=swap';
    if (!link) { link = document.createElement('link'); link.id = 'thxFontLink'; link.rel = 'stylesheet'; document.head.appendChild(link); }
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
}
/* สร้าง CSS ของธีมหนึ่งธีม  scope = ตัวเลือกหลัก, S = ตัวเลือกของแต่ละหน้า
   S รองรับ: page nav card side main btn modal mtitle backdrop input drop tile title  (ไม่ใส่ตัวไหน = ข้ามส่วนนั้น) */
function themeCss(scope, c, S) {
    S = S || {};
    const v = themeVars(c), acc = c.accent, A = (a) => _rgba(acc, a), L = c.mode === 'light';
    const sel = (list) => list.split(',').map(x => scope + ' ' + x.trim()).join(',');
    const selp = (list, ps) => list.split(',').map(x => scope + ' ' + x.trim() + ps).join(',');
    const sub = (list, tags) => list.split(',').map(x => tags.split(',').map(t => scope + ' ' + x.trim() + ' ' + t.trim()).join(',')).join(',');
    const blurCss = (n) => 'backdrop-filter:blur(' + n + 'px);-webkit-backdrop-filter:blur(' + n + 'px);';
    const q = (u) => 'url("' + u + '")';
    const hue = _hsl(acc)[0], acc2 = _fromHsl(hue + 50, _hsl(acc)[1], _hsl(acc)[2]);
    let css = scope + '{' + Object.keys(v).map(k => k + ':' + v[k] + ';').join('') + '}\n';

    /* ---- พื้นหลัง ---- */
    const im = [], sz = [], rp = [], ps = [];
    if (c.pattern) {
        const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + c.patSize + "' height='" + c.patSize + "'><text x='" + Math.round(c.patSize * 0.24) + "' y='" + Math.round(c.patSize * 0.62) + "' font-size='" + Math.round(c.patSize * 0.36) + "' fill-opacity='" + (c.patOpacity / 100) + "'>" + c.pattern + "</text></svg>";
        im.push('url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'); sz.push(c.patSize + 'px ' + c.patSize + 'px'); rp.push('repeat'); ps.push('0 0');
    }
    if (c.bgImage) {
        const a = c.bgOverlay / 100;
        im.push('linear-gradient(' + _rgba(c.bg, a) + ',' + _rgba(c.bg, a) + ')'); sz.push('100% 100%'); rp.push('no-repeat'); ps.push('0 0');
        im.push(q(c.bgImage)); sz.push(c.bgSize === 'tile' ? 'auto' : c.bgSize); rp.push(c.bgSize === 'tile' ? 'repeat' : 'no-repeat'); ps.push('center');
    }
    if (c.bgGrad) {
        im.push(c.bgGradType === 'radial' ? 'radial-gradient(ellipse at 50% 35%,' + (c.bgGrad2 ? c.bgGrad2 + ',' : '') + c.bgGrad + ',' + c.bg + ')' : 'linear-gradient(' + c.bgAngle + 'deg,' + c.bg + ',' + c.bgGrad + (c.bgGrad2 ? ',' + c.bgGrad2 : '') + ')');
        sz.push('100% 100%'); rp.push('no-repeat'); ps.push('0 0');
    }
    if (im.length) css += (S.page ? sel(S.page) : scope) + '{background-image:' + im.join(',') + ';background-size:' + sz.join(',') + ';background-repeat:' + rp.join(',') + ';background-position:' + ps.join(',') + ';background-attachment:' + (c.bgFixed ? 'fixed' : 'scroll') + ';}\n';

    const layer = (a, g1, g2, img) => 'background-image:linear-gradient(' + g1 + ',' + _rgba(g2[0], a) + ',' + _rgba(g2[1], a) + '),' + q(img) + ';background-size:100% 100%,cover;background-position:0 0,center;background-repeat:no-repeat;';
    if (S.nav && c.navImage) css += sel(S.nav) + '{' + layer(c.navOverlay / 100, '135deg', [c.nav1, c.nav2], c.navImage) + '}\n';
    if (S.side && c.sideImage) css += sel(S.side) + '{' + layer(c.sideOverlay / 100, '180deg', [c.nav2, c.nav1], c.sideImage) + '}\n';
    if (S.main && c.mainImage) css += sel(S.main) + '{' + layer(c.mainOverlay / 100, '165deg', [c.surface, c.surface], c.mainImage) + '}\n';

    /* ---- ตัวอักษร / เคอร์เซอร์ / scrollbar ---- */
    const ff = (k) => THEME_FONTS[k] ? "'" + THEME_FONTS[k][1] + "','Prompt','Kanit',sans-serif" : '';
    if (c.font) css += scope + '{font-family:' + ff(c.font) + ';}\n' + sel('button,input,select,textarea') + '{font-family:inherit;}\n';
    if (c.titleFont && S.title) css += sel(S.title) + '{font-family:' + ff(c.titleFont) + ' !important;}\n';
    if (c.pageTitle && S.title) css += sel(S.title) + '{color:' + c.pageTitle + ' !important;}\n';
    if (c.titleFx && S.title) {
        const t = sel(S.title);
        if (c.titleFx === 'gradient') css += t + '{background:linear-gradient(90deg,' + acc + ',' + acc2 + ');-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent !important;}\n';
        else if (c.titleFx === 'rainbow') css += t + '{background:linear-gradient(90deg,#ff5f6d,#ffc371,#47e891,#3fa7ff,#c471ed,#ff5f6d);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent !important;animation:thxRainbow 6s linear infinite;}\n';
        else if (c.titleFx === 'shadow') css += t + '{text-shadow:3px 3px 0 ' + acc + ';}\n';
        else if (c.titleFx === 'glow') css += t + '{text-shadow:0 0 8px ' + acc + ',0 0 22px ' + acc + ';}\n';
        else if (c.titleFx === 'outline') css += t + '{text-shadow:-1.5px -1.5px 0 ' + acc + ',1.5px -1.5px 0 ' + acc + ',-1.5px 1.5px 0 ' + acc + ',1.5px 1.5px 0 ' + acc + ';}\n';
    }
    if (c.scrollTheme) css += scope + ' *{scrollbar-color:' + acc + ' ' + _rgba(c.bg, 0.4) + ';scrollbar-width:thin;}\n' + scope + ' ::-webkit-scrollbar{width:10px;height:10px;}\n' + scope + ' ::-webkit-scrollbar-thumb{background:' + acc + ';border-radius:99px;border:2px solid transparent;background-clip:padding-box;}\n' + scope + ' ::-webkit-scrollbar-track{background:' + _rgba(c.bg, 0.35) + ';}\n';
    css += scope + ' ::selection{background:' + acc + ';color:' + v['--on-accent'] + ';}\n';
    _thxCursor(scope, c);
    if (c.cursor && !c.cursorImg) {
        const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><text x='2' y='26' font-size='24'>" + c.cursor + "</text></svg>";
        css += scope + ',' + sel('*') + '{cursor:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 4 4,auto !important;}\n';
    }

    /* ---- การ์ด ---- */
    if (S.card) {
        const cr = [], noImg = !c.cardImage, k = sel(S.card);
        if (c.cardImage) cr.push(layer(c.cardOverlay / 100, '165deg', [c.card1, v['--card2']], c.cardImage));
        if (c.radius >= 0) cr.push('border-radius:' + c.radius + 'px;');
        if (c.cardBorder) cr.push('border-style:' + c.cardBorder + ';' + (c.cardBorder !== 'none' ? 'border-width:2px;' : ''));
        const st = c.cardStyle;
        if (st === 'glass') { const b = c.glassBlur || 14; if (noImg) cr.push('background:' + (L ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.08)') + ' !important;'); cr.push('backdrop-filter:blur(' + b + 'px);-webkit-backdrop-filter:blur(' + b + 'px);border:1px solid ' + (L ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.22)') + ' !important;'); }
        else if (st === 'flat') { if (noImg) cr.push('background:' + c.card1 + ' !important;'); cr.push('box-shadow:none !important;border-color:transparent !important;'); }
        else if (st === 'neon') { if (noImg) cr.push('background:' + _mix(c.card1, '#000000', 0.35) + ' !important;'); cr.push('border:2px solid ' + acc + ' !important;box-shadow:0 0 14px ' + A(0.7) + ',inset 0 0 14px ' + A(0.22) + ' !important;'); }
        else if (st === 'paper') { if (noImg) cr.push('background-color:' + c.card1 + ' !important;background-image:repeating-linear-gradient(0deg,transparent 0,transparent 23px,' + A(0.16) + ' 23px,' + A(0.16) + ' 24px) !important;'); cr.push('border-left:5px solid ' + acc + ' !important;'); }
        else if (st === 'sticker') { cr.push('border:3px solid ' + c.strong + ' !important;box-shadow:5px 5px 0 ' + acc + ' !important;'); }
        if (noImg) { /* พื้นการ์ดจาง / สีปลายไล่เอง */
            const ca = c.cardAlpha / 100;
            if (st === 'flat' && ca < 1) cr.push('background:' + _rgba(c.card1, ca) + ' !important;');
            else if (st === 'neon' && ca < 1) cr.push('background:' + _rgba(_mix(c.card1, '#000000', 0.35), ca) + ' !important;');
            else if (st === 'paper' && ca < 1) cr.push('background-color:' + _rgba(c.card1, ca) + ' !important;');
            else if ((st === '' || st === 'sticker') && (ca < 1 || c.card2)) cr.push('background:linear-gradient(165deg,' + _rgba(c.card1, ca) + ',' + _rgba(c.card2 || v['--card2'], ca) + ') !important;');
        }
        if (c.cardBorderColor) cr.push('border-color:' + c.cardBorderColor + ' !important;');
        if (c.cardBorderW > 0) cr.push('border-width:' + c.cardBorderW + 'px !important;border-style:' + (c.cardBorder && c.cardBorder !== 'none' ? c.cardBorder : 'solid') + ' !important;');
        if (c.cardShadow > 0 && ['flat', 'neon', 'sticker'].indexOf(st) === -1) cr.push('box-shadow:0 ' + Math.round(c.cardShadow / 5) + 'px ' + Math.round(c.cardShadow / 1.4) + 'px ' + _rgba(c.cardShadowColor || '#000000', (c.cardShadow / 220).toFixed(2)) + ';');
        if (c.glow) cr.push('box-shadow:0 0 18px rgba(' + v['--accent-rgb'] + ',0.35);');
        if (c.cardHover) cr.push('transition:transform .22s,box-shadow .22s;');
        if (cr.length) css += k + '{' + cr.join('') + '}\n';
        if (c.cardHover === 'lift') css += selp(S.card, ':hover') + '{transform:translateY(-6px);}\n';
        else if (c.cardHover === 'tilt') css += selp(S.card, ':hover') + '{transform:rotate(-1.6deg) scale(1.025);}\n';
        else if (c.cardHover === 'glow') css += selp(S.card, ':hover') + '{box-shadow:0 0 24px ' + A(0.7) + ' !important;}\n';
        else if (c.cardHover === 'bounce') css += selp(S.card, ':hover') + '{animation:thxBounce .55s ease;}\n';
        else if (c.cardHover === 'zoom') css += selp(S.card, ':hover') + '{transform:scale(1.04);}\n';
        if (c.cardText) css += k + '{color:' + c.cardText + ' !important;}\n';
        if (c.cardTitle) css += sub(S.card, 'b,strong,h1,h2,h3,h4,h5') + '{color:' + c.cardTitle + ' !important;}\n';
    }
    if (S.main && c.radius >= 0) css += sel(S.main) + '{border-radius:' + Math.min(c.radius + 4, 36) + 'px;}\n';
    if (S.tile) {
        const tr = [];
        if (c.radius >= 0) tr.push('border-radius:' + c.radius + 'px;');
        if (c.cardHover) tr.push('transition:transform .2s;');
        if (tr.length) css += sel(S.tile) + '{' + tr.join('') + '}\n';
        if (c.cardHover) css += selp(S.tile, ':hover') + '{transform:translateY(-4px);}\n';
    }

    /* ---- ความโปร่งใส / เบลอ / สีเสริม / สีตัวอักษรของแถบและกล่องหลัก ---- */
    if (S.nav) {
        const r = [];
        if (c.navAlpha < 100 && !c.navImage) r.push('background:linear-gradient(135deg,' + _rgba(c.nav1, c.navAlpha / 100) + ',' + _rgba(c.nav2, c.navAlpha / 100) + ') !important;');
        if (c.navBlur > 0) r.push(blurCss(c.navBlur));
        if (c.navText) r.push('color:' + c.navText + ' !important;');
        if (r.length) css += sel(S.nav) + '{' + r.join('') + '}\n';
    }
    if (S.side) {
        const r = [], sb = c.sideBg || c.nav2;
        if (!c.sideImage && (c.sideAlpha < 100 || c.sideBg)) r.push('background:' + (c.sideAlpha < 100 ? _rgba(sb, c.sideAlpha / 100) : sb) + ' !important;');
        if (c.sideBlur > 0) r.push(blurCss(c.sideBlur));
        if (c.sideText) r.push('color:' + c.sideText + ' !important;');
        if (r.length) css += sel(S.side) + '{' + r.join('') + '}\n';
    }
    if (S.main) {
        const r = [];
        if (c.mainAlpha < 100 && !c.mainImage) r.push('background:' + _rgba(c.surface, c.mainAlpha / 100) + ' !important;');
        if (c.mainBlur > 0) r.push(blurCss(c.mainBlur));
        if (c.lineColor) r.push('border-color:' + c.lineColor + ' !important;');
        if (r.length) css += sel(S.main) + '{' + r.join('') + '}\n';
    }
    /* ---- สีละเอียด: ชื่อหน้า / กล่องข้อมูลผู้ใช้ / ปุ่มเมนู-กลับหน้าหลัก / หัวข้อแถบข้าง / ชื่อวิชา / ลิงก์ / ป้ายช่องกรอก ---- */
    {
        const mid = thNavMid(c), onNav = thOnNav(c), lightNav = _lum(mid) > 0.62;
        if (S.navTitle && c.navTitle) css += sel(S.navTitle) + '{color:' + c.navTitle + ' !important;}\n';
        if (S.user) {
            const r = [], ub = c.userBg || (lightNav ? 'rgba(15,23,42,0.06)' : ''), ul = c.userLine || (lightNav ? 'rgba(15,23,42,0.16)' : '');
            if (ub) r.push('background:' + ub + ' !important;');
            if (ul) r.push('border-color:' + ul + ' !important;');
            if (c.userSep) r.push('color:' + c.userSep + ' !important;');
            if (r.length) css += sel(S.user) + '{' + r.join('') + '}\n';
        }
        if (S.userLabel) { const lc = c.userLabel || (c.userSep ? onNav : ''); if (lc) css += sel(S.userLabel) + '{color:' + lc + ' !important;}\n'; }
        if (S.userVal) css += sel(S.userVal) + '{color:' + thUserVal(c) + ' !important;}\n';
        if (S.home) {
            const r = [], hb = c.homeBg || (lightNav ? 'rgba(15,23,42,0.08)' : '');
            if (hb) r.push('background:' + hb + ' !important;');
            if (lightNav && !c.homeBg) r.push('border-color:rgba(15,23,42,0.2) !important;');
            r.push('color:' + (c.homeText || onNav) + ' !important;');
            css += sel(S.home) + '{' + r.join('') + '}\n';
        }
        if (S.menu && (c.menuBg || c.menuText)) css += sel(S.menu) + '{' + (c.menuBg ? 'background:' + c.menuBg + ' !important;' : '') + (c.menuText ? 'color:' + c.menuText + ' !important;' : '') + '}\n';
        if (S.sideHead && (c.sideTitle || c.sideText)) css += sel(S.sideHead) + '{color:' + (c.sideTitle || c.sideText) + ' !important;}\n';
        if (S.sub && c.subject) css += sel(S.sub) + '{color:' + c.subject + ' !important;}\n';
        if (S.lnk && c.linkText) css += sel(S.lnk) + '{color:' + c.linkText + ' !important;}\n';
        if (S.lbl && c.label) css += sel(S.lbl) + '{color:' + c.label + ' !important;}\n';
    }
    if (c.textShadow) {
        const X = L ? '#ffffff' : '#000000';
        const tsh = { soft: L ? '0 1px 2px rgba(255,255,255,.8)' : '0 1px 3px rgba(0,0,0,.5)', strong: L ? '0 1px 3px #fff,0 0 6px rgba(255,255,255,.9)' : '0 2px 5px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.9)', glow: '0 0 6px ' + A(0.9) + ',0 0 14px ' + A(0.5), outline: '-1px -1px 0 ' + X + ',1px -1px 0 ' + X + ',-1px 1px 0 ' + X + ',1px 1px 0 ' + X }[c.textShadow];
        ['nav', 'side', 'main', 'card', 'modal'].forEach(k => { if (S[k]) css += sel(S[k]) + '{text-shadow:' + tsh + ';}\n'; });
        if (S.title && (c.titleFx === 'gradient' || c.titleFx === 'rainbow')) css += sel(S.title) + '{text-shadow:none;}\n';
    }

    /* ---- ปุ่ม ---- */
    if (S.btn) {
        const r = [], bc = c.btnColor || acc, bc2 = _mix(bc, '#000000', 0.18), on = _lum(bc) > 0.55 ? '#0f172a' : '#ffffff';
        if (c.btnStyle === 'gradient') r.push('background:linear-gradient(135deg,' + _mix(bc, '#ffffff', 0.28) + ',' + bc2 + ') !important;color:' + on + ' !important;border-color:transparent !important;');
        else if (c.btnStyle === 'outline') r.push('background:transparent !important;color:' + bc + ' !important;border:2px solid ' + bc + ' !important;');
        else if (c.btnStyle === 'soft') r.push('background:' + _rgba(bc, 0.18) + ' !important;color:' + bc + ' !important;border:1px solid ' + _rgba(bc, 0.4) + ' !important;');
        else if (c.btnStyle === 'glass') r.push('background:rgba(255,255,255,.14) !important;backdrop-filter:blur(8px);color:' + c.strong + ' !important;border:1px solid rgba(255,255,255,.35) !important;');
        else if (c.btnColor) r.push('background:' + bc + ' !important;color:' + on + ' !important;');
        if (c.btnColor2 && (!c.btnStyle || c.btnStyle === 'gradient')) r.push('background:linear-gradient(135deg,' + bc + ',' + c.btnColor2 + ') !important;color:' + on + ' !important;border-color:transparent !important;');
        if (c.btnText) r.push('color:' + c.btnText + ' !important;');
        if (c.btnRadius >= 0) r.push('border-radius:' + c.btnRadius + 'px !important;');
        if (c.btnShadow === 'soft') r.push('box-shadow:0 6px 16px ' + _rgba(bc, 0.4) + ' !important;');
        else if (c.btnShadow === 'glow') r.push('box-shadow:0 0 18px ' + bc + ',0 0 4px ' + bc + ' !important;');
        else if (c.btnShadow === 'pop3d') r.push('box-shadow:0 5px 0 ' + bc2 + ',0 9px 16px rgba(0,0,0,.28) !important;');
        if (r.length || c.btnHover) r.push('transition:transform .18s,box-shadow .18s,filter .18s;');
        if (r.length) css += sel(S.btn) + '{' + r.join('') + '}\n';
        const hv = selp(S.btn, ':hover:not(:disabled)');
        if (c.btnHover === 'lift') css += hv + '{transform:translateY(-3px);filter:brightness(1.08);}\n';
        else if (c.btnHover === 'pulse') css += hv + '{animation:thxPulse .8s ease-in-out infinite;}\n';
        else if (c.btnHover === 'wiggle') css += hv + '{animation:thxWiggle .5s ease-in-out infinite;}\n';
        else if (c.btnHover === 'shine') css += hv + '{animation:thxShine .9s ease-in-out infinite;}\n';
        if (c.btnShadow === 'pop3d') css += selp(S.btn, ':active:not(:disabled)') + '{transform:translateY(4px);box-shadow:0 1px 0 ' + bc2 + ' !important;}\n';
    }
    /* ---- ช่องกรอก ---- */
    if (S.input && c.inputStyle) {
        const i = sel(S.input);
        if (c.inputStyle === 'underline') css += i + '{border:0 !important;border-bottom:2px solid ' + acc + ' !important;border-radius:0 !important;background:transparent !important;}\n';
        else if (c.inputStyle === 'pill') css += i + '{border-radius:999px !important;padding-left:18px !important;padding-right:18px !important;}\n';
        else if (c.inputStyle === 'soft') css += i + '{background:' + A(0.1) + ' !important;border:1px solid transparent !important;}\n';
        css += selp(S.input, ':focus') + '{outline:none !important;border-color:' + acc + ' !important;box-shadow:0 0 0 3px ' + A(0.28) + (c.inputStyle === 'glow' ? ',0 0 16px ' + A(0.6) : '') + ' !important;}\n';
        if (c.inputStyle === 'glow') css += i + '{box-shadow:0 0 8px ' + A(0.35) + ';}\n';
    }
    if (S.input && (c.inputBg || c.inputAlpha < 100 || c.inputText || c.placeholder)) {
        const r = [];
        if (c.inputBg || c.inputAlpha < 100) {
            const ia = c.inputAlpha / 100, ib = c.inputBg || (L ? _mix(c.surface, c.text, 0.06) : '#000000');
            r.push('background:' + _rgba(ib, (c.inputBg || L) ? ia : 0.25 * ia) + ' !important;');
        }
        if (c.inputText) r.push('color:' + c.inputText + ' !important;');
        if (r.length) css += sel(S.input) + '{' + r.join('') + '}\n';
        if (c.placeholder) css += selp(S.input, '::placeholder') + '{color:' + c.placeholder + ' !important;opacity:1;}\n';
    }
    /* ---- หน้าต่าง (สร้างกล่องงาน / ส่งงาน) ---- */
    if (S.modal) {
        const m = sel(S.modal), r = [];
        if (c.modalRadius >= 0) r.push('border-radius:' + c.modalRadius + 'px !important;');
        if (c.modalBorder === 'solid') r.push('border:3px solid ' + acc + ' !important;');
        else if (c.modalBorder === 'dashed') r.push('border:3px dashed ' + acc + ' !important;');
        else if (c.modalBorder === 'dotted') r.push('border:4px dotted ' + acc + ' !important;');
        else if (c.modalBorder === 'double') r.push('border:6px double ' + acc + ' !important;');
        else if (c.modalBorder === 'neon') r.push('border:2px solid ' + acc + ' !important;box-shadow:0 0 26px ' + A(0.8) + ',inset 0 0 18px ' + A(0.25) + ' !important;');
        if (c.modalGlow && c.modalBorder !== 'neon') r.push('box-shadow:0 0 34px ' + A(0.55) + ',0 20px 60px rgba(0,0,0,.45) !important;');
        if (c.modalGlass) r.push('background:' + _rgba(c.modalBg || c.surface, 0.72) + ' !important;backdrop-filter:blur(' + (c.glassBlur || 14) + 'px);-webkit-backdrop-filter:blur(' + (c.glassBlur || 14) + 'px);');
        if (c.modalAlpha < 100) r.push('background:' + _rgba(c.modalBg || c.surface, c.modalAlpha / 100) + ' !important;' + (!c.modalGlass && c.glassBlur > 0 ? blurCss(c.glassBlur) : ''));
        else if (c.modalBg && !c.modalGlass) r.push('background:' + c.modalBg + ' !important;');
        if (c.modalText) r.push('color:' + c.modalText + ' !important;');
        if (c.lineColor && !c.modalBorder) r.push('border-color:' + c.lineColor + ' !important;');
        const an = { pop: 'thxPop .45s cubic-bezier(.2,1.3,.4,1) both', slide: 'thxSlide .4s ease-out both', drop: 'thxDrop .8s ease-out both', zoom: 'thxZoom .35s ease-out both', flip: 'thxFlip .55s ease-out both' }[c.modalAnim];
        if (an) r.push('animation:' + an + ';');
        if (r.length) css += m + '{' + r.join('') + '}\n';
        if (c.modalDeco) {
            const e = '"' + c.modalDeco + '"', base = 'position:absolute;font-size:38px;line-height:1;pointer-events:none;z-index:3;', p = c.modalDecoPos;
            css += selp(S.modal, '::before') + '{content:' + e + ';' + base + (p === 'tr' ? 'top:-16px;right:-8px;' : 'top:-16px;left:-8px;') + '}\n';
            if (p === 'top') css += selp(S.modal, '::after') + '{content:' + e + ';' + base + 'top:-16px;right:-8px;}\n';
            else if (p === 'diag') css += selp(S.modal, '::after') + '{content:' + e + ';' + base + 'bottom:-16px;right:-8px;}\n';
        }
    }
    if (S.mtitle && c.modalHead) {
        const t = sel(S.mtitle);
        if (c.modalHead === 'gradient') css += t + '{background:linear-gradient(90deg,' + A(0.85) + ',transparent) !important;color:' + v['--on-accent'] + ' !important;padding:8px 14px !important;border-radius:12px !important;border-left:0 !important;}\n';
        else if (c.modalHead === 'underline') css += t + '{border-left:0 !important;padding-left:0 !important;border-bottom:3px solid ' + acc + ' !important;padding-bottom:6px !important;}\n';
        else if (c.modalHead === 'pill') css += t + '{display:inline-block !important;background:' + acc + ' !important;color:' + v['--on-accent'] + ' !important;border-left:0 !important;padding:6px 20px !important;border-radius:999px !important;}\n';
    }
    if (S.mtitle && c.modalTitle) css += sel(S.mtitle) + '{color:' + c.modalTitle + ' !important;}\n';
    if (S.backdrop && (c.backdropColor || c.backdropBlur > 0)) {
        const b = [];
        if (c.backdropColor) b.push('background:' + _rgba(c.backdropColor, c.backdropOpacity / 100) + ' !important;');
        if (c.backdropBlur > 0) b.push('backdrop-filter:blur(' + c.backdropBlur + 'px);-webkit-backdrop-filter:blur(' + c.backdropBlur + 'px);');
        css += sel(S.backdrop) + '{' + b.join('') + '}\n';
    }
    if (S.drop && (c.dropStyle || c.dropAnim)) {
        const d = [];
        if (c.dropStyle === 'glow') d.push('border:2px dashed ' + acc + ' !important;box-shadow:0 0 18px ' + A(0.45) + ',inset 0 0 18px ' + A(0.12) + ' !important;');
        else if (c.dropStyle) d.push('border:3px ' + c.dropStyle + ' ' + acc + ' !important;');
        if (c.dropAnim === 'pulse') d.push('animation:thxDropPulse 1.8s ease-in-out infinite;');
        else if (c.dropAnim === 'wiggle') d.push('animation:thxWobble 2.6s ease-in-out infinite;');
        css += sel(S.drop) + '{' + d.join('') + '}\n';
        css += '@keyframes thxDropPulse{0%,100%{box-shadow:0 0 0 0 ' + A(0.5) + '}50%{box-shadow:0 0 0 10px ' + A(0) + '}}\n';
    }
    /* ---- แอนิเมชันกลาง (ใช้ร่วมกัน) ---- */
    css += '.anim-bounce{animation:thxBounce 1.1s ease-in-out infinite;}.anim-wiggle{animation:thxWiggle 1.2s ease-in-out infinite;}.anim-heart{animation:thxHeart 1.3s ease-in-out infinite;}.anim-swing{animation:thxSwing 2.4s ease-in-out infinite;transform-origin:50% 0;}.anim-tada{animation:thxTada 2.2s ease-in-out infinite;}.anim-shake{animation:thxShake .9s ease-in-out infinite;}.anim-rubber{animation:thxRubber 1.6s ease-in-out infinite;}.anim-flash{animation:thxFlash 1.6s ease-in-out infinite;}.anim-drift{animation:thxDrift 5s ease-in-out infinite;}\n' +
        '@keyframes thxShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}\n' +
        '@keyframes thxRubber{0%,100%{transform:scale(1,1)}30%{transform:scale(1.25,.75)}40%{transform:scale(.75,1.25)}50%{transform:scale(1.15,.85)}65%{transform:scale(.95,1.05)}75%{transform:scale(1.05,.95)}}\n' +
        '@keyframes thxFlash{0%,50%,100%{opacity:1}25%,75%{opacity:.15}}\n' +
        '@keyframes thxDrift{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}\n' +
        '@keyframes thxBounce{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px)}60%{transform:translateY(-6px)}}\n' +
        '@keyframes thxWiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}\n' +
        '@keyframes thxWobble{0%,100%{transform:rotate(0)}25%{transform:rotate(-.7deg)}75%{transform:rotate(.7deg)}}\n' +
        '@keyframes thxHeart{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}45%{transform:scale(1.12)}60%{transform:scale(1)}}\n' +
        '@keyframes thxSwing{0%,100%{transform:rotate(12deg)}50%{transform:rotate(-12deg)}}\n' +
        '@keyframes thxTada{0%,70%,100%{transform:scale(1)}10%,20%{transform:scale(.9) rotate(-4deg)}30%,50%{transform:scale(1.12) rotate(4deg)}40%,60%{transform:scale(1.12) rotate(-4deg)}}\n' +
        '@keyframes thxPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}\n' +
        '@keyframes thxShine{0%,100%{filter:brightness(1)}40%{filter:brightness(1.4) saturate(1.3)}}\n' +
        '@keyframes thxRainbow{to{background-position:300% 0}}\n' +
        '@keyframes thxPop{0%{transform:scale(.55);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}\n' +
        '@keyframes thxSlide{0%{transform:translateY(70px);opacity:0}100%{transform:none;opacity:1}}\n' +
        '@keyframes thxDrop{0%{transform:translateY(-140px);opacity:0}50%{transform:translateY(0);opacity:1}65%{transform:translateY(-22px)}80%{transform:translateY(0)}90%{transform:translateY(-7px)}100%{transform:translateY(0)}}\n' +
        '@keyframes thxZoom{0%{transform:scale(1.5);opacity:0}100%{transform:scale(1);opacity:1}}\n' +
        '@keyframes thxFlip{0%{transform:perspective(900px) rotateX(-80deg);opacity:0}100%{transform:perspective(900px) rotateX(0);opacity:1}}\n' +
        '@media (prefers-reduced-motion: reduce){' + scope + ' *{animation:none !important;transition:none !important;}}\n';
    /* ---- ปรับละเอียดรายองค์ประกอบ (c.el) ---- */
    if (c.el && S.el) {
        const SHD = { soft: '0 2px 8px rgba(0,0,0,.28)', strong: '0 10px 28px rgba(0,0,0,.5)', none: 'none' };
        Object.keys(c.el).forEach(function (k) {
            const e = c.el[k], s = S.el[k]; if (!e || !s) return;
            const d = [], im = ' !important';
            if (e.color) d.push('color:' + e.color + im);
            if (e.bg) { d.push('background-color:' + (e.bgA !== undefined && e.bgA < 100 ? _rgba(e.bg, e.bgA / 100) : e.bg) + im); if (k !== 'cover') d.push('background-image:none' + im); }
            if (e.bw !== undefined || e.bc) d.push('border:' + (e.bw !== undefined ? e.bw : 1) + 'px solid ' + (e.bc || acc) + im);
            if (e.rad !== undefined) d.push('border-radius:' + e.rad + 'px' + im);
            if (e.fs !== undefined) d.push('font-size:' + e.fs + 'px' + im);
            if (e.fw) d.push('font-weight:' + e.fw + im);
            if (e.ls !== undefined) d.push('letter-spacing:' + e.ls + 'px' + im);
            if (e.op !== undefined) d.push('opacity:' + (e.op / 100) + im);
            if (e.sh) d.push('box-shadow:' + (e.sh === 'glow' ? '0 0 16px ' + (e.bc || e.bg || acc) : SHD[e.sh]) + im);
            if (d.length) css += sel(s) + '{' + d.join(';') + '}\n';
        });
    }
    return css;
}

/* ---------- เครื่องมือเอฟเฟกต์ (Web Animations API) ---------- */
function _thxReduce() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function _thxAbs(host) { return !!(host && host.closest && host.closest('[data-thx-abs]')); }
function _thxRnd(i, n) { return (((i * 9301 + 49297) * (n + 7)) % 233280) / 233280; } // สุ่มคงที่ ตำแหน่งไม่เปลี่ยนทุกครั้งที่วาด
function _thxBox(abs, z) { const d = document.createElement('div'); d.style.cssText = 'position:' + (abs ? 'absolute' : 'fixed') + ';inset:0;overflow:hidden;pointer-events:none;z-index:' + z + ';'; return d; }
function _thxSize(host, abs) {
    if (abs) { const r = host.closest('[data-thx-abs]'); return [r.offsetWidth, r.offsetHeight]; }
    return [window.innerWidth, window.innerHeight];
}
function _thxAmbient(c, host, abs, reduce) {
    if (!c.ambient) return;
    const sz = _thxSize(host, abs), W = sz[0], H = sz[1], lv = c.ambientLevel / 100, acc = c.accent;
    const box = _thxBox(abs, abs ? 0 : -1); box.className = 'thx-amb';
    const go = (el, kf, o) => { if (!reduce && el.animate) el.animate(kf, Object.assign({ iterations: Infinity, easing: 'ease-in-out' }, o)); };
    const h = _hsl(acc)[0];
    if (c.ambient === 'aurora') {
        const cols = [acc, c.nav1, c.bgGrad || _fromHsl(h + 60, 80, 60)];
        cols.forEach((col, i) => {
            const d = document.createElement('div'), s = 55 + _thxRnd(i, 1) * 25;
            d.style.cssText = 'position:absolute;width:' + s + '%;height:' + s + '%;left:' + (_thxRnd(i, 2) * 60 - 10) + '%;top:' + (_thxRnd(i, 3) * 60 - 15) + '%;border-radius:50%;filter:blur(40px);background:radial-gradient(circle,' + _rgba(col, Math.min(0.9, 0.7 * lv + 0.1)) + ' 0%,transparent 65%);';
            go(d, [{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + (i % 2 ? -14 : 14) + '%,' + (i === 1 ? 12 : -10) + '%) scale(1.25)' }], { duration: 15000 + i * 4500, direction: 'alternate' });
            box.appendChild(d);
        });
    } else if (c.ambient === 'stars') {
        const n = Math.round(14 + lv * 36);
        for (let i = 0; i < n; i++) {
            const s = document.createElement('span'); s.textContent = '✦';
            s.style.cssText = 'position:absolute;left:' + (_thxRnd(i, 1) * 98) + '%;top:' + (_thxRnd(i, 2) * 96) + '%;font-size:' + (6 + _thxRnd(i, 3) * 12) + 'px;color:' + c.strong + ';opacity:.2;';
            go(s, [{ opacity: 0.1 }, { opacity: 0.95 }, { opacity: 0.1 }], { duration: 1800 + _thxRnd(i, 4) * 3200, delay: -_thxRnd(i, 5) * 3000 });
            box.appendChild(s);
        }
    } else if (c.ambient === 'bokeh') {
        const n = Math.round(8 + lv * 14);
        for (let i = 0; i < n; i++) {
            const d = document.createElement('div'), s = 28 + _thxRnd(i, 1) * 90;
            d.style.cssText = 'position:absolute;left:' + (_thxRnd(i, 2) * 96) + '%;top:' + H + 'px;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:' + _rgba(acc, 0.16) + ';border:1px solid ' + _rgba(acc, 0.3) + ';';
            go(d, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { transform: 'translateY(' + (-(H + s + 40)) + 'px)', opacity: 0 }], { duration: 14000 + _thxRnd(i, 3) * 16000, delay: -_thxRnd(i, 4) * 20000, easing: 'linear' });
            box.appendChild(d);
        }
    } else if (c.ambient === 'fireflies') {
        const n = Math.round(10 + lv * 20);
        for (let i = 0; i < n; i++) {
            const d = document.createElement('div');
            d.style.cssText = 'position:absolute;left:' + (_thxRnd(i, 1) * 96) + '%;top:' + (_thxRnd(i, 2) * 94) + '%;width:6px;height:6px;border-radius:50%;background:#fff3a0;box-shadow:0 0 8px 3px rgba(255,235,130,.7);';
            const dx = (_thxRnd(i, 3) - 0.5) * 160, dy = (_thxRnd(i, 4) - 0.5) * 160, dx2 = (_thxRnd(i, 5) - 0.5) * 160, dy2 = (_thxRnd(i, 6) - 0.5) * 160;
            go(d, [{ transform: 'translate(0,0)', opacity: 0.2 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1 }, { transform: 'translate(' + dx2 + 'px,' + dy2 + 'px)', opacity: 0.3 }, { transform: 'translate(0,0)', opacity: 0.2 }], { duration: 6000 + _thxRnd(i, 7) * 6000, delay: -_thxRnd(i, 8) * 8000 });
            box.appendChild(d);
        }
    }
    host.appendChild(box);
}
function _thxFall(c, host, abs, reduce) {
    if (!c.fall) return;
    const sym = Array.from(c.fall), sz = _thxSize(host, abs), W = sz[0], H = sz[1];
    /* 2 ชั้น: หน้า (ลอยเหนือกล่อง) / หลัง (อยู่หลังกล่องด้านหน้า เห็นผ่านช่องว่างและกล่องโปร่งใส) */
    const mk = (back) => { const l = _thxBox(abs, back ? (abs ? 0 : -1) : (abs ? 5 : 550)); l.className = 'deco-fall-v4' + (back ? ' deco-fall-back' : ''); return l; };
    let front = null, back = null;
    const x1 = Math.min(c.fallX1, c.fallX2), x2 = Math.max(c.fallX1, c.fallX2);
    const span = Math.max(0, (x2 - x1) / 100 * (W - 30));
    const vr = c.fallSizeVar / 100;
    for (let i = 0; i < c.fallCount; i++) {
        const isBack = c.fallLayer === 'back' || (c.fallLayer === 'mix' && _thxRnd(i, 9) * 100 < c.fallBackPct);
        let fl;
        if (isBack) { if (!back) back = mk(true); fl = back; } else { if (!front) front = mk(false); fl = front; }
        const x0 = Math.round(x1 / 100 * (W - 30) + _thxRnd(i, 1) * span);
        const sizeK = (1 - vr * 0.4) + _thxRnd(i, 2) * vr * 0.8 + 0.0;
        const px = Math.max(6, Math.round(c.fallSize * sizeK * (isBack && c.fallBackSmall ? 0.7 : 1)));
        const op = (isBack ? c.fallBackOpacity : c.fallOpacity) / 100, bl = isBack ? Math.max(c.fallBlur, c.fallBackBlur) : c.fallBlur;
        const p = document.createElement('span');
        p.textContent = sym[i % sym.length];
        p.style.cssText = 'position:absolute;top:0;left:' + x0 + 'px;line-height:1;opacity:' + op + ';font-size:' + px + 'px;' +
            (bl > 0 ? 'filter:blur(' + bl + 'px);' : '') + (c.fallGlow ? 'text-shadow:0 0 8px ' + c.fallGlow + ',0 0 16px ' + c.fallGlow + ';' : '');
        fl.appendChild(p);
        if (reduce || !p.animate) continue;
        const dur = c.fallSpeed * (0.7 + _thxRnd(i, 3) * 0.8) * 1000 * (isBack && c.fallBackSmall ? 1.25 : 1), delay = -_thxRnd(i, 4) * c.fallSpeed * 1000;
        const y0 = c.fallDir === 'up' ? H + 40 : -40, y1 = c.fallDir === 'up' ? -40 : H + 40;
        const drift = (c.fallDir === 'diag' ? W * 0.18 : 0) + W * c.fallWind / 100, spin = c.fallSpin ? (_thxRnd(i, 5) > 0.5 ? 360 : -360) : 0;
        const kf = [];
        for (let s = 0; s <= 6; s++) {
            const t = s / 6, sway = c.fallSway ? Math.sin(t * Math.PI * 3 + i) * 28 : 0;
            kf.push({ transform: 'translate(' + Math.round(drift * t + sway) + 'px,' + Math.round(y0 + (y1 - y0) * t) + 'px) rotate(' + Math.round(spin * t) + 'deg)', offset: t });
        }
        p.animate(kf, { duration: dur, delay: delay, iterations: Infinity, easing: 'linear' });
    }
    if (back) host.appendChild(back);
    if (front) host.appendChild(front);
}
function _thxFrame(c, host, abs) {
    if (!c.frame) return;
    const col = c.frameColor || c.accent, w = c.frameWidth, f = _thxBox(abs, abs ? 7 : 580);
    f.style.overflow = 'visible'; f.style.boxSizing = 'border-box';
    if (c.frame === 'neon') f.style.cssText += 'border:' + Math.max(2, w - 2) + 'px solid ' + col + ';box-shadow:0 0 18px ' + col + ',inset 0 0 18px ' + col + ';';
    else if (c.frame === 'double') f.style.cssText += 'border:' + Math.max(w, 4) + 'px double ' + col + ';';
    else f.style.cssText += 'border:' + w + 'px ' + c.frame + ' ' + col + ';';
    if (c.frameEmoji) {
        [['top:4px;left:8px'], ['top:4px;right:8px'], ['bottom:4px;left:8px'], ['bottom:4px;right:8px']].forEach(p => {
            const e = document.createElement('span'); e.textContent = c.frameEmoji;
            e.style.cssText = 'position:absolute;font-size:' + (26 + w) + 'px;line-height:1;' + p[0] + ';';
            f.appendChild(e);
        });
    }
    host.appendChild(f);
}
const THX_ANIM_BASE = { float: 3, sway: 2.6, spin: 12, pulse: 2, bounce: 1.1, wiggle: 1.2, heart: 1.3, swing: 2.4, tada: 2.2, shake: 0.9, rubber: 1.6, flash: 1.6, drift: 5 };
/* วางอิสระ: x,y เป็น % ของหน้า (จุดกึ่งกลางสติกเกอร์) */
function _thxFree(o, s) { o.style.width = s.size + 'px'; o.style.left = s.x + '%'; o.style.top = s.y + '%'; return 'translate(-50%,-50%)'; }
function _thxPlace(o, pos, off, w) {
    const st = o.style, vv = pos.charAt(0), hh = pos.charAt(1), of = off + 'px';
    st.width = w + 'px';
    if (vv === 't') st.top = of; else if (vv === 'b') st.bottom = of; else st.top = '50%';
    if (hh === 'l') st.left = of; else if (hh === 'r') st.right = of; else st.left = '50%';
    return 'translate(' + (hh === 'c' ? '-50%' : '0') + ',' + (vv === 'm' ? '-50%' : '0') + ')';
}
/* ---------- วิดีโอ: ไฟล์ .mp4/.webm หรือ YouTube (เล่นอัตโนมัติแบบปิดเสียง) ---------- */
function _thxYt(u) { const m = String(u || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : ''; }
/* ----- วิดีโอ: สั่งเล่นซ้ำ / ลิงก์สำรอง Google Drive / แจ้งเมื่อเล่นไม่ได้ ----- */
const _thxVids = new Set();
function _thxYtCmd(f, fn) { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: fn, args: [] }), '*'); } catch (x) { } }
function _thxKick(e) {
    if (!e || !e.isConnected || e.__thxFail) return;
    if (e.tagName === 'IFRAME') { _thxYtCmd(e, 'mute'); _thxYtCmd(e, 'playVideo'); return; }
    try { e.muted = true; e.defaultMuted = true; const p = e.play(); if (p && p.catch) p.catch(() => { }); } catch (x) { }
}
function _thxKickAll() { _thxVids.forEach(e => { if (!e.isConnected) _thxVids.delete(e); else if (e.tagName === 'IFRAME' || (e.paused && !e.ended)) _thxKick(e); }); }
window.addEventListener('message', ev => {
    if (!/youtube(-nocookie)?\.com$/.test(String(ev.origin || '').replace(/^https?:\/\//, ''))) return;
    let d = ev.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } }
    if (!d || d.event !== 'onError') return;
    _thxVids.forEach(f => { if (f.tagName === 'IFRAME' && f.contentWindow === ev.source) { f.__thxFail = 1; f.dispatchEvent(new CustomEvent('thxvidfail', { detail: { msg: '⚠ YouTube ไม่ยอมให้ฝังวิดีโอนี้ (รหัส ' + d.info + ') — เจ้าของวิดีโอปิดการฝัง หรือเป็นวิดีโอส่วนตัว ลองใช้วิดีโออื่นหรือเปิด “อนุญาตให้ฝัง” ใน YouTube Studio' } })); } });
}, false);
if (!window.__thxVidBound) {
    window.__thxVidBound = 1;
    ['pointerdown', 'keydown', 'touchstart', 'click', 'scroll'].forEach(ev => window.addEventListener(ev, _thxKickAll, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) _thxKickAll(); });
    setInterval(_thxKickAll, 2000);
}
function _thxDriveId(u) { const m = String(u || '').match(/[?&]id=([\w-]+)/) || String(u || '').match(/\/d\/([\w-]+)/); return m ? m[1] : ''; }
function _thxSrcList(url) {
    const id = /drive\.usercontent\.google\.com|drive\.google\.com|docs\.google\.com/.test(url) ? _thxDriveId(url) : '';
    if (!id) return [url];
    return ['https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t',
        'https://drive.google.com/uc?export=download&id=' + id + '&confirm=t',
        'https://docs.google.com/uc?export=download&id=' + id];
}
function _thxVidEl(v) {
    const yt = _thxYt(v.url);
    if (yt) {
        const f = document.createElement('iframe');
        let og = ''; try { if (/^https?:/.test(location.origin)) og = '&origin=' + encodeURIComponent(location.origin); } catch (x) { }
        f.src = 'https://www.youtube-nocookie.com/embed/' + yt + '?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&enablejsapi=1' + og + (v.loop ? '&loop=1&playlist=' + yt : '');
        f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture'); f.setAttribute('tabindex', '-1'); f.setAttribute('title', 'video');
        f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        f.style.cssText = 'border:0;pointer-events:none;';
        f.addEventListener('load', () => {
            try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (x) { }
            [200, 1200, 3000].forEach(t => setTimeout(() => _thxKick(f), t));
        });
        _thxVids.add(f);
        return f;
    }
    const e = document.createElement('video'), list = _thxSrcList(v.url);
    let k = 0;
    const arm = () => { clearTimeout(e.__t); e.__t = setTimeout(() => { if (e.isConnected && e.readyState < 2 && !e.__thxFail) e.dispatchEvent(new Event('error')); }, 10000); };
    e.muted = true; e.defaultMuted = true; e.loop = !!v.loop; e.autoplay = true; e.playsInline = true; e.preload = 'auto';
    e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); e.setAttribute('autoplay', ''); e.setAttribute('disablepictureinpicture', '');
    if (v.loop) e.setAttribute('loop', '');
    e.style.cssText = 'display:block;width:100%;height:100%;object-fit:' + v.fit + ';pointer-events:none;';
    const sp = () => { try { e.playbackRate = v.speed; } catch (x) { } };
    e.addEventListener('loadedmetadata', sp);
    e.addEventListener('loadeddata', () => { clearTimeout(e.__t); _thxKick(e); });
    e.addEventListener('canplay', () => _thxKick(e));
    e.addEventListener('pause', () => { if (!e.ended && !e.__thxFail) setTimeout(() => _thxKick(e), 300); });
    e.addEventListener('error', () => {
        clearTimeout(e.__t);
        if (++k < list.length) { e.src = list[k]; arm(); e.load(); _thxKick(e); return; }
        e.__thxFail = 1; e.style.display = 'none';
        try { console.warn('[theme] เบราว์เซอร์เล่นวิดีโอจากลิงก์นี้ไม่ได้:', v.url); } catch (x) { }
        e.dispatchEvent(new CustomEvent('thxvidfail'));
    });
    arm(); e.src = list[0]; sp();
    _thxVids.add(e);
    return e;
}
function _thxVidWarn(el, box) {
    if (!el || !box || (el.tagName !== 'VIDEO' && el.tagName !== 'IFRAME')) return;
    el.addEventListener('thxvidfail', ev => {
        const msg = (ev && ev.detail && ev.detail.msg) || '⚠ เล่นวิดีโอจากลิงก์นี้ไม่ได้ (Google Drive อาจจำกัดโควตา/ไฟล์ใหญ่/ยังไม่ได้แชร์เป็น “ทุกคนที่มีลิงก์”) — แนะนำใช้ลิงก์ YouTube หรือไฟล์ .mp4 ที่โฮสต์บนเว็บของคุณเอง';
        const w = document.createElement('div');
        w.className = 'thx-vidwarn';
        w.textContent = msg;
        const base = 'padding:8px 12px;border-radius:10px;background:rgba(127,29,29,.95);color:#fff;font-size:13px;font-weight:600;line-height:1.5;pointer-events:none;';
        const inPreview = box.closest && box.closest('[data-thx-abs]');
        if (inPreview && box.parentNode) {
            /* ใน preview: แปะที่ host ด้วย z-index สูง (ล้างเองเมื่อ preview วาดใหม่) */
            w.style.cssText = 'position:absolute;z-index:50;left:12px;right:12px;top:12px;' + base;
            box.parentNode.appendChild(w);
        } else {
            /* หน้าจริง: ป้ายลอยมุมล่าง เห็นชัด หายเองใน 12 วินาที */
            w.style.cssText = 'position:fixed;z-index:2147483000;left:12px;right:12px;bottom:12px;max-width:560px;' + base;
            document.body.appendChild(w);
            setTimeout(() => { try { w.remove(); } catch (x) { } }, 12000);
        }
    });
}
function _thxVideos(c, host, abs, reduce, phase) {
    if (reduce && !abs) return;   // ในตัวอย่างของแอดมินให้เล่นเสมอ เพื่อดูผลได้
    (c.videos || []).forEach(v => {
        if (v.mode === 'bg') return;   // ไม่แสดงวิดีโอพื้นหลังเต็มจออีกต่อไป
        if ((v.mode === 'bg') !== (phase === 'bg')) return;
        const yt = _thxYt(v.url), el = _thxVidEl(v);
        if (v.mode === 'bg') {
            const sz = _thxSize(host, abs), W = sz[0], H = sz[1];
            const box = _thxBox(abs, abs ? 0 : -1); box.className = 'thx-vid' + (v.hideMobile ? ' deco-hm' : ''); box.style.opacity = v.opacity / 100;
            if (yt) el.style.cssText += 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:' + (abs ? Math.max(W, H * 16 / 9) + 'px' : 'max(100vw,177.78vh)') + ';height:' + (abs ? Math.max(H, W * 9 / 16) + 'px' : 'max(100vh,56.25vw)') + ';';
            else el.style.cssText += 'position:absolute;inset:0;';
            box.appendChild(el); _thxVidWarn(el, box);
            if (v.dim > 0) { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;background:' + _rgba(c.bg, v.dim / 100) + ';'; box.appendChild(d); }
            host.appendChild(box); setTimeout(() => _thxKick(el), 50);
            return;
        }
        const o = document.createElement('div');
        o.className = 'deco-item deco-' + v.layer + (v.hideMobile ? ' deco-hm' : '');
        o.style.transform = _thxPlace(o, v.pos, v.off, v.size);
        const wrap = document.createElement('div'), circle = v.shape === 'circle';
        wrap.style.cssText = 'position:relative;overflow:hidden;aspect-ratio:' + (circle ? '1 / 1' : v.ratio.replace(':', ' / ')) + ';border-radius:' + (circle ? '50%' : v.radius + 'px') + ';opacity:' + (v.opacity / 100) + ';background:#000;' +
            (v.shadow ? 'box-shadow:0 10px 26px rgba(0,0,0,.4);' : '') + (v.border ? 'border:3px solid ' + c.accent + ';box-sizing:border-box;' : '');
        el.style.cssText += 'position:absolute;inset:0;width:100%;height:100%;';
        wrap.appendChild(el); _thxVidWarn(el, wrap); o.appendChild(wrap); host.appendChild(o); setTimeout(() => _thxKick(el), 50);
    });
}
/* วางสติกเกอร์ + วิดีโอ + ของตกลงมา + บรรยากาศ + กรอบ ลงใน host */
function renderDecor(c, host) {
    if (!host) return;
    host.innerHTML = '';
    if (!c) return;
    const abs = _thxAbs(host), reduce = _thxReduce();
    _thxVideos(c, host, abs, reduce, 'bg');
    _thxAmbient(c, host, abs, reduce);
    (c.stickers || []).forEach((s, si) => {
        const o = document.createElement('div');
        o.className = 'deco-item deco-' + s.layer + (s.hideMobile ? ' deco-hm' : '');
        o.dataset.si = si;
        o.style.transform = (s.pos === 'free' ? _thxFree(o, s) : _thxPlace(o, s.pos, s.off, s.size)) + (s.rotate ? ' rotate(' + s.rotate + 'deg)' : '') + (s.flip ? ' scaleX(-1)' : '');
        const inner = document.createElement('div');
        inner.className = 'deco-inner anim-' + s.anim;
        inner.style.opacity = s.opacity / 100;
        const fl = [];
        if (s.shadow) fl.push('drop-shadow(0 6px 8px rgba(0,0,0,.35))');
        if (s.glowC) fl.push('drop-shadow(0 0 ' + s.glowSize + 'px ' + s.glowC + ')');
        if (s.hue) fl.push('hue-rotate(' + s.hue + 'deg)');
        if (s.gray) fl.push('grayscale(' + s.gray + '%)');
        if (s.bright !== 100) fl.push('brightness(' + s.bright + '%)');
        if (s.blur) fl.push('blur(' + s.blur + 'px)');
        if (fl.length) inner.style.filter = fl.join(' ');
        if (s.speed !== 1 && THX_ANIM_BASE[s.anim]) inner.style.animationDuration = (THX_ANIM_BASE[s.anim] / s.speed).toFixed(2) + 's';
        if (s.delay > 0) inner.style.animationDelay = s.delay + 's';
        if (s.url) {
            const img = document.createElement('img');
            img.src = s.url; img.alt = '';
            if (s.round > 0) img.style.borderRadius = s.round + '%';
            img.onerror = function () { inner.style.display = 'none'; };
            inner.appendChild(img);
        } else {
            const e = document.createElement('div');
            e.className = 'deco-emoji'; e.textContent = s.emoji; e.style.fontSize = s.size + 'px';
            inner.appendChild(e);
        }
        if (s.text) {
            const b = document.createElement('div'); b.className = 'deco-bubble'; b.textContent = s.text;
            if (s.bubbleBg) b.style.background = s.bubbleBg;
            if (s.bubbleText) b.style.color = s.bubbleText;
            inner.appendChild(b);
        }
        o.appendChild(inner);
        host.appendChild(o);
    });
    _thxVideos(c, host, abs, reduce, 'box');
    _thxFall(c, host, abs, reduce);
    _thxFrame(c, host, abs);
}

/* ---------- ฉลองความสำเร็จ + เอฟเฟกต์เมาส์ ---------- */
function _thxLayer(root) {
    const abs = !!(root && root.hasAttribute && root.hasAttribute('data-thx-abs'));
    const L = _thxBox(abs, abs ? 30 : 9999);
    (abs ? root : document.body).appendChild(L);
    return { L: L, abs: abs, W: abs ? root.offsetWidth : window.innerWidth, H: abs ? root.offsetHeight : window.innerHeight };
}
function _thxPt(root, e) {
    if (root && root.hasAttribute && root.hasAttribute('data-thx-abs')) { const r = root.getBoundingClientRect(), k = (r.width / root.offsetWidth) || 1; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }
    return [e.clientX, e.clientY];
}
function _thxFly(L, ch, x, y, o) {
    const p = document.createElement('div');
    p.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;line-height:1;will-change:transform,opacity;';
    if (o.color) { p.style.background = o.color; p.style.width = o.w + 'px'; p.style.height = o.h + 'px'; p.style.borderRadius = o.round ? '50%' : '2px'; }
    else { p.textContent = ch; p.style.fontSize = o.size + 'px'; }
    L.appendChild(p);
    if (!p.animate) { setTimeout(() => p.remove(), 800); return; }
    const T = (k, s) => 'translate(-50%,-50%) translate(' + Math.round(o.dx * k) + 'px,' + Math.round(o.dy * k + (s || 0)) + 'px) rotate(' + Math.round(o.rot * k) + 'deg) scale(' + (0.6 + 0.4 * Math.min(1, k * 2)) + ')';
    const a = p.animate([{ transform: T(0), opacity: 1 }, { transform: T(0.55), opacity: 1, offset: 0.45 }, { transform: T(1, o.grav), opacity: 0 }], { duration: o.dur, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    a.onfinish = () => p.remove();
}
function themeCelebrate(c, root, which) {
    if (!c) return;
    const T = _thxLayer(root), L = T.L, W = T.W, H = T.H, reduce = _thxReduce();
    const hs = _hsl(c.accent)[0];
    const pal = [c.accent, c.strong, _mix(c.accent, '#ffffff', 0.5), _fromHsl(hs + 40, 80, 60), _fromHsl(hs - 40, 80, 60), _fromHsl(hs + 160, 75, 62)];
    const em = Array.from(c.celebEmoji || ''), R = (a, b) => a + Math.random() * (b - a);
    const piece = (x, y, ang, sp, grav, big) => {
        const useEm = em.length && (c.celebrate !== 'confetti' || Math.random() < 0.35);
        const o = { dx: Math.cos(ang) * sp, dy: Math.sin(ang) * sp, grav: grav, rot: R(-360, 360), dur: R(1200, 2200) };
        if (useEm) { o.size = Math.round(R(big ? 22 : 16, big ? 38 : 28)); _thxFly(L, em[Math.floor(Math.random() * em.length)], x, y, o); }
        else { o.color = pal[Math.floor(Math.random() * pal.length)]; o.round = c.celebrate === 'fireworks'; o.w = Math.round(o.round ? R(5, 8) : R(6, 11)); o.h = Math.round(o.round ? o.w : R(8, 15)); _thxFly(L, '', x, y, o); }
    };
    const n = c.celebCount, M = Math.min(W, H);
    if (!reduce && c.celebrate) {
        if (c.celebrate === 'confetti') { for (let i = 0; i < n; i++) { const left = i % 2 === 0; piece(left ? W * 0.06 : W * 0.94, H * 0.96, -Math.PI / 2 + (left ? 1 : -1) * R(0.05, 0.85), R(0.35, 0.95) * H * 0.85, H * 0.55, false); } }
        else if (c.celebrate === 'burst') { for (let i = 0; i < n; i++) piece(W / 2, H * 0.45, R(0, 6.283), R(0.12, 0.5) * M * 1.1, R(30, 110), true); }
        else if (c.celebrate === 'rain') { for (let i = 0; i < n; i++) setTimeout(() => piece(R(0, W), -20, Math.PI / 2 + R(-0.15, 0.15), H * R(0.95, 1.2), 0, true), i * 35); }
        else if (c.celebrate === 'fireworks') { [[0.25, 0.35, 0], [0.75, 0.3, 380], [0.5, 0.5, 760]].forEach(f => setTimeout(() => { for (let i = 0; i < Math.max(8, Math.round(n / 3)); i++) piece(W * f[0], H * f[1], R(0, 6.283), R(0.1, 0.3) * M * 1.1, R(20, 70), false); }, f[2])); }
    }
    const msg = which === 'create' ? c.celebText2 : c.celebText;
    if (msg) {
        const t = document.createElement('div'); t.textContent = msg;
        t.style.cssText = 'position:absolute;top:22px;left:50%;transform:translateX(-50%);background:' + c.accent + ';color:' + (_lum(c.accent) > 0.55 ? '#0f172a' : '#ffffff') + ';padding:10px 24px;border-radius:999px;font-weight:700;font-size:' + (T.abs ? 20 : 16) + 'px;box-shadow:0 10px 28px rgba(0,0,0,.35);white-space:nowrap;font-family:inherit;';
        L.appendChild(t);
        if (t.animate && !reduce) t.animate([{ transform: 'translate(-50%,-60px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1, offset: 0.15 }, { transform: 'translate(-50%,0)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-20px)', opacity: 0 }], { duration: 2900, fill: 'forwards' });
        else setTimeout(() => t.remove(), 2900);
    }
    setTimeout(() => L.remove(), 5200);
}
/* ผูกเอฟเฟกต์คลิก / รอยเมาส์ (root = null → ทั้งหน้า) */
function themeBindFx(c, root) {
    const tg = root || document;
    if (tg.__thx) { tg.removeEventListener('pointerdown', tg.__thx.d); tg.removeEventListener('pointermove', tg.__thx.m); if (tg.__thx.L) tg.__thx.L.remove(); tg.__thx = null; }
    if (!c || (!c.clickFx && !c.trail) || _thxReduce()) return;
    const st = { L: null }, R = (a, b) => a + Math.random() * (b - a), tr = Array.from(c.trail || '');
    const lay = () => { if (!st.L || !st.L.isConnected) st.L = _thxLayer(root).L; return st.L; };
    let last = 0;
    st.d = function (e) {
        if (!c.clickFx) return;
        const L = lay(), p = _thxPt(root, e), x = p[0], y = p[1];
        if (c.clickFx === 'ripple') {
            const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid ' + c.accent + ';';
            L.appendChild(d); if (d.animate) d.animate([{ transform: 'scale(.5)', opacity: 0.9 }, { transform: 'scale(4.5)', opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => d.remove(); else d.remove();
        } else {
            const k = c.clickFx;
            for (let i = 0; i < (k === 'hearts' ? 5 : (k === 'confetti' ? 10 : 7)); i++) {
                const a = k === 'hearts' ? -Math.PI / 2 + R(-0.8, 0.8) : R(0, 6.283), sp = k === 'hearts' ? R(50, 100) : R(36, 80);
                const o = { dx: Math.cos(a) * sp, dy: Math.sin(a) * sp, grav: k === 'hearts' ? -20 : 25, rot: R(-120, 120), dur: R(600, 950) };
                if (k === 'confetti') { o.color = [c.accent, c.strong, _mix(c.accent, '#ffffff', 0.5)][i % 3]; o.w = 6; o.h = 9; _thxFly(L, '', x, y, o); }
                else { o.size = Math.round(R(14, 22)); _thxFly(L, k === 'hearts' ? ['💖', '💗', '💕'][i % 3] : ['✨', '⭐'][i % 2], x, y, o); }
            }
        }
    };
    st.m = function (e) {
        if (!tr.length) return;
        const now = Date.now(); if (now - last < 45) return; last = now;
        const p = _thxPt(root, e);
        _thxFly(lay(), tr[Math.floor(Math.random() * tr.length)], p[0], p[1], { size: Math.round(R(12, 20)), dx: R(-14, 14), dy: R(10, 34), grav: 10, rot: R(-60, 60), dur: R(650, 1000) });
    };
    tg.addEventListener('pointerdown', st.d); tg.addEventListener('pointermove', st.m);
    tg.__thx = { d: st.d, m: st.m, get L() { return st.L; } };
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
/* ===== เคอร์เซอร์เมาส์แบบรูปภาพ (ปรับขนาดได้) — ย่อรูปด้วย canvas แล้วใช้เป็น cursor ===== */
const _thxCur = { reg: {}, cache: {}, busy: {} };
function _thxCurPaint() {
    let st = document.getElementById('thxCursorStyle'); if (!st) { st = document.createElement('style'); st.id = 'thxCursorStyle'; }
    document.head.appendChild(st);
    let r = '';
    Object.keys(_thxCur.reg).forEach(function (sc) {
        const q = _thxCur.reg[sc], u = _thxCur.cache[q.url + '|' + q.size]; if (!u) return;
        const hx = q.hot === 'c' ? Math.round(q.size / 2) : 1;
        r += sc + ',' + sc + ' *{cursor:url("' + u + '") ' + hx + ' ' + hx + ',auto !important;}\n';
    });
    st.textContent = r;
}
function _thxCursor(scope, c) {
    if (!c || !c.cursorImg) { if (_thxCur.reg[scope]) { delete _thxCur.reg[scope]; _thxCurPaint(); } return; }
    const url = c.cursorImg, size = c.cursorSize || 32, k = url + '|' + size;
    _thxCur.reg[scope] = { url: url, size: size, hot: c.cursorHot };
    if (_thxCur.cache[k]) { _thxCurPaint(); return; }
    if (_thxCur.busy[k]) return; _thxCur.busy[k] = 1;
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () {
        try {
            const w = im.naturalWidth || 1, h = im.naturalHeight || 1, f = Math.min(size / w, size / h), cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(w * f)); cv.height = Math.max(1, Math.round(h * f));
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            _thxCur.cache[k] = cv.toDataURL('image/png');
        } catch (e) { _thxCur.cache[k] = url; }
        _thxCurPaint();
    };
    im.onerror = function () { _thxCur.cache[k] = url; _thxCurPaint(); };
    im.src = url;
}
/* ============================ THEME ENGINE v4 END ============================ */
