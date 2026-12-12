"use strict";
(() => {
  /* =========================================================
   * แต่งต้นคริสต์มาส — ตัวแต่งต้นไม้ด้วย SVG
   * หน้าจอแก้ไขวาดด้วย SVG (ลากได้ + อนิเมชั่นแบบ SMIL)
   * ส่วนการบันทึก PNG / วิดีโอ วาดซ้ำลง <canvas> เป็นชั้น ๆ
   * พิกัดของของตกแต่งทั้งหมดอยู่ใน "พิกัดต้นไม้": จุด (0,0) คือโคนกระถาง
   * แกน y ติดลบขึ้นไปทางยอดต้น (ยอดดาวอยู่ราว y = -875)
   * ========================================================= */

  /* ---------- ค่าคงที่ ---------- */
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const st = $("#st");
  const TAU = Math.PI * 2;
  const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // ขนาดรูปที่ส่งออก [กว้าง, สูง, ชื่อปุ่ม]
  const RATIOS = {
    "1:1": [1080, 1080, "โพสต์ 1:1"],
    "4:5": [1080, 1350, "โพสต์ 4:5"],
    "9:16": [1080, 1920, "สตอรี่ 9:16"],
  };
  // สีต้นไม้สำเร็จรูป [ชื่อ, สีสว่าง, สีกลาง, สีเงา]
  const TREES = {
    green: ["เขียว", "#7bd48f", "#43a965", "#26763f"],
    plum: ["ม่วงเข้ม", "#5b5266", "#312c38", "#1d1a22"],
    cream: ["ครีม", "#ffffff", "#f7efe7", "#bfb0a0"],
    latte: ["ลาเต้", "#ddd1c4", "#bfb0a0", "#8f7f6f"],
    pink: ["ชมพู", "#ffcad8", "#ff9db7", "#e2708f"],
    mint: ["มิ้นต์", "#c4f3df", "#86d9b5", "#55b18c"],
    snow: ["ขาวหิมะ", "#ffffff", "#e6f0fa", "#b7cbe2"],
    gold: ["ทอง", "#ffe6a0", "#f2c14e", "#c48a12"],
  };
  // สีกระถาง [สี, ชื่อ]
  const POTS = [
    ["#e73c37", "แดง"],
    ["#f7efe7", "ครีม"],
    ["#bfb0a0", "ลาเต้"],
    ["#312c38", "ม่วงเข้ม"],
    ["#ffffff", "ขาว"],
    ["#f2c14e", "ทอง"],
    ["#9a6a48", "ไม้"],
    ["#3fae6a", "เขียว"],
  ];
  // พื้นหลัง: a/b = ไล่สีบนลงล่าง, t = สีตัวอักษร, sh = สีเงาตัวอักษร, g/gs = สีเนินหิมะหน้า/หลัง
  // sn = สีหิมะและลายจุด (ไม่ระบุ = ขาว), mo/dt = เปิดดวงจันทร์/ลายจุดให้อัตโนมัติเมื่อเลือก
  const BGS = {
    cream: {
      n: "ครีม",
      a: "#fbf6f0",
      b: "#efe3d6",
      t: "#e73c37",
      sh: "#ffffff",
      g: "#ffffff",
      gs: "#e6d9cb",
      sn: "#bfb0a0",
      dt: true,
    },
    plum: {
      n: "ม่วงเข้ม",
      a: "#453e4e",
      b: "#2a2530",
      t: "#f7efe7",
      sh: "#15121a",
      g: "#f7efe7",
      gs: "#bfb0a0",
      mo: true,
    },
    red: {
      n: "แดง",
      a: "#ec4f4a",
      b: "#cf2f2a",
      t: "#f7efe7",
      sh: "#7a1512",
      g: "#f7efe7",
      gs: "#f2c9bf",
      dt: true,
    },
    night: {
      n: "คืนดาว",
      a: "#1f2b63",
      b: "#4659a6",
      t: "#fff6e0",
      sh: "#0b1131",
      g: "#f4f8ff",
      gs: "#c6d5ee",
      mo: true,
    },
    pink: {
      n: "ชมพู",
      a: "#ffe3ea",
      b: "#ffbccd",
      t: "#c22f52",
      sh: "#ffffff",
      g: "#ffffff",
      gs: "#ffe1e9",
      dt: true,
    },
    mint: {
      n: "มิ้นต์",
      a: "#def7ec",
      b: "#b0e5cf",
      t: "#1d6b4c",
      sh: "#ffffff",
      g: "#ffffff",
      gs: "#d4f0e3",
      dt: true,
    },
    sky: {
      n: "ฟ้าหิมะ",
      a: "#dcefff",
      b: "#a5cdf4",
      t: "#1f4f8a",
      sh: "#ffffff",
      g: "#ffffff",
      gs: "#e0edfa",
    },
  };
  const TXTC = ["#ffffff", "#f7efe7", "#e73c37", "#312c38", "#bfb0a0", "#ffd23f", "#1d6b4c"];
  // ธีมสำเร็จรูป: แตะครั้งเดียวเปลี่ยนสีต้นไม้ กระถาง พื้นหลัง และตัวอักษร (4 ธีมแรกใช้ชุดสี Range)
  const THEMES = [
    ["ครีมแดง", { tree: "plum", pot: "#e73c37", bg: "cream", txtc: "#e73c37" }],
    ["คืนม่วง", { tree: "green", pot: "#e73c37", bg: "plum", txtc: "#f7efe7" }],
    ["แดงครีม", { tree: "cream", pot: "#312c38", bg: "red", txtc: "#f7efe7" }],
    ["ลาเต้", { tree: "latte", pot: "#312c38", bg: "cream", txtc: "#312c38" }],
    ["คลาสสิก", { tree: "green", pot: "#e73c37", bg: "night", txtc: "" }],
    ["ชมพูหวาน", { tree: "mint", pot: "#ffffff", bg: "pink", txtc: "" }],
  ];
  // ฟอนต์ไทยจาก Google Fonts: [น้ำหนักบรรทัดแรก, น้ำหนักบรรทัดสอง]
  const FONTS = { Mali: [700, 600], Itim: [400, 400], Sriracha: [400, 400], Charm: [700, 700] };
  // ของตกแต่งในแผง: [id, ชื่อ, ขนาดพื้นฐาน (หน่วยพิกัดต้นไม้)]
  const TYPES = [
    ["star", "ดาวยอดต้น", 150],
    ["bauble-red", "ลูกบอลแดง", 72],
    ["bauble-gold", "ลูกบอลทอง", 72],
    ["bauble-blue", "ลูกบอลฟ้า", 72],
    ["bauble-pink", "ลูกบอลชมพู", 72],
    ["bauble-purple", "ลูกบอลม่วง", 72],
    ["bauble-cute", "บอลหน้ายิ้ม", 84],
    ["star-small", "ดาวดวงเล็ก", 62],
    ["cane", "ไม้เท้าลูกกวาด", 84],
    ["candy", "ลูกอม", 78],
    ["ginger", "คุกกี้ขิง", 92],
    ["flake", "เกล็ดหิมะ", 72],
    ["bell", "กระดิ่ง", 78],
    ["bow", "โบว์แดง", 84],
    ["heart", "หัวใจ", 62],
    ["sock", "ถุงเท้าซานต้า", 100],
    ["snowman", "ตุ๊กตาหิมะ", 130],
    ["gift-red", "ของขวัญแดง", 140],
    ["gift-green", "ของขวัญเขียว", 128],
    ["gift-blue", "ของขวัญฟ้า", 118],
  ];
  const TYPE_INFO = Object.fromEntries(TYPES.map((t) => [t[0], t]));
  TYPE_INFO.polaroid = ["polaroid", "รูป Polaroid", 150];
  // ของที่วางบนพื้น ไม่ต้องแกว่ง
  const NO_SWAY = new Set(["gift-red", "gift-green", "gift-blue", "snowman"]);
  // ชั้นของต้นไม้ [y ขอบล่าง, y ยอด, ครึ่งความกว้าง, จำนวนหยัก]
  const TIERS = [
    [-150, -470, 360, 9],
    [-400, -680, 290, 7],
    [-620, -860, 210, 5],
  ];
  const BULB_COLORS = ["#ff5a6e", "#ffd23f", "#59c8ff", "#7ee89a", "#ff9ad5"];
  // สายไฟประดับ: [จุดเริ่ม, จุดควบคุมเส้นโค้ง, จุดจบ, จำนวนหลอด]
  const WIRES = [
    [[-238, -255], [10, -165], [268, -232], 9],
    [[-205, -482], [0, -405], [218, -468], 7],
    [[-142, -690], [0, -640], [152, -700], 5],
  ];
  // ชั้นหิมะ: [จำนวนแผ่นที่ซ้อนในความสูงภาพ, สัดส่วนเกล็ด, รัศมีต่ำสุด, สูงสุด, ความทึบ]
  // ทุกการเคลื่อนไหวมีคาบหาร 6 วินาทีลงตัว วิดีโอจึงวนได้ไม่สะดุด
  const SNOW_LAYERS = [
    [4, 0.45, 2, 4, 0.7],
    [3, 0.35, 3, 6, 0.85],
    [2, 0.2, 5, 9, 1],
  ];
  const STORAGE_KEY = "xmas-tree-v2",
    LOOP_SEC = 6;

  /* ---------- ตัวช่วยทั่วไป ---------- */
  // กันข้อความผู้ใช้ไม่ให้กลายเป็น HTML/SVG
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hexToRgb = (h) => {
    h = String(h || "#000").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0);
  };
  const toHex = (a) =>
    "#" +
    a
      .map((v) =>
        Math.round(clamp(v, 0, 255))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  // ผสมสีสองสี t = 0..1
  const mix = (a, b, t) => {
    const A = hexToRgb(a),
      B = hexToRgb(b);
    return toHex(A.map((v, i) => v + (B[i] - v) * t));
  };
  // ความสว่างของสี 0..1 ใช้เลือกสีตัวอักษรให้อ่านง่าย
  const lum = (h) => {
    const [r, g, b] = hexToRgb(h);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  };
  const rgba = (h, a) => {
    const [r, g, b] = hexToRgb(h);
    return `rgba(${r},${g},${b},${a})`;
  };
  const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  // สถานะเริ่มต้นของหน้า (ทุกอย่างที่ผู้ใช้ปรับได้อยู่ที่นี่ และถูกบันทึกลง localStorage)
  const defaultState = () => ({
    ratio: "4:5",
    tree: "plum",
    tcol: "#e05a7a",
    tsize: 1,
    twide: 1,
    pot: "#e73c37",
    potOn: true,
    lights: true,
    face: true,
    bg: "cream",
    bgc: "#5b3f8f",
    moon: false,
    dots: true,
    ground: true,
    snow: true,
    snowAmt: 1,
    anim: !REDUCED_MOTION,
    l1: "Merry Christmas!",
    l2: "สุขสันต์วันคริสต์มาส 2026",
    font: "Mali",
    tsz: 1,
    txtc: "#e73c37",
    tx: 0,
    ty: 0,
    sel: -1,
    photos: {},
    items: [
      { t: "gift-red", x: -250, y: -55 },
      { t: "gift-green", x: 248, y: -50 },
      { t: "snowman", x: -395, y: -62 },
      { t: "gift-blue", x: 385, y: -42 },
      { t: "star", x: 0, y: -875 },
      { t: "bauble-red", x: -178, y: -205 },
      { t: "bauble-gold", x: 172, y: -188, r: 8 },
      { t: "bauble-blue", x: -95, y: -468 },
      { t: "bauble-pink", x: 118, y: -525 },
      { t: "bauble-cute", x: 205, y: -430 },
      { t: "bow", x: -228, y: -428, r: -10 },
      { t: "cane", x: -150, y: -575, r: -12 },
      { t: "flake", x: 40, y: -575 },
      { t: "ginger", x: -62, y: -722, r: 8 },
      { t: "bell", x: 78, y: -705 },
      { t: "heart", x: 5, y: -790, s: 0.9 },
    ],
  });
  let state = defaultState(),
    hist = [],
    drag = null,
    blob = null,
    blobUrl = "",
    blobExt = "png",
    downloads = null,
    busy = false;

  /* ---------- ภาพของตกแต่ง (SVG symbol) ----------
   * แต่ละชิ้นวาดในกรอบ -50..50 แล้วเรียกใช้ด้วย <use href="#o-ชื่อ">
   * ---------------------------------------------- */
  // ไล่สีแบบวงกลม ให้ลูกบอลดูนูนมีแสง
  const G = (id, a, b, c) =>
    `<radialGradient id="${id}" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  // หน้ายิ้มน่ารัก (ตา แก้มแดง ปาก) k = ระยะห่างระหว่างตา
  const face = (y, k, ink = "#3a2328") =>
    `<ellipse cx="${-k}" cy="${y}" rx="${k * 0.32}" ry="${k * 0.42}" fill="${ink}"/><ellipse cx="${k}" cy="${y}" rx="${k * 0.32}" ry="${k * 0.42}" fill="${ink}"/><circle cx="${-k + k * 0.1}" cy="${y - k * 0.16}" r="${k * 0.12}" fill="#fff"/><circle cx="${k + k * 0.1}" cy="${y - k * 0.16}" r="${k * 0.12}" fill="#fff"/><ellipse cx="${-k * 1.7}" cy="${y + k * 0.55}" rx="${k * 0.5}" ry="${k * 0.28}" fill="#ff6f8f" opacity=".6"/><ellipse cx="${k * 1.7}" cy="${y + k * 0.55}" rx="${k * 0.5}" ry="${k * 0.28}" fill="#ff6f8f" opacity=".6"/><path d="M${-k * 0.42},${y + k * 0.42} Q0,${y + k * 1.05} ${k * 0.42},${y + k * 0.42}" fill="none" stroke="${ink}" stroke-width="${k * 0.2}" stroke-linecap="round"/>`;
  // เส้นรอบรูปดาว 5 แฉก
  const starPath = (outer, innerR, cy) =>
    "M" +
    Array.from({ length: 10 }, (_, i) => {
      const a = ((-90 + i * 36) * Math.PI) / 180,
        q = i % 2 ? innerR : outer;
      return (q * Math.cos(a)).toFixed(1) + "," + (cy + q * Math.sin(a)).toFixed(1);
    }).join("L") +
    "Z";
  const sym = (id, body) =>
    `<symbol id="o-${id}" viewBox="-50 -50 100 100" overflow="visible">${body}</symbol>`;
  const shine =
    '<ellipse cx="-16" cy="-8" rx="7" ry="13" transform="rotate(35 -16 -8)" fill="#fff" opacity=".7"/><circle cx="-2" cy="-25" r="3" fill="#fff" opacity=".85"/>';
  const bauble = (k, extra = "", sh = shine) =>
    `<circle cx="0" cy="-43" r="6" fill="none" stroke="#c48a12" stroke-width="3"/><rect x="-11" y="-40" width="22" height="13" rx="3" fill="url(#g-gold)"/><circle cy="6" r="40" fill="url(#g-${k})"/>${extra}${sh}`;
  const gift = (b, d, r, extra = "") =>
    `<rect x="-38" y="-8" width="76" height="50" rx="4" fill="${b}"/>${extra}<path d="M12,-8H34Q38,-8 38,-4V38Q38,42 34,42H12Z" fill="${d}" opacity=".45"/><rect x="-7" y="-8" width="14" height="50" fill="${r}"/><rect x="-43" y="-22" width="86" height="17" rx="4" fill="${b}"/><rect x="-43" y="-9" width="86" height="4" fill="${d}" opacity=".35"/><rect x="-7" y="-22" width="14" height="17" fill="${r}"/><ellipse cx="-14" cy="-31" rx="15" ry="9" transform="rotate(-25 -14 -31)" fill="${r}"/><ellipse cx="14" cy="-31" rx="15" ry="9" transform="rotate(25 14 -31)" fill="${r}"/><circle cy="-25" r="6.5" fill="${r}" stroke="${d}" stroke-opacity=".35" stroke-width="2"/>`;
  const flakeArms = Array.from(
    { length: 6 },
    (_, i) =>
      `<path transform="rotate(${i * 60})" d="M0,0L0,-40M0,-25L-11,-35M0,-25L11,-35M0,-12L-7,-19M0,-12L7,-19"/>`,
  ).join("");
  const STAR_PATH = starPath(44, 20, 5);
  // รวม gradient และ symbol ของของตกแต่งทั้งหมดเป็นสตริงเดียว
  function buildDefs() {
    const grads =
      G("g-red", "#ff8f9a", "#e8394d", "#a81f33") +
      G("g-gold", "#fff0b0", "#f6c33a", "#c48a12") +
      G("g-blue", "#b2e0ff", "#4ea7ee", "#2268b4") +
      G("g-pink", "#ffd6e5", "#ff8fb3", "#d55a85") +
      G("g-mint", "#e0fff3", "#7fe0bd", "#3aa37f") +
      G("g-purple", "#e6d4ff", "#a47cf0", "#6c45b8") +
      G("g-snow", "#ffffff", "#f1f6fc", "#c3d3e6") +
      BULB_COLORS.map(
        (c, i) =>
          `<radialGradient id="gl${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
      ).join("");
    const wave =
      '<path d="M-38,14Q-28,4 -19,14T0,14T19,14T38,14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>';
    const dots =
      '<g fill="#fff" opacity=".55"><circle cx="-20" cy="20" r="4"/><circle cx="0" cy="26" r="4"/><circle cx="20" cy="20" r="4"/></g>';
    return (
      grads +
      sym("bauble-red", bauble("red")) +
      sym("bauble-gold", bauble("gold", dots)) +
      sym("bauble-blue", bauble("blue", wave)) +
      sym("bauble-pink", bauble("pink", wave)) +
      sym(
        "bauble-cute",
        bauble(
          "mint",
          face(10, 11),
          '<ellipse cx="-22" cy="-14" rx="5" ry="9" transform="rotate(35 -22 -14)" fill="#fff" opacity=".75"/>',
        ),
      ) +
      sym(
        "star",
        `<path d="${STAR_PATH}" fill="url(#g-gold)" stroke="#f6c33a" stroke-width="7" stroke-linejoin="round"/><path d="M-8,-18L0,-38" stroke="#fff6cf" stroke-width="4" stroke-linecap="round" opacity=".8"/>${face(7, 8)}`,
      ) +
      sym(
        "star-small",
        `<path d="${STAR_PATH}" fill="url(#g-gold)" stroke="#f6c33a" stroke-width="8" stroke-linejoin="round"/><path d="M-8,-18L0,-38" stroke="#fff6cf" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
      ) +
      sym(
        "cane",
        '<g fill="none"><path d="M8,44L8,-16A16,16 0 0 0 -24,-16L-24,-9" stroke="#b9c6d3" stroke-width="18" stroke-linecap="round"/><path d="M8,44L8,-16A16,16 0 0 0 -24,-16L-24,-9" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M8,44L8,-16A16,16 0 0 0 -24,-16L-24,-9" stroke="#e8394d" stroke-width="13" stroke-dasharray="8 8"/></g><path d="M4,36L4,-14" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>',
      ) +
      sym(
        "ginger",
        `<g stroke="#c97b42" stroke-linecap="round"><path d="M-16,-6L-36,6M16,-6L36,6" stroke-width="15"/><path d="M-9,22L-17,42M9,22L17,42" stroke-width="17"/></g><ellipse cy="8" rx="19" ry="24" fill="#c97b42"/><circle cy="-26" r="18" fill="#c97b42"/><path d="M6,-14Q19,6 8,30Q19,14 14,-6Z" fill="#94511f" opacity=".35"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-37,-1l3,4l3,-4l3,4M28,-1l3,4l3,-4l3,4M-22,36l3,4l3,-4l3,4M13,36l3,4l3,-4l3,4"/></g><circle cy="4" r="4" fill="#e8394d"/><circle cy="16" r="4" fill="#4fbf7a"/>${face(-27, 5.5)}`,
      ) +
      sym(
        "flake",
        `<g fill="none" stroke-linecap="round"><g stroke="#8fc3ea" stroke-width="10">${flakeArms}</g><g stroke="#fff" stroke-width="5">${flakeArms}</g></g><circle r="7" fill="#fff" stroke="#8fc3ea" stroke-width="3"/>`,
      ) +
      sym(
        "bell",
        '<circle cy="37" r="8" fill="#c48a12"/><path d="M-30,24Q-31,-8 -16,-22Q0,-34 16,-22Q31,-8 30,24Q38,28 34,34L-34,34Q-38,28 -30,24Z" fill="url(#g-gold)"/><path d="M-31,25H31" stroke="#c48a12" stroke-width="3" opacity=".55"/><ellipse cx="-13" cy="-4" rx="5" ry="12" transform="rotate(20 -13 -4)" fill="#fff" opacity=".6"/><ellipse cx="-12" cy="-33" rx="12" ry="7" transform="rotate(-20 -12 -33)" fill="#e8394d"/><ellipse cx="12" cy="-33" rx="12" ry="7" transform="rotate(20 12 -33)" fill="#e8394d"/><circle cy="-31" r="6" fill="#c8243a"/>',
      ) +
      sym(
        "bow",
        '<path d="M-5,0L-24,40L-13,35L-7,45L4,2Z" fill="#c8243a"/><path d="M5,0L24,40L13,35L7,45L-4,2Z" fill="#b01d31"/><path d="M0,-4C-18,-32 -48,-26 -42,-4C-38,12 -14,8 0,-4Z" fill="#e8394d"/><path d="M0,-4C18,-32 48,-26 42,-4C38,12 14,8 0,-4Z" fill="#d42c41"/><path d="M-4,-5C-16,-20 -32,-18 -30,-8" fill="none" stroke="#a51a2e" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M-34,-14Q-30,-22 -22,-22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/><rect x="-9" y="-14" width="18" height="21" rx="6" fill="#ff5a6e"/>',
      ) +
      sym("bauble-purple", bauble("purple", dots)) +
      sym(
        "candy",
        '<path d="M-22,0L-44,-16L-40,0L-44,16Z" fill="#ff8fb3"/><path d="M22,0L44,-16L40,0L44,16Z" fill="#ff8fb3"/><circle r="24" fill="#fff"/><path d="M-17,-17Q0,-6 0,0Q0,10 17,17M17,-17Q4,-14 0,0Q-4,14 -17,17" fill="none" stroke="#e8394d" stroke-width="7" stroke-linecap="round"/><circle r="24" fill="none" stroke="#e6c9d2" stroke-width="2"/><ellipse cx="-9" cy="-11" rx="5" ry="8" transform="rotate(40 -9 -11)" fill="#fff" opacity=".8"/>',
      ) +
      sym(
        "sock",
        '<path d="M-14,-30H18V12Q18,22 26,26Q42,34 34,46Q28,52 12,46L-14,34Q-26,28 -24,16Z" fill="#e8394d"/><path d="M4,-30H18V12Q18,22 26,26Q42,34 34,46Q30,50 22,49Q30,38 10,30Q4,26 4,14Z" fill="#a81f33" opacity=".35"/><path d="M14,44Q20,30 36,32Q40,42 32,48Q24,50 14,44Z" fill="#fff"/><path d="M-24,16Q-24,30 -12,34L-6,30Q-18,26 -16,14Z" fill="#fff" opacity=".9"/><rect x="-20" y="-44" width="44" height="18" rx="9" fill="#fff"/><circle cx="-8" cy="-6" r="4" fill="#ffd447"/><circle cx="6" cy="6" r="4" fill="#ffd447"/><circle cx="-6" cy="18" r="4" fill="#ffd447"/>',
      ) +
      sym(
        "heart",
        '<path d="M0,38C-46,8 -42,-36 -16,-36C-6,-36 0,-28 0,-22C0,-28 6,-36 16,-36C42,-36 46,8 0,38Z" fill="url(#g-pink)"/><ellipse cx="-20" cy="-16" rx="6" ry="10" transform="rotate(-35 -20 -16)" fill="#fff" opacity=".7"/>',
      ) +
      sym("gift-red", gift("#e8394d", "#9c1a2c", "#ffd447")) +
      sym(
        "gift-green",
        gift(
          "#3fae6a",
          "#1f6e3e",
          "#ff8fb3",
          '<g fill="#fff" opacity=".7"><circle cx="-26" cy="8" r="4"/><circle cx="-18" cy="28" r="4"/><circle cx="22" cy="12" r="4"/><circle cx="28" cy="32" r="4"/></g>',
        ),
      ) +
      sym(
        "gift-blue",
        gift(
          "#5aa9f0",
          "#2662a8",
          "#ffffff",
          '<path d="M-38,8H38M-38,26H38" stroke="#fff" stroke-width="4" opacity=".45"/>',
        ),
      ) +
      sym(
        "snowman",
        '<circle cy="20" r="27" fill="url(#g-snow)"/><circle cy="-17" r="19" fill="url(#g-snow)"/><rect x="-21" y="-3" width="42" height="9" rx="4.5" fill="#e8394d"/><rect x="5" y="1" width="9" height="21" rx="4" fill="#c8243a" transform="rotate(-12 9 1)"/><rect x="-21" y="-35" width="42" height="6" rx="3" fill="#3a2a35"/><rect x="-14" y="-52" width="28" height="19" rx="3" fill="#3a2a35"/><rect x="-14" y="-40" width="28" height="5" fill="#e8394d"/><circle cx="-7" cy="-22" r="2.8" fill="#3a2328"/><circle cx="7" cy="-22" r="2.8" fill="#3a2328"/><ellipse cx="-12" cy="-12" rx="4" ry="2.4" fill="#ff6f8f" opacity=".6"/><ellipse cx="12" cy="-12" rx="4" ry="2.4" fill="#ff6f8f" opacity=".6"/><path d="M0,-17L15,-14L0,-11Z" fill="#ff8a2a"/><circle cy="15" r="3.2" fill="#3a2a35"/><circle cy="27" r="3.2" fill="#3a2a35"/>',
      )
    );
  }
  const DEFS = buildDefs();
  const sparklePath = (s) => `M0,${-s}Q0,0 ${s},0Q0,0 0,${s}Q0,0 ${-s},0Q0,0 0,${-s}Z`;
  // กรอบ Polaroid + รูปของผู้ใช้ (cap=false ตอนส่งออก เพราะ canvas วาดคำใต้รูปเองด้วยฟอนต์เว็บ)
  const polaroidSVG = (it, cap) => {
    const src = state.photos[it.p] || "";
    return `<rect x="-45" y="-46" width="96" height="112" rx="3" fill="#000" opacity=".16"/><rect x="-48" y="-50" width="96" height="112" rx="3" fill="#fffdf8" stroke="#e6ddd0" stroke-width="1"/><rect x="-41" y="-43" width="82" height="82" fill="#d9d4cc"/>${src ? `<image href="${esc(src)}" x="-41" y="-43" width="82" height="82" preserveAspectRatio="xMidYMid slice"/>` : ""}<rect x="-41" y="-43" width="82" height="82" fill="none" stroke="#000" stroke-opacity=".08"/><ellipse cx="-8" cy="-52" rx="9" ry="5" transform="rotate(-15 -8 -52)" fill="#e8394d"/><ellipse cx="8" cy="-52" rx="9" ry="5" transform="rotate(15 8 -52)" fill="#e8394d"/><circle cy="-51" r="4" fill="#c8243a"/>${cap && it.cap ? `<text y="55" text-anchor="middle" font-family="Itim, sans-serif" font-size="11" fill="#4a3434">${esc(it.cap)}</text>` : ""}`;
  };
  // SVG ด้านในของของตกแต่งหนึ่งชิ้น
  const itemSVG = (it, cap = true) =>
    it.t === "polaroid"
      ? polaroidSVG(it, cap)
      : `<use href="#o-${esc(it.t)}" x="-50" y="-50" width="100" height="100"/>`;
  const size = (t) => (TYPE_INFO[t] || TYPE_INFO["bauble-red"])[2];
  // อัตราขยายจริงของชิ้น = ขนาดพื้นฐาน × ขนาดที่ผู้ใช้ปรับ
  const itemScale = (it) => (size(it.t) * (it.s || 1)) / 100;
  // ตำแหน่ง มุม ขนาด และการกลับด้าน
  const itemTransform = (it) => {
    const k = itemScale(it);
    return `translate(${Math.round(it.x)} ${Math.round(it.y)}) rotate(${it.r || 0}) scale(${(k * (it.f ? -1 : 1)).toFixed(3)} ${k.toFixed(3)})`;
  };
  const ringRadius = (it) => size(it.t) * (it.s || 1) * (it.t === "polaroid" ? 0.62 : 0.56) + 10;
  // ค่าการแกว่ง: D = คาบ (วินาที), A = มุมแกว่ง, b = จุดเริ่มเฟส, hy = จุดแขวน
  // ดาวยอดต้นใช้การเต้นขยายแทนการแกว่ง
  function swayParams(it, i) {
    if (it.t === "star") return { pulse: 1, D: 2, b: -((i * 0.37) % 2) };
    if (NO_SWAY.has(it.t)) return null;
    const D = [3, 2, 3, 6][i % 4];
    return {
      D,
      A: it.t === "polaroid" ? 3 : 4 + (i % 3) * 1.5,
      b: -((i * 0.73) % D),
      hy: it.t === "polaroid" ? -52 : -46,
    };
  }

  /* ---------- สีและการจัดวาง ---------- */
  const treeCols = () =>
    state.tree === "custom"
      ? [mix(state.tcol, "#ffffff", 0.35), state.tcol, mix(state.tcol, "#000000", 0.32)]
      : (TREES[state.tree] || TREES.green).slice(1);
  // คืนชุดสีพื้นหลังปัจจุบัน (สำเร็จรูป หรือคำนวณจากสีที่ผู้ใช้เลือก)
  function bgObj() {
    if (state.bg === "custom") {
      const c = state.bgc,
        d = lum(c) < 0.55;
      return {
        a: mix(c, "#ffffff", 0.12),
        b: mix(c, "#000000", 0.18),
        t: d ? "#ffffff" : mix(c, "#000000", 0.62),
        sh: d ? "#000000" : "#ffffff",
        g: "#ffffff",
        gs: mix(c, "#ffffff", 0.6),
        sn: lum(c) > 0.8 ? mix(c, "#000000", 0.25) : "",
      };
    }
    return BGS[state.bg] || BGS.cream;
  }
  const snowCol = () => bgObj().sn || "#ffffff";
  const txtCol = () => state.txtc || bgObj().t;
  const txtSh = () => {
    const c = txtCol();
    return lum(c) > 0.6 ? "#000000" : "#ffffff";
  };
  const measureCtx = document.createElement("canvas").getContext("2d");
  // คำนวณขนาดภาพ ตำแหน่งโคนต้นไม้ (baseY) และอัตราขยายต้นไม้ (s) ตามขนาดรูปและข้อความ
  function layout() {
    const [W, H] = RATIOS[state.ratio],
      top = state.ratio === "9:16" ? 230 : 0;
    const has = ((state.l1 || "") + (state.l2 || "")).trim().length > 0;
    const T = has ? top + 50 + 150 * state.tsz : top + 40,
      avail = H - T - 70,
      s = Math.min(1.1, avail / 980) * state.tsize,
      baseY = H - 70 - Math.max(0, avail - 980 * s) * 0.35;
    return { W, H, top, s, baseY, has };
  }
  // บรรทัดข้อความอวยพร พร้อมย่อขนาดอัตโนมัติถ้ายาวเกินภาพ
  function lines(L) {
    const F = FONTS[state.font] || FONTS.Mali,
      z = state.tsz,
      out = [];
    let y = L.top + 40 + 72 * z;
    [
      [state.l1, 84, F[0]],
      [state.l2, 38, F[1]],
    ].forEach(([t, fs, w]) => {
      t = (t || "").trim();
      if (!t) return;
      fs *= z;
      measureCtx.font = `${w} ${fs}px "${state.font}", sans-serif`;
      const m = measureCtx.measureText(t).width,
        sz = Math.min(fs, (fs * 960) / Math.max(m, 1));
      out.push({ t, size: Math.round(sz), w, y: Math.round(y) });
      y += 58 * z;
    });
    return out;
  }
  // เส้นรอบรูปชั้นต้นไม้: ด้านข้างโค้งป่อง ขอบล่างเป็นลอนหยัก
  function tierPath([yb, yt, hw, n]) {
    const h = yb - yt;
    let d = `M${-hw},${yb}Q${-hw * 0.55},${yt + h * 0.42} -16,${yt + 8}Q0,${yt - 6} 16,${yt + 8}Q${hw * 0.55},${yt + h * 0.42} ${hw},${yb}`;
    const step = (2 * hw) / n,
      r = step / 2;
    for (let i = 0; i < n; i++) d += `A${r},${r * 0.8} 0 0 1 ${(hw - step * (i + 1)).toFixed(1)},${yb}`;
    return d + "Z";
  }
  const TIER_PATHS = TIERS.map(tierPath);
  // สุ่มแบบกำหนด seed ได้ หิมะและดาวจะอยู่ที่เดิมทุกครั้งที่วาดใหม่
  function rng(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  // ตำแหน่งหลอดไฟตามเส้นโค้งของสายไฟ
  function bulbs() {
    const w = state.twide,
      out = [];
    WIRES.forEach(([p, c, q, n], wi) => {
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n,
          u = 1 - t;
        out.push({
          x: (u * u * p[0] + 2 * u * t * c[0] + t * t * q[0]) * w,
          y: u * u * p[1] + 2 * u * t * c[1] + t * t * q[1] + 6,
          ci: (k + wi * 2) % 5,
          D: k % 2 ? 1.5 : 2,
          b: -(((k * 7 + wi * 3) % 9) * 0.2),
        });
      }
    });
    return out;
  }
  // เกล็ดหิมะของแต่ละชั้น (ใช้ร่วมกันทั้งหน้าจอและตอนส่งออก)
  function snowLayers(L) {
    const r = rng(7),
      tot = ((L.W * L.H) / 7000) * state.snowAmt;
    return SNOW_LAYERS.map(([n, sh, a, b, o]) => {
      const P = L.H / n,
        cnt = Math.round((tot * sh) / n),
        f = [];
      for (let i = 0; i < cnt; i++) f.push([r() * L.W, r() * P, a + r() * (b - a), o - 0.35 + r() * 0.35]);
      return { n, P, f };
    });
  }
  // ดาวระยิบบนท้องฟ้า
  function sparks(L) {
    const r = rng(23),
      lim = Math.max(L.top + 260, L.baseY - L.s * 760),
      out = [];
    for (let i = 0; i < 16; i++)
      out.push({
        x: 30 + r() * (L.W - 60),
        y: L.top + 30 + r() * (lim - L.top - 30),
        s: 7 + r() * 10,
        D: i % 2 ? 2 : 3,
        b: -(r() * 3),
      });
    return out;
  }

  /* ---------- วาดฉาก SVG ----------
   * ลำดับชั้น: พื้นหลัง (.back) → เนินหิมะ → ต้นไม้ (#tree: กระถาง ชั้นต้นไม้ หน้า ไฟ ของตกแต่ง)
   *           → หิมะ (.snow) → ข้อความ (.txt)
   * อนิเมชั่นใช้ SMIL ซึ่งเดินตามนาฬิกาของเอกสาร จึงไม่กระตุกเมื่อวาดฉากใหม่
   * ---------------------------------- */
  function scene(L) {
    const B = bgObj(),
      [l, m, d] = treeCols(),
      { W, H } = L,
      tw = state.twide,
      f = (n) => n.toFixed(1);
    let o = `<defs><linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${B.a}"/><stop offset="1" stop-color="${B.b}"/></linearGradient><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient><clipPath id="cp0"><path d="${TIER_PATHS[0]}"/></clipPath><clipPath id="cp1"><path d="${TIER_PATHS[1]}"/></clipPath></defs>`;
    o += `<g class="back"><rect width="${W}" height="${H}" fill="url(#bgg)"/>`;
    if (state.dots) {
      let g = "";
      for (let y = 40, row = 0; y < H; y += 96, row++)
        for (let x = (row % 2) * 48 + 24; x < W; x += 96) g += `<circle cx="${x}" cy="${y}" r="7"/>`;
      o += `<g fill="${snowCol()}" opacity="${B.sn ? 0.5 : 0.28}">${g}</g>`;
    }
    if (state.moon) {
      const mx = W - 150,
        my = L.top + (L.has ? 250 + 90 * (state.tsz - 1) : 150);
      o += `<circle cx="${mx}" cy="${my}" r="95" fill="#fff3c4" opacity=".14"/><circle cx="${mx}" cy="${my}" r="54" fill="#fff3c4"/><circle cx="${mx - 16}" cy="${my - 10}" r="9" fill="#f1dfa0"/><circle cx="${mx + 18}" cy="${my + 16}" r="6" fill="#f1dfa0"/>`;
      o +=
        '<g class="spk">' +
        sparks(L)
          .map(
            (s) =>
              `<g transform="translate(${f(s.x)} ${f(s.y)})"><path d="${sparklePath(s.s)}" fill="#fff6d0"><animateTransform attributeName="transform" type="scale" values=".25;1;.25" dur="${s.D}s" begin="${f(s.b)}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".3;1;.3" dur="${s.D}s" begin="${f(s.b)}s" repeatCount="indefinite"/></path></g>`,
          )
          .join("") +
        "</g>";
    }
    o += "</g>";
    const gy = L.baseY;
    if (state.ground)
      o += `<path d="M0,${gy - 20}Q260,${gy - 110} 640,${gy - 40}T${W},${gy - 60}V${H}H0Z" fill="${B.gs}"/><path d="M0,${H}V${gy + 30}Q${W / 2},${gy - 60} ${W},${gy + 30}V${H}Z" fill="${B.g}"/>`;
    o += `<g id="tree" transform="translate(${W / 2} ${f(gy)}) scale(${L.s.toFixed(4)})">`;
    o += `<ellipse cx="0" cy="2" rx="${300 * tw}" ry="24" fill="#20304a" opacity=".14"/>`;
    if (state.potOn) {
      const p = state.pot,
        pl = mix(p, "#ffffff", 0.3),
        pd = mix(p, "#000000", 0.22),
        stripe = lum(p) > 0.8 ? "#e73c37" : "#ffffff";
      o += `<rect x="-42" y="-190" width="84" height="120" fill="#8b5a3c"/><rect x="12" y="-190" width="30" height="120" fill="#6c4229"/><path d="M-105,-80H105L88,0Q85,6 78,6H-78Q-85,6 -88,0Z" fill="${p}"/><path d="M40,-80H105L88,0Q85,6 78,6H30Z" fill="${pd}"/><rect x="-98" y="-52" width="196" height="14" fill="${stripe}" opacity=".85"/><rect x="-122" y="-104" width="244" height="32" rx="12" fill="${pl}" stroke="${pd}" stroke-opacity=".25" stroke-width="2"/><rect x="-108" y="-97" width="150" height="7" rx="3.5" fill="#fff" opacity=".4"/>`;
    } else
      o += `<rect x="-42" y="-190" width="84" height="196" rx="6" fill="#8b5a3c"/><rect x="12" y="-190" width="30" height="196" fill="#6c4229"/>`;
    o += `<g transform="scale(${tw} 1)"><path d="${TIER_PATHS[0]}" fill="url(#tg)"/><path d="${TIER_PATHS[1]}" transform="translate(0 22)" fill="${d}" opacity=".45" clip-path="url(#cp0)"/><path d="${TIER_PATHS[1]}" fill="url(#tg)"/><path d="${TIER_PATHS[2]}" transform="translate(0 22)" fill="${d}" opacity=".45" clip-path="url(#cp1)"/><path d="${TIER_PATHS[2]}" fill="url(#tg)"/><g fill="none" stroke="#fff" stroke-linecap="round" opacity=".22" stroke-width="6"><path d="M-250,-200Q-215,-300 -120,-400"/><path d="M-195,-450Q-160,-540 -90,-610"/><path d="M-140,-670Q-110,-750 -50,-810"/></g></g>`;
    if (state.face) o += face(-318, 50, lum(m) < 0.3 ? "#f7efe7" : undefined);
    if (state.lights) {
      o += WIRES.map(
        ([p, c, q]) =>
          `<path d="M${p[0] * tw},${p[1]}Q${c[0] * tw},${c[1]} ${q[0] * tw},${q[1]}" fill="none" stroke="#2f3d33" stroke-width="3" opacity=".55"/>`,
      ).join("");
      o +=
        '<g class="bulbs">' +
        bulbs()
          .map(
            (b) =>
              `<g><animate attributeName="opacity" values="1;.35;1" dur="${b.D}s" begin="${b.b.toFixed(1)}s" repeatCount="indefinite"/><circle cx="${f(b.x)}" cy="${f(b.y + 4)}" r="27" fill="url(#gl${b.ci})"/><ellipse cx="${f(b.x)}" cy="${f(b.y + 5)}" rx="7.5" ry="10.5" fill="${BULB_COLORS[b.ci]}"/><rect x="${f(b.x - 4.5)}" y="${f(b.y - 9)}" width="9" height="6" rx="2" fill="#3d4a40"/><ellipse cx="${f(b.x - 2.5)}" cy="${f(b.y + 2)}" rx="2" ry="3.5" fill="#fff" opacity=".7"/></g>`,
          )
          .join("") +
        "</g>";
    }
    state.items.forEach((it, i) => {
      const p = swayParams(it, i);
      let a = "";
      if (p && p.pulse)
        a = `<animateTransform attributeName="transform" type="scale" values="1;1.07;1" dur="2s" begin="${p.b.toFixed(2)}s" repeatCount="indefinite"/>`;
      else if (p)
        a = `<animateTransform attributeName="transform" type="rotate" values="${-p.A} 0 ${p.hy};${p.A} 0 ${p.hy};${-p.A} 0 ${p.hy}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${p.D}s" begin="${p.b.toFixed(2)}s" repeatCount="indefinite"/>`;
      o += `<g class="orn" data-i="${i}" transform="${itemTransform(it)}"><g>${a}${itemSVG(it)}</g></g>`;
    });
    const sel = state.items[state.sel];
    if (sel) {
      const r = ringRadius(sel).toFixed(0);
      o += `<g class="ui" id="ring" transform="translate(${Math.round(sel.x)} ${Math.round(sel.y)})" pointer-events="none"><circle r="${r}" fill="none" stroke="#1d1418" stroke-opacity=".35" stroke-width="9"/><circle r="${r}" fill="none" stroke="#fff" stroke-width="4.5" stroke-dasharray="14 10"/></g>`;
    }
    o += "</g>";
    if (state.snow)
      o +=
        '<g class="snow" pointer-events="none">' +
        snowLayers(L)
          .map((ly) => {
            let c = "";
            ly.f.forEach(([x, y, r, op]) => {
              for (let k = -1; k < ly.n; k++)
                c += `<circle cx="${x.toFixed(0)}" cy="${(y + k * ly.P).toFixed(0)}" r="${r.toFixed(1)}" opacity="${op.toFixed(2)}"/>`;
            });
            return `<g fill="${snowCol()}"><animateTransform attributeName="transform" type="translate" from="0 0" to="0 ${ly.P.toFixed(1)}" dur="${LOOP_SEC}s" repeatCount="indefinite"/>${c}</g>`;
          })
          .join("") +
        "</g>";
    const ln = lines(L);
    if (ln.length) {
      const tc = txtCol(),
        sh = txtSh(),
        y0 = ln[0].y - ln[0].size,
        y1 = ln[ln.length - 1].y + 16;
      o +=
        `<g class="txt" transform="translate(${Math.round(state.tx)} ${Math.round(state.ty)})"><rect x="60" y="${y0}" width="${W - 120}" height="${y1 - y0}" fill="#000" fill-opacity="0"/>` +
        ln
          .map(
            (x) =>
              `<text x="${W / 2}" y="${x.y + 4}" text-anchor="middle" font-family="${state.font}, sans-serif" font-weight="${x.w}" font-size="${x.size}" fill="${sh}" opacity=".3">${esc(x.t)}</text><text x="${W / 2}" y="${x.y}" text-anchor="middle" font-family="${state.font}, sans-serif" font-weight="${x.w}" font-size="${x.size}" fill="${tc}">${esc(x.t)}</text>`,
          )
          .join("") +
        "</g>";
    }
    return o;
  }

  /* ---------- วาดใหม่ อัปเดตแผงควบคุม และบันทึก ---------- */
  let warned = false;
  // บันทึกลงเครื่อง เก็บเฉพาะรูปที่ยังถูกใช้อยู่
  function save() {
    const ph = {};
    state.items.forEach((i) => {
      if (i.p && state.photos[i.p]) ph[i.p] = state.photos[i.p];
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, sel: -1, photos: ph }));
    } catch (e) {
      if (!warned && Object.keys(ph).length) {
        warned = true;
        toast("รูปเยอะเกินกว่าจะจำไว้ในเครื่อง แต่งต่อได้ แต่ถ้าปิดหน้าไปรูปจะหาย");
      }
    }
  }
  // วาดฉากใหม่ทั้งหมด แล้วอัปเดตปุ่มและบันทึกสถานะ
  function render() {
    const L = layout();
    st.setAttribute("viewBox", `0 0 ${L.W} ${L.H}`);
    $("#box").style.setProperty("--ar", (L.W / L.H).toFixed(4));
    $("#sc").innerHTML = scene(L);
    try {
      state.anim ? st.unpauseAnimations() : st.pauseAnimations();
    } catch (e) {}
    ui();
    save();
  }
  const setPressed = (sel, on) => $$(sel).forEach((b) => b.setAttribute("aria-pressed", on(b)));
  // ให้ปุ่ม แถบเลื่อน และช่องกรอกตรงกับ state
  function ui() {
    setPressed("#treeSw .swb", (b) => b.dataset.k === state.tree);
    setPressed(
      "#potSw .swb",
      (b) => b.dataset.c === state.pot || (b.dataset.c === "custom" && !POTS.some((p) => p[0] === state.pot)),
    );
    setPressed("#bgSw .swb", (b) => b.dataset.k === state.bg);
    setPressed(
      "#txtSw .swb",
      (b) =>
        (b.dataset.c || "") === state.txtc ||
        (b.dataset.c === "custom" && state.txtc && !TXTC.includes(state.txtc)),
    );
    setPressed("#ratio button", (b) => b.dataset.k === state.ratio);
    setPressed("#fonts .fb", (b) => b.dataset.f === state.font);
    const cd = (id, on, c) => {
      const d = $(id);
      if (d) d.style.background = on ? c : "";
    };
    cd("#treeSw .cp .dot", state.tree === "custom", state.tcol);
    cd("#potSw .cp .dot", !POTS.some((p) => p[0] === state.pot), state.pot);
    cd("#bgSw .cp .dot", state.bg === "custom", state.bgc);
    cd("#txtSw .cp .dot", state.txtc && !TXTC.includes(state.txtc), state.txtc);
    $$("[data-tg]").forEach((c) => (c.checked = !!state[c.dataset.tg]));
    $$("[data-rg]").forEach((r) => {
      if (document.activeElement !== r) r.value = state[r.dataset.rg];
      r.nextElementSibling.textContent = Math.round(state[r.dataset.rg] * 100) + "%";
    });
    if (document.activeElement !== $("#l1")) $("#l1").value = state.l1;
    if (document.activeElement !== $("#l2")) $("#l2").value = state.l2;
    $("#undo").disabled = !hist.length;
    $("#anim").setAttribute("aria-pressed", state.anim);
    setPressed("#themes .th", (b) => themeOn(THEMES[b.dataset.i][1]));
    selbar();
  }
  let selKey = null;
  // แถบปรับแต่งของชิ้นที่เลือก (สร้างใหม่เฉพาะเมื่อเปลี่ยนชิ้น เพื่อไม่ให้แถบเลื่อนหลุดโฟกัส)
  function selbar() {
    const it = state.items[state.sel],
      el = $("#sel"),
      key = it ? state.sel + ":" + it.t : "";
    if (key !== selKey) {
      selKey = key;
      el.innerHTML = it
        ? `<div class="srow"><b id="sl"></b><label class="rng">ขนาด<input type="range" id="sS" min=".4" max="2.6" step=".01"><output id="sSv"></output></label><label class="rng">หมุน<input type="range" id="sR" min="-180" max="180" step="1"><output id="sRv"></output></label></div>` +
          (it.t === "polaroid"
            ? `<div class="srow"><label class="fld">คำใต้รูป<input id="sCap" maxlength="22" autocomplete="off" placeholder="เช่น คริสต์มาสแรกของเรา"></label><button class="btn" data-a="photo">เปลี่ยนรูป</button></div>`
            : "") +
          `<div class="srow acts"><button class="btn" data-a="flip">กลับด้าน</button><button class="btn" data-a="fr">ไว้หน้า</button><button class="btn" data-a="bk">ไว้หลัง</button><button class="btn" data-a="dup">ทำซ้ำ</button><button class="btn del" data-a="del">ลบ</button><button class="btn ok" data-a="done">เสร็จ</button></div>`
        : '<span class="hint">ลากของบนต้นเพื่อย้าย · แตะเพื่อปรับขนาด หมุน หรือลบ</span>';
    }
    if (!it) return;
    $("#sl").textContent = TYPE_INFO[it.t] ? TYPE_INFO[it.t][1] : "";
    if (document.activeElement !== $("#sS")) $("#sS").value = it.s || 1;
    if (document.activeElement !== $("#sR")) $("#sR").value = it.r || 0;
    $("#sSv").textContent = Math.round((it.s || 1) * 100) + "%";
    $("#sRv").textContent = (it.r || 0) + "°";
    const cap = $("#sCap");
    if (cap && document.activeElement !== cap) cap.value = it.cap || "";
  }
  // ประวัติสำหรับปุ่มย้อนกลับ (ไม่เก็บข้อมูลรูป เพื่อประหยัดหน่วยความจำ)
  const snap = () => {
    const { photos, ...rest } = state;
    return JSON.stringify(rest);
  };
  function commit() {
    hist.push(snap());
    if (hist.length > 80) hist.shift();
  }
  function undo() {
    if (!hist.length) return;
    const s = JSON.parse(hist.pop());
    s.photos = state.photos;
    state = s;
    render();
  }
  const toastEl = $("#toast");
  let tt;
  function toast(m) {
    toastEl.textContent = m;
    toastEl.classList.add("on");
    clearTimeout(tt);
    tt = setTimeout(() => toastEl.classList.remove("on"), 2200);
  }

  /* ---------- เพิ่ม สุ่ม และจัดการของตกแต่ง ---------- */
  // จุดนี้อยู่บนตัวต้นไม้ไหม
  function inTree(x, y) {
    const w = state.twide;
    return TIERS.some(
      ([yb, yt, hw]) => y <= yb - 14 && y >= yt + 40 && Math.abs(x) < ((hw * w * (y - yt)) / (yb - yt)) * 0.8,
    );
  }
  const onFace = (x, y, m = 0) => state.face && Math.abs(x) < 135 + m && y > -365 - m && y < -262 + m;
  // หาตำแหน่งว่างบนต้นไม้ ไม่ทับหน้ายิ้มและไม่ชิดชิ้นอื่นเกินไป
  function spot(minD) {
    for (let k = 0; k < 200; k++) {
      const x = (Math.random() * 2 - 1) * 340 * state.twide,
        y = -190 - Math.random() * 600;
      if (!inTree(x, y) || onFace(x, y, minD * 0.4)) continue;
      if (state.items.some((o) => Math.hypot(o.x - x, o.y - y) < minD) && k < 160) continue;
      return [Math.round(x), Math.round(y)];
    }
    return [0, -400];
  }
  function add(t) {
    commit();
    let x, y;
    if (t === "star") {
      x = 0;
      y = -875;
    } else if (NO_SWAY.has(t)) {
      const side = Math.random() < 0.5 ? -1 : 1;
      x = side * Math.round(230 + Math.random() * 170);
      y = t === "snowman" ? -62 : -48;
    } else [x, y] = spot(80);
    state.items.push({
      t,
      x,
      y,
      s: 1,
      r: NO_SWAY.has(t) || t === "star" ? 0 : Math.round((Math.random() - 0.5) * 24),
    });
    state.sel = state.items.length - 1;
    render();
    toast(`เพิ่ม${TYPE_INFO[t][1]}แล้ว ลากไปวางตรงไหนก็ได้`);
  }
  function randomize() {
    commit();
    const pool = [
      "bauble-red",
      "bauble-gold",
      "bauble-blue",
      "bauble-pink",
      "bauble-purple",
      "bauble-cute",
      "star-small",
      "cane",
      "candy",
      "ginger",
      "flake",
      "bell",
      "bow",
      "heart",
      "sock",
      "bauble-red",
      "bauble-gold",
    ];
    const keep = state.items.filter((i) => i.t === "polaroid");
    const gifts = ["gift-red", "gift-green", "gift-blue", "snowman"]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    state.items = [];
    [
      [-250, -52],
      [250, -50],
      [-390, -45],
    ].forEach(([x, y], i) =>
      state.items.push({
        t: gifts[i],
        x: i === 2 ? -x * (Math.random() < 0.5 ? 1 : -1) : x,
        y: gifts[i] === "snowman" ? -62 : y,
        s: 1,
        r: 0,
      }),
    );
    state.items.push({ t: "star", x: 0, y: -875, s: 1, r: 0 });
    keep.forEach((p) => {
      const [x, y] = spot(110);
      state.items.push({ ...p, x, y });
    });
    for (let i = 0; i < 15; i++) {
      const [x, y] = spot(90);
      state.items.push({
        t: pool[(Math.random() * pool.length) | 0],
        x,
        y,
        s: +(0.85 + Math.random() * 0.3).toFixed(2),
        r: Math.round((Math.random() - 0.5) * 30),
      });
    }
    state.sel = -1;
    render();
  }
  // ปุ่มในแถบปรับแต่ง และปุ่มลัดคีย์บอร์ด
  function act(a) {
    const it = state.items[state.sel];
    if (!it) return;
    if (a === "photo") {
      $("#up1").click();
      return;
    }
    if (a === "done") {
      state.sel = -1;
      render();
      return;
    }
    commit();
    if (a === "flip") it.f = !it.f;
    if (a === "fr") {
      state.items.splice(state.sel, 1);
      state.items.push(it);
      state.sel = state.items.length - 1;
    }
    if (a === "bk") {
      state.items.splice(state.sel, 1);
      state.items.unshift(it);
      state.sel = 0;
    }
    if (a === "dup") {
      state.items.push({ ...it, x: it.x + 40, y: it.y + 30 });
      state.sel = state.items.length - 1;
    }
    if (a === "del") {
      state.items.splice(state.sel, 1);
      state.sel = -1;
    }
    if (a === "sm") it.s = Math.max(0.4, +((it.s || 1) / 1.15).toFixed(3));
    if (a === "lg") it.s = Math.min(2.6, +((it.s || 1) * 1.15).toFixed(3));
    if (a === "rl" || a === "rr") {
      let r = (it.r || 0) + (a === "rr" ? 15 : -15);
      if (r > 180) r -= 360;
      if (r < -180) r += 360;
      it.r = r;
    }
    render();
  }
  // อัปเดตเฉพาะชิ้นที่เลือกระหว่างเลื่อนแถบ (เร็วกว่าวาดใหม่ทั้งฉาก)
  function updateSelected(it) {
    const g = st.querySelector(`.orn[data-i="${state.sel}"]`);
    if (g) g.setAttribute("transform", itemTransform(it));
    $$("#ring circle").forEach((c) => c.setAttribute("r", ringRadius(it).toFixed(0)));
  }

  /* ---------- รูปของเรา (Polaroid) ---------- */
  const loadImg = (src) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = src;
    });
  // ครอปรูปเป็นจัตุรัสตรงกลาง ย่อเหลือ 480px แล้วแปลงเป็น JPEG เพื่อให้เก็บในเครื่องได้
  async function readPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const im = await loadImg(url),
        w = im.naturalWidth,
        h = im.naturalHeight,
        sz = Math.min(w, h),
        o = Math.min(480, sz),
        c = document.createElement("canvas");
      c.width = c.height = o;
      c.getContext("2d").drawImage(im, (w - sz) / 2, (h - sz) / 2, sz, sz, 0, 0, o, o);
      return c.toDataURL("image/jpeg", 0.86);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const pid = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  $("#upBtn").addEventListener("click", () => $("#up").click());
  $("#up").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    commit();
    let n = 0;
    for (const f of files) {
      try {
        const data = await readPhoto(f),
          id = pid();
        state.photos[id] = data;
        const [x, y] = spot(120);
        state.items.push({
          t: "polaroid",
          p: id,
          cap: "",
          x,
          y,
          s: 1.1,
          r: Math.round((Math.random() - 0.5) * 16),
        });
        n++;
      } catch (err) {}
    }
    if (!n) {
      hist.pop();
      toast("เปิดรูปนี้ไม่ได้ ลองเลือกไฟล์ JPG หรือ PNG");
      return;
    }
    state.sel = state.items.length - 1;
    render();
    toast(`เพิ่มรูป ${n} รูปแล้ว ลากไปแขวนตรงไหนก็ได้`);
  });
  $("#up1").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    const it = state.items[state.sel];
    if (!f || !it || it.t !== "polaroid") return;
    try {
      const data = await readPhoto(f),
        id = pid();
      commit();
      state.photos[id] = data;
      it.p = id;
      render();
    } catch (err) {
      toast("เปิดรูปนี้ไม่ได้ ลองไฟล์อื่น");
    }
  });

  /* ---------- ลากของตกแต่งและข้อความ ---------- */
  // แปลงตำแหน่งเมาส์/นิ้วเป็นพิกัดภายในของ element
  const toLocal = (e, el) => new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse());
  st.addEventListener("pointerdown", (e) => {
    const g = e.target.closest && e.target.closest(".orn"),
      tx = e.target.closest && e.target.closest(".txt");
    if (g) {
      e.preventDefault();
      const i = +g.dataset.i,
        it = state.items[i],
        p = toLocal(e, $("#tree"));
      drag = { i, pid: e.pointerId, dx: it.x - p.x, dy: it.y - p.y, snap: snap(), moved: false };
      try {
        st.setPointerCapture(e.pointerId);
      } catch (_) {}
      if (state.sel !== i) {
        state.sel = i;
        render();
      }
    } else if (tx) {
      e.preventDefault();
      const p = toLocal(e, st);
      drag = {
        text: 1,
        pid: e.pointerId,
        sx: p.x,
        sy: p.y,
        x0: state.tx,
        y0: state.ty,
        snap: snap(),
        moved: false,
      };
      try {
        st.setPointerCapture(e.pointerId);
      } catch (_) {}
      if (state.sel >= 0) {
        state.sel = -1;
        render();
      }
    } else if (state.sel >= 0) {
      state.sel = -1;
      render();
    }
  });
  st.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const L = layout();
    drag.moved = true;
    if (drag.text) {
      const p = toLocal(e, st);
      state.tx = clamp(drag.x0 + p.x - drag.sx, -L.W / 2, L.W / 2);
      state.ty = clamp(drag.y0 + p.y - drag.sy, -L.top - 60, L.H - 160);
      const t = st.querySelector(".txt");
      if (t) t.setAttribute("transform", `translate(${Math.round(state.tx)} ${Math.round(state.ty)})`);
      return;
    }
    const p = toLocal(e, $("#tree")),
      it = state.items[drag.i],
      lim = L.W / 2 / L.s;
    it.x = clamp(p.x + drag.dx, -lim, lim);
    it.y = clamp(p.y + drag.dy, -1150, 150);
    const g = st.querySelector(`.orn[data-i="${drag.i}"]`);
    if (g) g.setAttribute("transform", itemTransform(it));
    const r = $("#ring");
    if (r) r.setAttribute("transform", `translate(${Math.round(it.x)} ${Math.round(it.y)})`);
  });
  const endDrag = () => {
    if (!drag) return;
    if (drag.moved) {
      hist.push(drag.snap);
      if (hist.length > 80) hist.shift();
      save();
      ui();
    }
    drag = null;
  };
  st.addEventListener("pointerup", endDrag);
  st.addEventListener("pointercancel", endDrag);
  st.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest && e.target.closest(".orn,.txt")) e.preventDefault();
    },
    { passive: false },
  );

  /* ---------- ส่งออกเป็น PNG / วิดีโอ ----------
   * แปลงฉากเป็นภาพนิ่ง 2 ชั้น (พื้นหลัง, ต้นไม้) และของตกแต่งทีละชิ้น
   * แล้ววาดประกอบลง canvas ทีละเฟรม พร้อมคำนวณการแกว่ง ไฟกะพริบ และหิมะ
   * ---------------------------------------------- */
  const svgUrl = (x) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x);
  async function fontsReady() {
    try {
      await Promise.all(
        ["700 40px Mali", "600 40px Mali", "400 40px Itim", "400 40px Sriracha", "700 40px Charm"].map((f) =>
          document.fonts.load(f),
        ),
      );
    } catch (_) {}
  }
  // เตรียมภาพทุกชั้นสำหรับส่งออก (ทำครั้งเดียวต่อการกดบันทึก)
  async function prepare() {
    await fontsReady();
    const keep = state.sel;
    state.sel = -1;
    render();
    const L = layout();
    const mk = (back) => {
      const c = st.cloneNode(true),
        sc = c.querySelector("#sc");
      c.querySelectorAll(".ui,.txt,.orn,.bulbs,.snow,.spk,animate,animateTransform").forEach((n) =>
        n.remove(),
      );
      [...sc.children].forEach((n) => {
        const isB = n.classList && n.classList.contains("back");
        if (n.tagName.toLowerCase() === "defs") return;
        if (back !== isB) n.remove();
      });
      c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      c.setAttribute("width", L.W);
      c.setAttribute("height", L.H);
      return svgUrl(new XMLSerializer().serializeToString(c));
    };
    const backU = mk(true),
      frontU = mk(false);
    const items = state.items.map((i) => ({ ...i }));
    const P = {
      L,
      items,
      bl: state.lights ? bulbs() : [],
      sn: state.snow ? snowLayers(L) : [],
      sp: state.moon ? sparks(L) : [],
      ln: lines(L),
      tc: txtCol(),
      sh: txtSh(),
      tx: state.tx,
      ty: state.ty,
      font: state.font,
      snc: snowCol(),
    };
    P.back = await loadImg(backU);
    P.front = await loadImg(frontU);
    P.imgs = await Promise.all(
      items.map((it) => {
        const px = Math.max(8, Math.ceil(150 * itemScale(it) * L.s));
        return loadImg(
          svgUrl(
            `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-75 -75 150 150"><defs>${DEFS}</defs>${itemSVG(it, false)}</svg>`,
          ),
        ).catch(() => null);
      }),
    );
    state.sel = keep;
    render();
    return P;
  }
  // วาดหนึ่งเฟรม ณ เวลา t วินาที (anim=false สำหรับ PNG)
  function frame(x, P, t, anim) {
    const { L } = P,
      cs = (v) => Math.cos(v);
    x.clearRect(0, 0, L.W, L.H);
    x.globalAlpha = 1;
    x.drawImage(P.back, 0, 0, L.W, L.H);
    P.sp.forEach((s) => {
      const c = anim ? cs((TAU * (t - s.b)) / s.D) : -0.4,
        sc = 0.625 - 0.375 * c;
      x.save();
      x.translate(s.x, s.y);
      x.scale(sc, sc);
      x.globalAlpha = 0.65 - 0.35 * c;
      x.fillStyle = "#fff6d0";
      x.fill(new Path2D(sparklePath(s.s)));
      x.restore();
    });
    x.globalAlpha = 1;
    x.drawImage(P.front, 0, 0, L.W, L.H);
    x.save();
    x.translate(L.W / 2, L.baseY);
    x.scale(L.s, L.s);
    P.bl.forEach((b) => {
      x.globalAlpha = anim ? 0.675 + 0.325 * cs((TAU * (t - b.b)) / b.D) : 1;
      const cy = b.y + 4,
        g = x.createRadialGradient(b.x, cy, 0, b.x, cy, 27);
      g.addColorStop(0, rgba(BULB_COLORS[b.ci], 0.9));
      g.addColorStop(1, rgba(BULB_COLORS[b.ci], 0));
      x.fillStyle = g;
      x.beginPath();
      x.arc(b.x, cy, 27, 0, TAU);
      x.fill();
      x.fillStyle = BULB_COLORS[b.ci];
      x.beginPath();
      x.ellipse(b.x, b.y + 5, 7.5, 10.5, 0, 0, TAU);
      x.fill();
      x.fillStyle = "#3d4a40";
      x.fillRect(b.x - 4.5, b.y - 9, 9, 6);
      x.globalAlpha *= 0.7;
      x.fillStyle = "#fff";
      x.beginPath();
      x.ellipse(b.x - 2.5, b.y + 2, 2, 3.5, 0, 0, TAU);
      x.fill();
    });
    x.globalAlpha = 1;
    P.items.forEach((it, i) => {
      const img = P.imgs[i];
      if (!img) return;
      const k = itemScale(it),
        p = swayParams(it, i);
      x.save();
      x.translate(it.x, it.y);
      x.rotate(((it.r || 0) * Math.PI) / 180);
      x.scale(k * (it.f ? -1 : 1), k);
      if (p && anim) {
        if (p.pulse) {
          const sc = 1 + 0.035 * (1 - cs((TAU * (t - p.b)) / p.D));
          x.scale(sc, sc);
        } else {
          x.translate(0, p.hy);
          x.rotate((-p.A * cs((TAU * (t - p.b)) / p.D) * Math.PI) / 180);
          x.translate(0, -p.hy);
        }
      }
      x.drawImage(img, -75, -75, 150, 150);
      if (it.t === "polaroid" && it.cap) {
        if (it.f) x.scale(-1, 1);
        x.font = "400 11px Itim, sans-serif";
        x.textAlign = "center";
        x.fillStyle = "#4a3434";
        x.fillText(it.cap, 0, 55, 84);
      }
      x.restore();
    });
    x.restore();
    x.fillStyle = P.snc;
    P.sn.forEach((l) => {
      const off = anim ? ((t % LOOP_SEC) / LOOP_SEC) * l.P : 0;
      l.f.forEach(([fx, fy, r, o]) => {
        x.globalAlpha = o;
        for (let k = -1; k < l.n; k++) {
          const y = fy + k * l.P + off;
          if (y < -12 || y > L.H + 12) continue;
          x.beginPath();
          x.arc(fx, y, r, 0, TAU);
          x.fill();
        }
      });
    });
    x.globalAlpha = 1;
    x.save();
    x.translate(P.tx, P.ty);
    x.textAlign = "center";
    P.ln.forEach((l) => {
      x.font = `${l.w} ${l.size}px "${P.font}", sans-serif`;
      x.globalAlpha = 0.3;
      x.fillStyle = P.sh;
      x.fillText(l.t, L.W / 2, l.y + 4);
      x.globalAlpha = 1;
      x.fillStyle = P.tc;
      x.fillText(l.t, L.W / 2, l.y);
    });
    x.restore();
  }
  // รูปแบบวิดีโอที่เบราว์เซอร์อัดได้ (ใช้ MP4 ก่อน เพราะ Instagram รับแน่นอน)
  const VMIME = (() => {
    try {
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
      return (
        [
          "video/mp4;codecs=avc1.42E01E",
          "video/mp4;codecs=avc1",
          "video/mp4",
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/webm",
        ].find((m) => MediaRecorder.isTypeSupported(m)) || null
      );
    } catch (e) {
      return null;
    }
  })();
  if (!VMIME) $("#vid").hidden = true;
  const fname = (ext) => `christmas-tree-${state.ratio.replace(":", "x")}.${ext}`;
  function openModal(title) {
    $("#mt").textContent = title;
    $("#media").innerHTML = "";
    $("#prog").hidden = true;
    $("#pvInfo").textContent = "";
    $("#msg").textContent = "";
    $("#dl").disabled = true;
    $("#modal").classList.add("on");
  }
  function lock(on) {
    busy = on;
    $("#exp").disabled = on;
    $("#vid").disabled = on;
  }
  $("#exp").addEventListener("click", async () => {
    if (busy) return;
    lock(true);
    openModal("กำลังสร้างรูป…");
    try {
      const P = await prepare(),
        cv = document.createElement("canvas");
      cv.width = P.L.W;
      cv.height = P.L.H;
      frame(cv.getContext("2d"), P, 0, false);
      blob = await new Promise((ok, no) =>
        cv.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"),
      );
      blobExt = "png";
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.alt = "ตัวอย่างรูปต้นคริสต์มาส";
      img.src = blobUrl;
      $("#media").append(img);
      const [W, H, n] = RATIOS[state.ratio];
      $("#mt").textContent = "รูปพร้อมลง Instagram แล้ว";
      $("#pvInfo").textContent = `${n} · ${W}×${H} px · ไฟล์ PNG`;
      $("#msg").textContent = "บนมือถือ กดค้างที่รูปแล้วเลือกบันทึกรูปภาพได้เช่นกัน";
      $("#dl").textContent = "ดาวน์โหลด PNG";
      $("#dl").disabled = false;
      $("#dl").focus();
    } catch (e) {
      $("#mt").textContent = "สร้างรูปไม่สำเร็จ";
      $("#msg").textContent = "ลองกดอีกครั้งนะ";
    } finally {
      lock(false);
    }
  });
  $("#vid").addEventListener("click", async () => {
    if (busy || !VMIME) return;
    lock(true);
    openModal("กำลังอัดวิดีโอ…");
    let stream, rec, frameId;
    try {
      const P = await prepare(),
        cv = document.createElement("canvas");
      cv.width = P.L.W;
      cv.height = P.L.H;
      const x = cv.getContext("2d");
      frame(x, P, 0, true);
      $("#media").append(cv);
      $("#prog").hidden = false;
      const bar = $("#prog i");
      bar.style.width = "0";
      stream = cv.captureStream(30);
      rec = new MediaRecorder(stream, { mimeType: VMIME, videoBitsPerSecond: 8e6 });
      const chunks = [];
      await new Promise((resolve, reject) => {
        let finishing = false;
        rec.ondataavailable = (e) => {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        rec.onerror = (e) => reject(e.error || new Error("recording failed"));
        rec.onstop = () => {
          if (finishing) resolve();
          else reject(new Error("recording ended early"));
        };
        rec.start(250);
        const t0 = performance.now();
        const step = () => {
          try {
            const t = (performance.now() - t0) / 1000;
            frame(x, P, Math.min(t, LOOP_SEC), true);
            bar.style.width = Math.min(100, (t / LOOP_SEC) * 100) + "%";
            $("#pvInfo").textContent =
              `อัดไปแล้ว ${Math.min(LOOP_SEC, Math.floor(t))} / ${LOOP_SEC} วินาที`;
            if (t < LOOP_SEC) {
              frameId = requestAnimationFrame(step);
            } else {
              finishing = true;
              rec.stop();
            }
          } catch (e) {
            reject(e);
          }
        };
        frameId = requestAnimationFrame(step);
      });
      blobExt = VMIME.includes("mp4") ? "mp4" : "webm";
      blob = new Blob(chunks, { type: "video/" + blobExt });
      if (!blob.size) throw new Error("empty");
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      const v = document.createElement("video");
      v.src = blobUrl;
      v.autoplay = v.loop = v.muted = v.playsInline = true;
      v.setAttribute("playsinline", "");
      $("#media").innerHTML = "";
      $("#media").append(v);
      $("#prog").hidden = true;
      const [W, H, n] = RATIOS[state.ratio];
      $("#mt").textContent = "วิดีโอพร้อมลง Instagram แล้ว";
      $("#pvInfo").textContent =
        `${n} · ${W}×${H} px · ${LOOP_SEC} วินาที วนได้ไม่สะดุด · ไฟล์ ${blobExt.toUpperCase()}`;
      $("#msg").textContent =
        blobExt === "webm"
          ? "เบราว์เซอร์นี้ให้ไฟล์ .webm ถ้า Instagram ไม่รับ ลองเปิดหน้านี้ใน Chrome หรือ Safari เพื่อได้ไฟล์ .mp4"
          : "";
      $("#dl").textContent = "ดาวน์โหลดวิดีโอ";
      $("#dl").disabled = false;
      $("#dl").focus();
    } catch (e) {
      $("#mt").textContent = "อัดวิดีโอไม่สำเร็จ";
      $("#prog").hidden = true;
      $("#msg").textContent = "เบราว์เซอร์นี้อาจไม่รองรับ ลองบันทึกเป็นรูป PNG แทน";
    } finally {
      if (frameId !== undefined) cancelAnimationFrame(frameId);
      if (rec && rec.state !== "inactive") {
        try {
          rec.stop();
        } catch (e) {
          // The recorder may have ended already; always release the tracks below.
        }
      }
      if (stream) stream.getTracks().forEach((track) => track.stop());
      lock(false);
    }
  });
  // ดาวน์โหลด: ใน Claude ใช้ระบบดาวน์โหลดของ Claude ส่วนบนเว็บทั่วไปใช้ลิงก์ดาวน์โหลดปกติ
  $("#dl").addEventListener("click", async () => {
    if (!blob) return;
    const m = $("#msg"),
      fn = fname(blobExt);
    if (downloads) {
      try {
        const r = await downloads.save({ filename: fn, data: blob });
        m.textContent = r && r.status === "delivered" ? "ส่งไฟล์แล้ว" : "บันทึกแล้ว พร้อมโพสต์ลง IG";
      } catch (err) {
        const c = err && err.code;
        m.textContent =
          c === "declined"
            ? "ยกเลิกการบันทึกแล้ว"
            : c === "rate_limited"
              ? "รอสักครู่แล้วกดอีกครั้ง"
              : c === "host_unavailable"
                ? "แอปนี้บันทึกไฟล์ไม่ได้ ลองเปิดในเบราว์เซอร์ หรือกดค้างที่รูปเพื่อบันทึก"
                : "บันทึกตรงนี้ไม่ได้ กดค้างหรือคลิกขวาที่รูปเพื่อบันทึกแทน";
      }
    } else {
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fn;
      document.body.appendChild(a);
      a.click();
      a.remove();
      m.textContent = "ถ้าไฟล์ไม่ดาวน์โหลด กดค้างหรือคลิกขวาที่รูปเพื่อบันทึก";
    }
  });
  const closeM = () => {
    if (busy) return;
    $("#modal").classList.remove("on");
    $("#media").innerHTML = "";
    $("#exp").focus();
  };
  $("#mclose").addEventListener("click", closeM);
  $("#modal").addEventListener("click", (e) => {
    if (e.target.id === "modal") closeM();
  });

  /* ---------- สร้างและผูกแผงควบคุม ---------- */
  const cpSw = (id, label) =>
    `<label class="swb cp" data-k="custom" data-c="custom"><span class="dot"><input type="color" id="${id}" aria-label="${label}"></span>เลือกเอง</label>`;
  $("#pal").innerHTML = TYPES.map(
    ([k, n]) =>
      `<button class="it" data-t="${k}" title="${n}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><use href="#o-${k}" x="-50" y="-50" width="100" height="100"/></svg>${n}</button>`,
  ).join("");
  // ภาพตัวอย่างเล็ก ๆ ของแต่ละธีม (พื้นหลัง ต้นไม้ กระถาง และแถบสีตัวอักษร)
  $("#themes").innerHTML = THEMES.map(([n, t], i) => {
    const B = BGS[t.bg],
      [l, m, d] = TREES[t.tree].slice(1),
      tc = t.txtc || B.t;
    const tri = (y, w, h) => `<path d="M40,${y}L${40 - w},${y + h}H${40 + w}Z"/>`;
    return `<button class="th" data-i="${i}"><svg viewBox="0 0 80 100" aria-hidden="true"><defs><linearGradient id="thb${i}" x2="0" y2="1"><stop offset="0" stop-color="${B.a}"/><stop offset="1" stop-color="${B.b}"/></linearGradient><linearGradient id="tht${i}"><stop offset="0" stop-color="${l}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><rect width="80" height="100" fill="url(#thb${i})"/><rect x="18" y="9" width="44" height="6" rx="3" fill="${tc}"/><ellipse cx="40" cy="100" rx="58" ry="12" fill="${B.g}"/><rect x="31" y="78" width="18" height="12" rx="2" fill="${t.pot}"/><g fill="url(#tht${i})">${tri(46, 24, 34)}${tri(34, 19, 28)}${tri(24, 13, 22)}</g><circle cx="40" cy="23" r="3.5" fill="#f2c14e"/><circle cx="31" cy="66" r="2.6" fill="#e73c37"/><circle cx="48" cy="58" r="2.6" fill="#f2c14e"/><circle cx="37" cy="45" r="2.4" fill="#e73c37"/></svg>${n}</button>`;
  }).join("");
  $("#treeSw").innerHTML =
    Object.entries(TREES)
      .map(
        ([k, [n, l, m, d]]) =>
          `<button class="swb" data-k="${k}"><span class="dot" style="background:linear-gradient(90deg,${l},${m} 50%,${d})"></span>${n}</button>`,
      )
      .join("") + cpSw("cTree", "เลือกสีต้นไม้เอง");
  $("#potSw").innerHTML =
    POTS.map(
      ([c, n]) =>
        `<button class="swb" data-c="${c}"><span class="dot" style="background:${c}"></span>${n}</button>`,
    ).join("") + cpSw("cPot", "เลือกสีกระถางเอง");
  $("#bgSw").innerHTML =
    Object.entries(BGS)
      .map(
        ([k, b]) =>
          `<button class="swb" data-k="${k}"><span class="dot" style="background:linear-gradient(${b.a},${b.b})"></span>${b.n}</button>`,
      )
      .join("") + cpSw("cBg", "เลือกสีพื้นหลังเอง");
  $("#txtSw").innerHTML =
    `<button class="swb" data-c=""><span class="dot" style="background:linear-gradient(135deg,#fff 50%,#312c38 50%)"></span>อัตโนมัติ</button>` +
    TXTC.map(
      (c) =>
        `<button class="swb" data-c="${c}"><span class="dot" style="background:${c}"></span>&nbsp;</button>`,
    ).join("") +
    cpSw("cTxt", "เลือกสีตัวอักษรเอง");
  $("#fonts").innerHTML = Object.keys(FONTS)
    .map(
      (f) =>
        `<button class="fb" data-f="${f}" style="font-family:${f},sans-serif;font-weight:${FONTS[f][0]}">สวัสดี Aa</button>`,
    )
    .join("");
  $("#ratio").innerHTML = Object.entries(RATIOS)
    .map(([k, v]) => `<button data-k="${k}">${v[2]}</button>`)
    .join("");
  // ธีมนี้ตรงกับสีปัจจุบันไหม
  function themeOn(t) {
    return Object.keys(t).every((k) => state[k] === t[k]);
  }
  $("#themes").addEventListener("click", (e) => {
    const b = e.target.closest(".th");
    if (!b) return;
    const [n, t] = THEMES[b.dataset.i];
    if (themeOn(t)) return;
    commit();
    Object.assign(state, t);
    state.moon = !!BGS[t.bg].mo;
    state.dots = !!BGS[t.bg].dt;
    render();
    toast(`ใช้ธีม${n}แล้ว ปรับต่อได้ในแท็บต้นไม้ พื้นหลัง และข้อความ`);
  });
  // แท็บของแผงตั้งค่า (แสดงทีละหมวด ไม่ต้องเลื่อนยาว)
  const tabs = $$(".tabs [role=tab]");
  function showTab(k, focus) {
    tabs.forEach((b) => {
      const on = b.dataset.tab === k;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== k));
  }
  $(".tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[role=tab]");
    if (b) showTab(b.dataset.tab);
  });
  // ลูกศรซ้าย/ขวาสลับแท็บ (ไม่ให้ไปเลื่อนของตกแต่งที่เลือกอยู่)
  $(".tabs").addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const i = tabs.findIndex((b) => b.getAttribute("aria-selected") === "true");
    showTab(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
  });
  showTab("theme");
  // เปลี่ยนค่าหนึ่งค่า พร้อมเก็บประวัติให้ย้อนกลับได้
  const set = (k, v) => {
    if (state[k] === v) return;
    commit();
    state[k] = v;
    render();
  };
  $("#pal").addEventListener("click", (e) => {
    const b = e.target.closest(".it");
    if (b) add(b.dataset.t);
  });
  $("#treeSw").addEventListener("click", (e) => {
    const b = e.target.closest("button.swb");
    if (b) set("tree", b.dataset.k);
  });
  $("#potSw").addEventListener("click", (e) => {
    const b = e.target.closest("button.swb");
    if (b) set("pot", b.dataset.c);
  });
  $("#bgSw").addEventListener("click", (e) => {
    const b = e.target.closest("button.swb");
    if (!b || b.dataset.k === state.bg) return;
    commit();
    const k = b.dataset.k;
    state.bg = k;
    state.moon = !!BGS[k].mo;
    state.dots = !!BGS[k].dt;
    render();
  });
  $("#txtSw").addEventListener("click", (e) => {
    const b = e.target.closest("button.swb");
    if (b) set("txtc", b.dataset.c);
  });
  $("#fonts").addEventListener("click", (e) => {
    const b = e.target.closest(".fb");
    if (b) set("font", b.dataset.f);
  });
  $("#ratio").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) set("ratio", b.dataset.k);
  });
  // แถบเลื่อนและตัวเลือกสี: เก็บประวัติครั้งเดียวต่อการลากหนึ่งครั้ง
  let live = false;
  const liveCommit = () => {
    if (!live) {
      commit();
      live = true;
    }
  };
  document.addEventListener("change", () => {
    if (live) {
      live = false;
      ui();
    }
  });
  [
    [
      "cTree",
      (v) => {
        state.tree = "custom";
        state.tcol = v;
      },
    ],
    [
      "cPot",
      (v) => {
        state.pot = v;
      },
    ],
    [
      "cBg",
      (v) => {
        state.bg = "custom";
        state.bgc = v;
      },
    ],
    [
      "cTxt",
      (v) => {
        state.txtc = v;
      },
    ],
  ].forEach(([id, fn]) => {
    const el = $("#" + id);
    el.addEventListener("input", () => {
      liveCommit();
      fn(el.value);
      render();
    });
  });
  $$("[data-tg]").forEach((c) => c.addEventListener("change", () => set(c.dataset.tg, c.checked)));
  $$("[data-rg]").forEach((r) =>
    r.addEventListener("input", () => {
      liveCommit();
      state[r.dataset.rg] = +r.value;
      render();
    }),
  );
  ["l1", "l2"].forEach((k) => {
    const el = $("#" + k);
    el.addEventListener("focus", commit);
    el.addEventListener("input", () => {
      state[k] = el.value;
      render();
    });
  });
  $("#tReset").addEventListener("click", () => {
    if (state.tx || state.ty) {
      commit();
      state.tx = 0;
      state.ty = 0;
      render();
    }
  });
  $("#sel").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (b) act(b.dataset.a);
  });
  $("#sel").addEventListener("input", (e) => {
    const it = state.items[state.sel];
    if (!it) return;
    const id = e.target.id;
    liveCommit();
    if (id === "sS") {
      it.s = +e.target.value;
      updateSelected(it);
    }
    if (id === "sR") {
      it.r = +e.target.value;
      updateSelected(it);
    }
    if (id === "sCap") {
      it.cap = e.target.value;
      render();
      return;
    }
    $("#sSv").textContent = Math.round((it.s || 1) * 100) + "%";
    $("#sRv").textContent = (it.r || 0) + "°";
  });
  $("#anim").addEventListener("click", () => {
    state.anim = !state.anim;
    render();
  });
  $("#undo").addEventListener("click", undo);
  $("#rnd").addEventListener("click", randomize);
  $("#clr").addEventListener("click", () => {
    if (!state.items.length) return;
    commit();
    state.items = [];
    state.sel = -1;
    render();
    toast("ล้างแล้ว กดย้อนกลับได้ถ้าเปลี่ยนใจ");
  });
  // ปุ่มลัด: Delete ลบ, +/- ขนาด, R หมุน, F กลับด้าน, ลูกศรเลื่อน, Ctrl/Cmd+Z ย้อนกลับ
  document.addEventListener("keydown", (e) => {
    if ($("#modal").classList.contains("on")) {
      if (e.key === "Escape") closeM();
      return;
    }
    if (e.target.matches("input")) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undo();
      return;
    }
    const it = state.items[state.sel];
    if (!it) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      act("del");
    } else if (e.key === "+" || e.key === "=") act("lg");
    else if (e.key === "-") act("sm");
    else if (e.key === "r" || e.key === "R") act(e.shiftKey ? "rl" : "rr");
    else if (e.key === "f" || e.key === "F") act("flip");
    else if (e.key === "Escape") {
      state.sel = -1;
      render();
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      commit();
      const d = e.shiftKey ? 30 : 8;
      if (e.key === "ArrowLeft") it.x -= d;
      if (e.key === "ArrowRight") it.x += d;
      if (e.key === "ArrowUp") it.y -= d;
      if (e.key === "ArrowDown") it.y += d;
      render();
    }
  });

  /* ---------- เริ่มต้นหน้า ---------- */
  // อ่านสถานะที่บันทึกไว้อย่างปลอดภัย (รองรับข้อมูลจากเวอร์ชันเก่า)
  function load(src) {
    if (!src || typeof src !== "object" || !Array.isArray(src.items)) return null;
    const d = defaultState(),
      s = { ...d, ...src };
    if (!RATIOS[s.ratio]) s.ratio = d.ratio;
    if (s.tree !== "custom" && !TREES[s.tree]) s.tree = d.tree;
    if (s.bg !== "custom" && !BGS[s.bg]) s.bg = d.bg;
    if (!FONTS[s.font]) s.font = "Mali";
    ["tcol", "pot", "bgc"].forEach((k) => {
      if (!isHex(s[k])) s[k] = d[k];
    });
    if (s.txtc && !isHex(s.txtc)) s.txtc = "";
    if (src.moon === undefined) s.moon = !!(BGS[s.bg] || {}).mo;
    if (src.dots === undefined) s.dots = !!(BGS[s.bg] || {}).dt;
    ["tsize", "twide", "snowAmt", "tsz", "tx", "ty"].forEach((k) => {
      s[k] = +s[k];
      if (!isFinite(s[k])) s[k] = d[k];
    });
    s.photos =
      src.photos && typeof src.photos === "object"
        ? Object.fromEntries(
            Object.entries(src.photos).filter(
              ([, v]) => typeof v === "string" && v.startsWith("data:image/"),
            ),
          )
        : {};
    s.items = src.items.filter(
      (i) => i && TYPE_INFO[i.t] && isFinite(i.x) && isFinite(i.y) && (i.t !== "polaroid" || s.photos[i.p]),
    );
    s.sel = -1;
    return s;
  }
  // window.claude มีเฉพาะตอนเปิดใน Claude; บนเว็บทั่วไปส่วนนี้จะถูกข้ามไปเอง
  function start(d) {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("xmas-tree-v1") || "null");
    } catch (e) {}
    state = load(d) || load(saved) || defaultState();
    $("#sd").innerHTML = DEFS;
    $("#cTree").value = state.tcol;
    $("#cBg").value = state.bgc;
    $("#cPot").value = state.pot;
    $("#cTxt").value = state.txtc || "#ffffff";
    render();
    try {
      window.claude?.hot?.snapshot?.(() => state);
    } catch (e) {}
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
    (async () => {
      try {
        if (window.claude && window.claude.use) downloads = await window.claude.use("downloads");
      } catch (e) {
        downloads = null;
      }
    })();
  }
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
})();
