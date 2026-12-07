// The console's look, the layout DM-automation tools have settled on: a gray canvas, a
// 215px sidebar that folds to a 64px icon rail, a 60px title bar, white panels and hairline rules, no shadows. The Inbox
// keeps Instagram's own web-DM look (IG's blue-purple bubbles, the system font). Follows the system theme; My Profile
// overrides it per browser (localStorage).

const PATHS: Record<string, string> = {
  dashboard: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8.5 16.5v-4M12 16.5v-9M15.5 16.5v-6"/>',
  inbox: '<path d="M22 3 9.2 10.1"/><path d="M11.7 20.3 22 3H2l7.2 7.1z"/>',
  automations: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  settings:
    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="M22 3 9.2 10.1"/><path d="M11.7 20.3 22 3H2l7.2 7.1z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v2M15 13v2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  click: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>',
  flag: '<path d="M4 22V4h13l-2 4 2 4H4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  comment: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  star: '<path d="m12 2 3 7 7 .6-5.3 4.7L18.2 22 12 18.3 5.8 22l1.5-7.7L2 9.6 9 9z"/>',
  hourglass: '<path d="M6 2h12M6 22h12M7 2v4l5 6-5 6v4M17 2v4l-5 6 5 6v4"/>',
  megaphone: '<path d="M3 11v3l13 5V6zM16 9a3 3 0 0 1 0 6"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
  sparkles: '<path d="m11 4 1.8 4.7L17.5 10.5l-4.7 1.8L11 17l-1.8-4.7L4.5 10.5l4.7-1.8z"/><path d="M19 15v5M16.5 17.5h5"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10h7M8.5 13.5h4.5"/>',
  fold: '<path d="M4 5v14"/><path d="m13 7-5 5 5 5"/><path d="M8 12h12"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4"/><path d="M12 17.5h.01"/>',
  up: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  down: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  flow: '<rect x="3" y="9" width="6" height="6" rx="1.5"/><rect x="15" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 12h3M12 7v10M12 7h3M12 17h3"/>',
  shapes: '<path d="M12 3.5 8.5 9h7z"/><rect x="4" y="13" width="6.5" height="6.5" rx="1"/><circle cx="17" cy="16.2" r="3.3"/>',
};

export function icon(name: keyof typeof PATHS | string, size = 16, stroke = 2): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] ?? ""}</svg>`;
}

// Stage colors, one per brain.ts stage.
export const STAGE_COLOR: Record<string, string> = {
  opener: "#8e8e8e",
  lead: "#3797f0",
  qualify: "#6a5fe0",
  pitch: "#a35ad8",
  link_sent: "#f0a12e",
  joined: "#2fb85a",
  closed: "#8e8e8e",
};

// --canvas = the page and the sidebar, --panel = what sits on it, --bg = the Inbox's own panes. --pri in light mode is
// deep enough for white button text and for links on the canvas (5:1); --mut clears 4.5:1 on the canvas too.
// creatorgoblin: moss paper, gold as the only jewelry. --pri stays link-safe; buttons use --glow / --onpri
// so gold never sits under white type. --mut stays above 4.5:1 on --canvas.
const DARK = `--bg:#0e120f;--ink:#f3f6ef;--mut:#a8b5aa;--line:#2a332c;--hover:#1a211c;--sel:#243028;--soft:#243028;--field:#121815;--elev:#121815;
--canvas:#101612;--panel:#171e19;--navon:#2a382e;--navhov:#1e2822;--up:#7dce6a;--down:#ff6b6b;--series2:#8c9a8e;
--btn2:#2a332c;--track:#3a463d;--out:#d6f25c;--pri:#d6f25c;--link:#e7f7c4;--glow:#d6f25c;--onpri:#14210a;--red:#ff5a4a;--green:#7dce6a;--amber:#e6b15c;color-scheme:dark`;
const LIGHT = `--bg:#f7f6f1;--ink:#17211a;--mut:#5c6b60;--line:#ddd8cc;--hover:#efece3;--sel:#e7f3d4;--soft:#efece3;--field:#fffdf8;--elev:#fffdf8;
--canvas:#f3f1ea;--panel:#fffdf8;--navon:#e4efc8;--navhov:#e8e4d8;--up:#1a7f37;--down:#c62828;--series2:#6d7a70;
--btn2:#e7e2d6;--track:#d9d3c6;--out:#146c3a;--pri:#146c3a;--link:#0f4d28;--glow:#146c3a;--onpri:#f7f6f1;--red:#c62828;--green:#1a7f37;--amber:#8a5a00;color-scheme:light`;

const CHEV = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238e8e8e' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

const GOBLIN_MARK = (fill: string) => `<g transform="translate(0 1024) scale(.1 -.1)" fill="${fill}" stroke="none"><path d="M5423 9210 c-317 -83 -598 -312 -729 -595 -57 -124 -69 -183 -68 -341 l0 -140 -85 -13 c-269 -41 -604 -156 -867 -297 -571 -305 -998 -833 -1178 -1455 -31 -109 -70 -292 -78 -371 -3 -26 -3 -26 -83 33 -90 67 -239 156 -364 219 -283 141 -662 267 -964 320 -460 79 -487 17 -207 -475 62 -110 198 -364 300 -565 196 -384 276 -523 380 -661 90 -119 238 -268 353 -355 115 -87 307 -185 417 -213 l75 -19 -5 -69 c-10 -135 -4 -327 14 -416 69 -354 280 -704 627 -1042 312 -304 631 -538 1358 -1000 359 -228 586 -304 866 -292 299 14 494 105 1125 522 1010 668 1476 1192 1601 1801 23 116 31 309 16 434 l-7 65 74 17 c197 45 425 186 612 380 193 200 296 361 532 828 87 173 211 409 276 523 164 291 209 386 214 456 4 50 1 58 -23 81 -25 23 -33 25 -128 24 -119 -2 -247 -22 -441 -70 -439 -109 -845 -288 -1114 -491 -46 -35 -85 -63 -86 -63 -2 0 -6 28 -10 63 -33 296 -191 720 -374 997 -410 624 -1094 1024 -1902 1113 l-115 13 -42 73 c-65 114 -86 210 -80 356 3 93 10 136 29 190 44 124 105 229 197 340 47 56 49 67 21 95 -24 24 -44 24 -137 0z m-104 -221 c-149 -249 -169 -514 -55 -754 75 -157 169 -261 293 -321 50 -25 56 -26 71 -11 15 15 12 20 -36 64 -29 27 -52 51 -52 54 0 13 274 -36 430 -78 294 -79 635 -246 869 -428 428 -330 726 -804 844 -1345 27 -119 57 -334 57 -400 0 -70 20 -67 86 12 166 199 517 399 975 553 267 91 709 174 709 135 0 -22 -62 -144 -170 -335 -62 -110 -197 -364 -299 -565 -188 -368 -262 -497 -365 -633 -172 -228 -388 -403 -603 -487 -122 -48 -193 -61 -193 -36 0 51 -95 206 -126 206 -20 0 -18 -34 11 -152 44 -183 58 -308 52 -463 -10 -210 -45 -348 -142 -550 -177 -368 -496 -705 -1061 -1117 -237 -173 -768 -514 -951 -610 -234 -124 -442 -166 -659 -134 -248 36 -360 93 -954 479 -545 354 -863 606 -1134 897 -137 147 -248 305 -330 469 -170 336 -197 639 -95 1043 30 121 29 148 -5 135 -22 -9 -80 -102 -102 -164 -22 -63 -30 -65 -142 -27 -228 76 -446 236 -625 458 -139 174 -220 311 -437 745 -72 146 -193 373 -267 505 -127 225 -173 315 -173 337 0 27 221 -4 447 -61 577 -147 1070 -404 1270 -662 41 -54 41 -55 68 177 99 867 636 1576 1445 1908 193 79 446 149 657 182 l41 6 33 -63 c45 -84 148 -191 180 -186 13 1 25 10 27 19 1 8 -22 55 -53 104 -30 49 -67 125 -82 169 -25 73 -27 95 -27 226 -1 134 2 151 27 220 15 41 46 106 69 144 52 88 191 233 277 291 70 46 218 124 238 125 6 0 -11 -36 -38 -81z"/><path d="M3764 6595 c-81 -18 -146 -52 -236 -123 -71 -57 -168 -170 -168 -197 0 -7 7 -18 15 -25 12 -10 32 -2 112 43 136 78 221 108 320 114 108 7 206 -23 363 -112 119 -67 144 -75 154 -50 10 27 -12 63 -86 141 -166 175 -321 244 -474 209z"/><path d="M6323 6595 c-114 -31 -254 -129 -349 -243 -86 -104 -67 -153 35 -93 95 54 254 128 303 140 124 29 231 7 406 -84 142 -75 162 -79 162 -34 0 27 -15 47 -92 124 -107 106 -203 167 -298 189 -78 19 -99 19 -167 1z"/><path d="M1255 6070 c-9 -14 -11 -12 115 -87 262 -155 441 -294 613 -473 64 -67 117 -125 117 -129 0 -3 -18 -7 -40 -7 -53 -2 -100 -31 -128 -80 -20 -34 -22 -50 -19 -121 4 -99 42 -184 111 -253 63 -61 76 -44 31 41 -96 182 -78 327 41 322 25 -1 56 -9 70 -18 36 -23 86 -96 155 -227 45 -86 67 -118 80 -118 30 0 33 43 9 122 -110 362 -539 793 -984 987 -104 45 -160 59 -171 41z"/><path d="M8885 6056 c-451 -174 -930 -637 -1044 -1010 -25 -80 -26 -109 -7 -125 20 -17 37 4 96 117 60 116 116 199 151 224 15 12 45 20 72 21 39 2 51 -3 73 -25 54 -54 38 -189 -38 -312 -41 -68 -24 -81 36 -26 116 107 156 309 80 400 -28 32 -103 65 -134 57 -17 -4 -18 -3 -8 16 6 12 72 83 147 158 155 154 325 285 523 403 146 87 170 104 162 117 -9 15 -45 9 -109 -15z"/><path d="M3735 5936 c-461 -90 -738 -593 -580 -1057 85 -249 276 -429 532 -501 99 -27 257 -30 353 -4 452 118 688 622 509 1088 -130 336 -478 539 -814 474z m315 -116 c278 -90 469 -366 470 -678 0 -118 -24 -222 -77 -331 -84 -175 -249 -308 -429 -346 -151 -32 -308 -10 -447 62 -102 53 -230 182 -280 284 -123 250 -98 556 64 771 98 131 255 227 419 258 69 13 207 3 280 -20z"/><path d="M3920 5529 c-48 -13 -110 -41 -110 -49 0 -4 17 -14 38 -22 22 -8 52 -32 68 -53 26 -34 29 -46 29 -109 0 -59 -4 -77 -24 -105 -68 -95 -219 -87 -282 15 -12 20 -25 32 -30 27 -4 -4 -13 -40 -19 -79 -29 -186 73 -374 248 -457 60 -29 77 -32 157 -32 80 0 97 3 156 31 161 77 249 223 249 415 0 168 -82 313 -213 380 -87 45 -188 59 -267 38z"/><path d="M6295 5944 c-211 -34 -401 -158 -518 -337 -102 -155 -140 -284 -139 -472 0 -89 6 -141 21 -200 75 -285 285 -495 559 -562 89 -21 248 -21 332 0 109 28 238 98 319 173 177 164 261 358 261 604 0 255 -105 487 -285 633 -71 57 -195 120 -280 142 -62 17 -217 27 -270 19z m257 -120 c164 -48 330 -189 406 -344 130 -265 98 -574 -82 -792 -136 -163 -322 -246 -531 -235 -286 14 -523 215 -601 507 -26 99 -24 273 4 373 77 269 280 461 538 507 64 11 200 3 266 -16z"/><path d="M6187 5529 c-20 -5 -56 -18 -79 -30 l-41 -21 53 -26 c72 -36 103 -92 98 -173 -3 -37 -12 -66 -28 -88 -26 -37 -90 -70 -135 -71 -47 0 -117 40 -145 84 l-25 38 -13 -43 c-9 -29 -12 -77 -9 -137 4 -82 9 -101 41 -166 45 -91 109 -156 195 -199 60 -29 74 -32 161 -32 82 0 103 4 153 27 70 33 164 121 200 186 72 133 74 310 5 445 -27 53 -100 131 -153 162 -82 47 -190 65 -278 44z"/><path d="M4941 4778 c-40 -89 -110 -177 -198 -250 -231 -192 -297 -263 -328 -357 -13 -39 -14 -58 -6 -89 28 -101 234 -212 479 -258 166 -31 348 -4 340 50 -3 19 -11 22 -113 28 -250 17 -527 107 -588 190 -20 27 -20 28 -1 70 19 43 104 133 295 313 103 97 149 169 170 264 11 54 6 101 -12 101 -5 0 -23 -28 -38 -62z"/><path d="M5584 4206 c-112 -49 -94 -207 25 -223 75 -10 141 45 141 119 0 36 -37 88 -75 104 -42 17 -51 17 -91 0z m74 -72 c41 -29 23 -84 -28 -84 -32 0 -50 17 -50 46 0 20 32 54 50 54 3 0 16 -7 28 -16z"/><path d="M3434 4069 c-110 -18 -206 -85 -249 -174 -21 -45 -27 -136 -8 -142 6 -2 30 22 52 55 22 33 54 71 72 86 l31 27 42 -58 c23 -32 52 -85 65 -118 34 -87 133 -275 198 -374 249 -384 601 -671 977 -796 196 -65 286 -79 521 -79 178 0 226 4 311 22 316 68 598 221 842 457 230 221 379 442 517 764 19 46 52 106 71 133 l36 48 30 -22 c17 -11 48 -49 70 -82 22 -34 45 -61 51 -61 22 0 20 80 -4 135 -46 106 -170 184 -294 184 -102 0 -144 -43 -62 -64 79 -20 121 -36 124 -47 6 -18 -169 -176 -268 -241 -442 -295 -1170 -438 -1813 -356 -465 59 -864 204 -1144 416 -83 63 -197 176 -188 185 2 2 41 16 87 31 45 15 84 32 86 39 9 27 -73 44 -153 32z m262 -470 c81 -49 235 -127 308 -154 57 -22 60 -24 72 -71 40 -156 135 -368 181 -404 27 -21 46 -18 81 14 25 22 136 167 191 248 17 26 35 49 39 52 4 2 30 0 57 -5 145 -27 376 -41 580 -36 178 5 381 24 461 42 16 3 29 -9 64 -63 112 -172 191 -262 231 -262 50 0 107 104 183 330 l45 135 88 36 c131 53 239 111 373 198 21 14 17 3 -28 -83 -167 -312 -408 -577 -679 -745 -113 -70 -185 -104 -304 -146 -581 -203 -1191 -54 -1649 405 -133 132 -271 319 -366 495 -48 89 -48 90 -19 70 17 -10 57 -36 91 -56z m635 -256 c103 -25 148 -41 145 -49 -6 -15 -128 -186 -163 -227 l-23 -29 -34 74 c-57 124 -109 281 -91 274 9 -3 83 -22 166 -43z m1759 35 c0 -28 -99 -286 -126 -329 -3 -6 -19 7 -36 28 -47 59 -161 224 -157 227 2 2 62 18 133 35 70 18 138 36 150 41 30 12 36 12 36 -2z"/></g>`;
export const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1em" height="1em" id="goblinchat-mark" aria-hidden="true">${GOBLIN_MARK("currentColor")}</svg>`;
// Same drawing as production. Gold on moss so the tab matches the studio.
export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" id="goblinchat-mark"><rect width="1024" height="1024" rx="180" fill="#142118"/>${GOBLIN_MARK("#d6f25c")}</svg>`;
export const FAVICON = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(FAVICON_SVG)}">`;

export const HEAD = `${FAVICON}<script>var inFrame=false;try{inFrame=window.top!==window.self}catch(e){}if(/[?&]embed=1(?:&|$)/.test(location.search)||inFrame)document.documentElement.classList.add("cg-embed");try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t;if(localStorage.getItem("nav")==="min")document.documentElement.classList.add("nav-min")}catch(e){}
try{document.cookie="tz="+new Date().getTimezoneOffset()+";path=/;max-age=31536000;samesite=lax"}catch(e){}
function setTheme(t){var d=document.documentElement;if(t)d.dataset.theme=t;else delete d.dataset.theme;try{t?localStorage.setItem("theme",t):localStorage.removeItem("theme")}catch(e){}
document.querySelectorAll("[data-theme-btn]").forEach(function(b){b.setAttribute("aria-pressed",String((b.dataset.themeBtn||"")===(t||"")))})}
function flipTheme(){var d=document.documentElement;setTheme((d.dataset.theme?d.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches)?"light":"dark")}
function foldNav(b){var min=document.documentElement.classList.toggle("nav-min");try{localStorage.setItem("nav",min?"min":"max")}catch(e){}
b.setAttribute("aria-expanded",String(!min));b.setAttribute("aria-label",min?"Expand navigation":"Collapse navigation");b.title=min?"Expand":"Collapse"}
function info(){var b=document.querySelector(".ib");if(b)b.classList.toggle("swap")}
function grow(t){t.style.height="auto";t.style.height=Math.min(t.scrollHeight,160)+"px"}
function fmtTimes(root){var n=new Date();root.querySelectorAll("time[data-t]").forEach(function(el){var d=new Date(+el.dataset.t),o={hour:"numeric",minute:"2-digit"};
if(d.toDateString()!==n.toDateString()){if(n-d<6*864e5)o.weekday="short";else{o.month="short";o.day="numeric";if(d.getFullYear()!==n.getFullYear())o.year="numeric"}
if(el.hasAttribute("data-day"))o=o.weekday?{weekday:"long"}:{month:o.month,day:o.day,year:o.year}}
el.textContent=d.toLocaleString([],o)})}
document.addEventListener("DOMContentLoaded",function(){fmtTimes(document);var m=document.querySelector(".msgs");if(m)m.scrollTop=m.scrollHeight;
var f=document.querySelector(".fold button");if(f&&document.documentElement.classList.contains("nav-min")){f.setAttribute("aria-expanded","false");f.setAttribute("aria-label","Expand navigation");f.title="Expand"}
var th="";try{th=localStorage.getItem("theme")||""}catch(e){}document.querySelectorAll("[data-theme-btn]").forEach(function(b){b.setAttribute("aria-pressed",String((b.dataset.themeBtn||"")===th))})})</script>
<style>
:root{${LIGHT}}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${DARK}}}
:root[data-theme=dark]{${DARK}}
*{box-sizing:border-box}
html{background:var(--canvas)}
body{margin:0;background:var(--canvas);color:var(--ink);font:14px/18px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;
  --rail:215px;--ease:cubic-bezier(.29,.01,0,1.04)}
html.nav-min body{--rail:64px}
a{color:var(--pri);text-decoration:none}
a:hover{opacity:.85}
svg{flex:none}
[hidden]{display:none!important}
::selection{background:color-mix(in srgb,var(--pri) 24%,transparent)}
:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ---------- sidebar: 215px, folds to a 64px icon rail. Everything in it is centered on x=32, so folding moves nothing ---------- */
.side{position:fixed;top:0;bottom:0;left:0;width:var(--rail);background:var(--canvas);border-right:1px solid var(--line);display:flex;flex-direction:column;overflow:hidden;z-index:5;transition:width .3s var(--ease)}
.brand{display:flex;align-items:center;gap:10px;height:60px;padding:0 20px;border-bottom:1px solid var(--line);font-size:19px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;flex:none;color:var(--ink);opacity:1}
.brand:hover{opacity:1}
.logo{width:24px;height:24px;display:grid;place-items:center;flex:none;color:var(--glow)}
.logo svg{width:24px;height:24px;display:block}
.studio{display:flex;align-items:center;gap:8px;height:32px;margin:8px 12px 0;padding:0 10px;border-radius:8px;color:var(--onpri);background:var(--glow);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.studio:hover{opacity:1;filter:brightness(1.05)}
html.nav-min .studio span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.side .who{display:flex;align-items:center;gap:10px;height:64px;padding:0 18px;border-bottom:1px solid var(--line);white-space:nowrap;flex:none;color:var(--ink);font-size:13px;line-height:18px;min-width:0;opacity:1}
.side .who .av{width:28px;height:28px;font-size:12px}
.side .who .l{overflow:hidden;text-overflow:ellipsis;min-width:0}
.side .who small{display:block;color:var(--mut);font-size:12px;line-height:16px}
.side nav,.side .foot{display:flex;flex-direction:column;padding:8px;flex:none}
.side .foot{border-top:1px solid var(--line)}
.nv{display:flex;align-items:center;gap:12px;height:48px;padding:0 12px;border-radius:10px;color:var(--mut);font-size:14px;line-height:20px;white-space:nowrap;opacity:1;transition:background-color .15s,color .15s}
.nv:hover{background:var(--navhov);color:var(--ink);opacity:1}
.nv.on{background:var(--navon);color:var(--ink)}
.nv .av{width:24px;height:24px;font-size:11px}
button.nv{width:100%;margin:0;border:0;background:none;font:inherit;font-size:14px;line-height:20px;font-weight:400;text-align:left;cursor:pointer}
/* the light / dark toggle names the mode it switches to: moon + "Dark mode" in light, sun + "Light mode" in dark */
.th-d{display:contents}.th-l{display:none}
:root[data-theme=dark] .th-d{display:none}:root[data-theme=dark] .th-l{display:contents}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .th-d{display:none}:root:not([data-theme=light]) .th-l{display:contents}}
.side .l{transition:opacity .2s}
html.nav-min .side .l{opacity:0}
.side .gap{flex:1;min-height:8px}
.fold{height:64px;display:flex;align-items:center;padding:0 14px;flex:none}
.fold button{display:grid;place-items:center;width:36px;height:36px;margin:0;padding:0;border-radius:6px;background:none;color:var(--ink);transition:background-color .15s}
.fold button:hover{background:var(--navhov)}
.fold svg{transition:transform .3s var(--ease)}
html.nav-min .fold svg{transform:scaleX(-1)}

/* ---------- title bar + content ---------- */
main{margin-left:var(--rail);min-height:100vh;transition:margin-left .3s var(--ease)}
.tb{position:sticky;top:0;z-index:4;display:flex;align-items:center;justify-content:space-between;gap:16px;height:60px;padding:0 40px;background:var(--canvas);border-bottom:1px solid var(--line)}
.tb h1{font-size:22px;line-height:28px;font-weight:700;letter-spacing:-.01em;white-space:nowrap}
.tb-r{display:flex;align-items:center;gap:8px;min-width:0}
.tb-r button{margin:0}
.tb .me{display:none;opacity:1}.tb .me .av{width:30px;height:30px;font-size:12px}
.p-inbox .tb,main:has(.fe) .tb{display:none}
.wrap{max-width:1280px;margin:0 auto;padding:28px 40px 64px}
.m-settings .wrap,.m-profile .wrap,.m-help .wrap{max-width:760px}
.m-ai .wrap{max-width:1000px}
.m-inbox .wrap{max-width:none;padding:0}
h1{font-size:24px;line-height:30px;font-weight:700;margin:0;letter-spacing:-.01em}
h2{font-size:16px;line-height:20px;font-weight:600;margin:0}
.sub{color:var(--mut);margin:4px 0 0}
@media (prefers-reduced-motion:reduce){.side,main,.fold svg,.side .l,.nv{transition:none}}

/* ---------- shared bits ---------- */
.card{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:20px 24px;margin:0 0 16px}
.card>b:first-child,.card h2{font-size:16px;font-weight:600;margin:0}
.head{margin-bottom:8px}.head small{color:var(--mut)}
.tag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--amber);color:#000}.tag.flag{background:var(--red);color:#fff}
.thread{display:flex;flex-direction:column;gap:2px;margin:10px 0}
.note{color:var(--mut);font-size:12px;line-height:16px;margin-bottom:8px}
textarea,input,select{width:100%;font:inherit;font-size:14px;line-height:18px;padding:10px 12px;border-radius:8px;border:1px solid var(--line);background:var(--field);color:var(--ink);margin-bottom:10px}
textarea:focus,input:focus,select:focus{outline:none;border-color:var(--mut)}
select{appearance:none;-webkit-appearance:none;background-image:${CHEV};background-repeat:no-repeat;background-position:right 10px center;padding-right:30px;cursor:pointer}
input[type=checkbox]{width:auto}
button{font:inherit;font-size:14px;font-weight:600;line-height:18px;margin:8px 8px 0 0;padding:7px 16px;border-radius:8px;border:0;background:var(--glow);color:var(--onpri);cursor:pointer}
button:hover{background:color-mix(in srgb,var(--glow) 88%,#000)}
button.ghost{background:var(--btn2);color:var(--ink)}
button.ghost:hover{filter:brightness(.95);background:var(--btn2)}
button:disabled{opacity:.5;cursor:default}
label{display:block;font-size:12px;font-weight:600;color:var(--mut);margin:6px 0 6px}
.row{display:flex;justify-content:space-between;gap:12px;align-items:center;border-top:1px solid var(--line);padding:14px 0}
.card>.row:first-of-type,.card>b+.row{border-top:0}
.off{opacity:.5}.st{font-size:12px;color:var(--mut);white-space:nowrap}.st.sent{color:var(--green)}.st.failed{color:var(--red)}
.acct{display:flex;gap:12px;align-items:center;padding:2px 0}.acct img{width:44px;height:44px;border-radius:50%}.acct small{color:var(--mut)}
.badge{display:inline-flex;align-items:center;border-radius:999px;color:#fff;font-size:11px;font-weight:600;padding:0 8px;line-height:18px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:600;color:var(--ink);background:var(--soft);line-height:16px}
.chip button{margin:0;padding:0 0 0 2px;background:none;color:var(--mut);font-size:15px;line-height:1;font-weight:400}
.chip button:hover{background:none;color:var(--ink)}
.empty{padding:16px 0;color:var(--mut)}

/* avatars: real Instagram pictures sit on top of the initial */
.av{position:relative;overflow:hidden;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:600;font-size:17px;flex:none}
.av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.av.lg{width:96px;height:96px;font-size:36px}
.av.xs{width:28px;height:28px;font-size:12px}
.av.grp{background:var(--soft);color:var(--ink)}.av.grp svg{width:50%;height:50%}

/* ---------- metrics: the KPI band, panels, charts, tables ---------- */
.meta{display:flex;flex-wrap:wrap;gap:4px 20px;align-items:baseline;margin:0 0 16px;color:var(--mut);font-size:14px;line-height:20px}
.meta b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.meta .cmp{margin-left:auto;font-size:13px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;background:var(--panel);overflow:hidden}
.seg a,.seg button{margin:0;padding:7px 12px;font-size:13px;line-height:18px;font-weight:600;color:var(--mut);background:none;border-radius:0;opacity:1;border-left:1px solid var(--line);white-space:nowrap}
.seg a:first-child,.seg button:first-child{border-left:0}
.seg a:hover,.seg button:hover{color:var(--ink);background:var(--hover);opacity:1}
.seg a.on,.seg button[aria-pressed=true]{background:var(--navon);color:var(--ink)}
.seg .n{display:none}
.stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:8px;overflow:hidden;margin:0 0 16px}
.stat{background:var(--panel);padding:16px 20px 18px;min-width:0}
.stat .lbl{color:var(--mut);font-size:13px;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat b{display:block;font-size:26px;line-height:32px;font-weight:600;margin:6px 0 4px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.stat small{display:block;color:var(--mut);font-size:12px;line-height:16px}.stat small svg{vertical-align:-2px;margin-right:2px}
.stat small.up{color:var(--up)}.stat small.down{color:var(--down)}
.cols{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px;margin:0 0 16px}
.cols>.card{margin:0;min-width:0;display:flex;flex-direction:column}
.ph{display:flex;justify-content:space-between;align-items:baseline;gap:8px 16px;flex-wrap:wrap;margin:0 0 18px}
.ph h2{font-size:15px;line-height:20px}
.ph p{font-size:13px;color:var(--mut);margin:2px 0 0}
.ph>a{font-size:13px;font-weight:600;white-space:nowrap}
.lgd{display:flex;gap:18px;font-size:13px;color:var(--mut);white-space:nowrap}
.lgd i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}
.lgd b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums;margin-left:4px}
.lc{flex:1;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:minmax(220px,1fr) auto;gap:8px 10px;font-size:12px;line-height:12px;color:var(--mut);font-variant-numeric:tabular-nums}
.lc-y{display:flex;flex-direction:column;justify-content:space-between;text-align:right;margin:-6px 0}
.lc-plot{position:relative;touch-action:pan-y;cursor:crosshair;min-width:0}
.lc-plot svg{display:block;width:100%;height:100%;overflow:visible}
.lc-plot .gr{stroke:var(--line);stroke-width:1}
.lc-x{grid-column:2;display:flex;justify-content:space-between;white-space:nowrap}
.lc-guide{position:absolute;top:0;bottom:0;width:1px;background:var(--mut);pointer-events:none}
.lc-tip{position:absolute;top:8px;transform:translateX(-50%);background:var(--ink);color:var(--panel);border-radius:6px;padding:8px 10px;font-size:12px;line-height:18px;white-space:nowrap;pointer-events:none;z-index:2;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.lc-tip b{display:block;font-weight:600}
.lc-tip span{display:flex;align-items:center;gap:6px}
.lc-tip i{width:8px;height:8px;border-radius:2px}
.lc-tip em{font-style:normal;margin-left:auto;padding-left:14px;font-weight:600}
.lc-none{position:absolute;inset:0;display:grid;place-items:center;color:var(--mut);font-size:13px;line-height:18px;text-align:center;padding:0 24px}
.fb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:baseline;padding:12px 0;border-top:1px solid var(--line)}
.fb:first-of-type{border-top:0;padding-top:0}.fb:last-of-type{padding-bottom:0}
.fb-l{font-size:13px}
.fb-n{font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums;text-align:right}.fb-n b{color:var(--ink);font-weight:600;margin-right:8px}
.fb-t{grid-column:1/-1;height:8px;border-radius:4px;background:var(--soft);overflow:hidden}
.fb-t i{display:block;height:100%;border-radius:4px;background:var(--pri)}
.fb.sec .fb-t i{background:var(--series2)}
.tbl{width:100%;border-collapse:collapse;font-size:13px;line-height:18px}
.tbl th{text-align:left;font-size:12px;font-weight:600;color:var(--mut);padding:0 12px 10px 0;white-space:nowrap;border-bottom:1px solid var(--line)}
.tbl td{padding:12px 12px 12px 0;border-bottom:1px solid var(--line);vertical-align:middle}
.tbl tr:last-child td{border-bottom:0;padding-bottom:0}
.tbl .r{text-align:right;font-variant-numeric:tabular-nums;padding-right:0;padding-left:12px;white-space:nowrap}
.tbl a.nm{display:block;color:var(--ink);font-weight:600;opacity:1}.tbl a.nm:hover{color:var(--pri)}
.tbl small{color:var(--mut);display:block;font-size:12px;line-height:16px;margin-top:2px}
.tbl td:first-child{max-width:0;width:100%}.tbl td:first-child>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.none{color:var(--mut);font-size:13px;line-height:20px;padding:8px 0}
.none a{font-weight:600}
.ch{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.ch p{color:var(--mut);margin:4px 0 0;font-size:13px}
.ch>a{font-weight:600;white-space:nowrap;font-size:13px}
.flush>.ch{padding-bottom:8px}.ch>div[style]{white-space:nowrap}
.big{font-size:16px;font-weight:600}.amber{color:var(--mut);font-size:13px}
.li{display:flex;align-items:center;gap:12px;padding:10px 12px;margin:0 -12px;border-radius:8px;color:inherit;opacity:1}
a.li:hover{background:var(--hover);opacity:1}
.li .grow{flex:1;min-width:0}.li .grow div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.li .t{font-weight:600}.li .s{color:var(--mut);font-size:13px;margin-top:2px}
.li>svg{color:var(--mut)}
.ig{width:44px;height:44px;border-radius:50%;background:var(--soft);display:grid;place-items:center}
.foot-note{color:var(--mut);font-size:12px;margin:16px 0 0}
.pipe{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-top:20px;text-align:center}
.pipe .lbl{color:var(--mut);font-size:12px}.pipe .n{font-size:22px;line-height:28px;font-weight:600;margin:2px 0 8px;font-variant-numeric:tabular-nums}
.pipe .ic{display:none}
.pipe .pct{display:inline-block;padding:3px 10px;border-radius:999px;border:1px solid;font-size:12px;font-weight:600}
.aisw{display:flex;align-items:center;justify-content:space-between;gap:20px}
.aisw form{margin:0}
.aisw button{display:flex;align-items:center;gap:10px;margin:0;padding:8px 12px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--ink);white-space:nowrap}
.aisw button:hover{background:var(--hover)}
.aisw button:disabled{opacity:.55;cursor:default}.aisw button:disabled:hover{background:var(--panel)}

/* ---------- contacts: tags on the left, the list on the right ---------- */
.ct{display:grid;grid-template-columns:220px minmax(0,1fr);gap:32px;align-items:start}
.ct-side h3{font-size:14px;line-height:20px;font-weight:600;margin:0 0 8px}
.ct-side a{display:flex;justify-content:space-between;gap:8px;padding:6px 8px;margin:0 -8px;border-radius:6px;color:var(--ink);font-size:13px;line-height:18px;opacity:1}
.ct-side a span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ct-side a:hover{background:var(--navhov);opacity:1}.ct-side a.on{background:var(--navon)}
.ct-side a span:last-child{color:var(--mut);font-variant-numeric:tabular-nums}
.ct-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;color:var(--mut);font-size:13px}
.ct-bar form{margin:0;flex:0 1 320px}
.ct-bar .srch{margin:0}
.ct-bar .srch input{background:var(--panel);border:1px solid var(--line);border-radius:8px;font-size:14px;padding:8px 12px 8px 36px}
.ct-bar .srch svg{left:12px;top:10px}
.ct-tbl{background:var(--panel);border:1px solid var(--line);border-radius:8px;overflow:hidden}
.ct-h,.ct-row{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1.4fr) 130px 130px;gap:16px;align-items:center;padding:10px 20px}
.ct-h{font-size:12px;font-weight:600;color:var(--mut);padding:12px 20px;border-bottom:1px solid var(--line)}
.ct-row{color:var(--ink);opacity:1;border-top:1px solid var(--line);font-size:13px;line-height:18px}
.ct-h+.ct-row{border-top:0}
.ct-row:hover{background:var(--hover);opacity:1}
.ct-row .nm{display:flex;align-items:center;gap:12px;min-width:0}
.ct-row .nm .av{width:36px;height:36px;font-size:14px}
.ct-row .nm div{min-width:0}.ct-row .nm b,.ct-row .nm small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ct-row .nm b{font-weight:600}.ct-row small{color:var(--mut);font-size:12px;line-height:16px}
.ct-row .chips{flex-wrap:nowrap;overflow:hidden}.ct-row .chip{padding:2px 8px;font-weight:500;white-space:nowrap}
.ct-row .when{color:var(--mut);font-variant-numeric:tabular-nums;white-space:nowrap}
.ct-tbl .none{padding:28px 20px}
.ct .pager{padding:16px 0}

/* ---------- help ---------- */
.qa{border-top:1px solid var(--line);padding:14px 0}
.qa:first-of-type{border-top:0;padding-top:0}.qa:last-of-type{padding-bottom:0}
.qa h3{font-size:14px;line-height:20px;font-weight:600;margin:0 0 4px}
.qa p{margin:0;color:var(--mut);font-size:14px;line-height:21px;max-width:68ch}

/* ---------- inbox: list | thread | details ---------- */
.ib{display:grid;grid-template-columns:397px minmax(0,1fr) 340px;height:100vh;height:100dvh}
html:has(.ib),body:has(.ib){height:100%;overflow:hidden}
.convs,.msgs,.sd-b{overscroll-behavior:contain}
.ib:not(.open){grid-template-columns:397px minmax(0,1fr)}
.ib:not(.open) .ib-side,.ib.swap .ib-side{display:none}
.ib.open.swap{grid-template-columns:397px minmax(0,1fr)}
.pane{position:relative;display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden;background:var(--bg)}
.ib-list{border-right:1px solid var(--line)}
/* the three panes' headers are 60px, so their rules continue the sidebar's and the title bar's */
.lh{padding:0 24px}
.lh h1{font-size:22px;line-height:59px;height:60px;margin:0 -24px 6px;padding:0 24px;border-bottom:1px solid var(--line)}
.tabs{display:flex;border-bottom:1px solid var(--line);margin:0 -24px}
.tabs a{flex:1;text-align:center;padding:14px 0 13px;color:var(--mut);font-weight:600;font-size:14px;border-bottom:1px solid transparent;margin-bottom:-1px;opacity:1}
.tabs a:hover{color:var(--ink)}
.tabs a.on{color:var(--ink);border-color:var(--ink)}
.srch{position:relative;margin:16px 0 0}.srch svg{position:absolute;left:14px;top:12px;color:var(--mut)}
.srch input{margin:0;padding:10px 16px 10px 40px;border:0;border-radius:999px;background:var(--soft);font-size:15px}
.srch input::placeholder{color:var(--mut)}
.count{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:16px 0 8px;font-weight:700;font-size:15px}
.count .fl{display:flex;gap:4px;font-weight:600}
.count select,.count form{margin:0;width:auto}
.count select{border:0;background-color:transparent;color:var(--mut);font-size:13px;font-weight:600;padding:4px 22px 4px 8px;background-position:right 4px center;border-radius:6px;max-width:120px}
.count select:hover{color:var(--ink);background-color:var(--hover)}
.convs{position:relative;overflow-y:auto;flex:1;padding-bottom:8px}
.conv{display:flex;align-items:center;gap:12px;padding:8px 24px;color:inherit;opacity:1}
.conv:hover{background:var(--hover);opacity:1}.conv.on{background:var(--sel)}
.conv .avw{position:relative;flex:none}
.conv .av{width:56px;height:56px;font-size:22px}
.wo{position:absolute;right:1px;bottom:1px;width:14px;height:14px;border-radius:50%;background:var(--green);border:3px solid var(--bg)}
.conv.on .wo{border-color:var(--sel)}
.conv .grow{flex:1;min-width:0}
.conv .top1{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.conv .top1 b{font-weight:400;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stg{font-size:11px;font-weight:600;white-space:nowrap;flex:none}
.conv .prev{display:flex;color:var(--mut);font-size:12px;line-height:16px;margin-top:3px;white-space:nowrap;min-width:0}
.conv .prev .txt{overflow:hidden;text-overflow:ellipsis;min-width:0}
.conv .prev .when:before{content:"·";margin:0 4px}
.conv .prev .when{flex:none}
.conv.unread .top1 b,.conv.unread .prev{font-weight:600;color:var(--ink)}
.conv.unread .prev .when{font-weight:400;color:var(--mut)}
.ud{width:8px;height:8px;border-radius:50%;background:var(--pri);flex:none}
.ai{flex:none;font-weight:600}
.ai:after{content:"·";margin:0 4px;color:var(--mut);font-weight:400}
.ai.paused{color:var(--amber)}.ai.flagged{color:var(--red)}.ai.closed{color:var(--mut)}
.pager{display:flex;justify-content:space-between;padding:16px 24px}
.pager a{background:var(--btn2);color:var(--ink);padding:7px 16px;border-radius:8px;font-weight:600}
.placeholder{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--mut);text-align:center;padding:24px}
.placeholder .ring{width:96px;height:96px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;color:var(--ink);margin-bottom:12px}
.placeholder b{color:var(--ink);font-size:20px;line-height:25px;font-weight:400}

/* thread */
.th-head{display:flex;align-items:center;gap:12px;height:60px;padding:0 16px 0 16px;border-bottom:1px solid var(--line);flex:none}
.th-head .who{display:flex;gap:12px;align-items:center;min-width:0;flex:1;color:inherit;cursor:pointer;opacity:1}
.th-head .who b{font-size:16px;line-height:20px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.th-head .who small{color:var(--mut);font-size:12px}
.th-head form{margin:0}
.ibtn{display:grid;place-items:center;width:40px;height:40px;margin:0;padding:0;border-radius:50%;background:none;color:var(--ink)}
.ibtn:hover{background:var(--hover)}
.back{display:none;color:var(--ink);margin-left:-8px}
.aitog{display:inline-flex;align-items:center;gap:8px;background:none;color:var(--ink);margin:0;padding:6px 10px;font-size:13px;font-weight:600;border-radius:999px;white-space:nowrap}
.aitog:hover{background:var(--hover)}
.err{color:var(--red);font-size:13px;padding:10px 20px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--red) 8%,transparent)}
.msgs{flex:1;overflow-y:auto;padding:20px 20px 12px;display:flex;flex-direction:column;gap:2px}
.msgs time{align-self:center;font-size:12px;color:var(--mut);margin:16px 0 10px}
.msgs time:first-child{margin-top:4px}
.m{max-width:min(560px,70%);padding:8px 12px;border-radius:22px;white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:20px}
.m.lead{align-self:flex-start;background:var(--soft);color:var(--ink);margin-left:36px;position:relative}
.m.bot{align-self:flex-end;background:var(--out);color:#fff}
.m.bot+.m.bot{border-top-right-radius:4px}.m.bot:has(+.m.bot){border-bottom-right-radius:4px}
.m.lead+.m.lead{border-top-left-radius:4px}.m.lead:has(+.m.lead){border-bottom-left-radius:4px}
.m.lead+.m.bot,.m.bot+.m.lead{margin-top:8px}
.m .av{position:absolute;left:-36px;bottom:0}
.gs{align-self:flex-start;margin:8px 0 2px 48px;font-size:12px;color:var(--mut)}
.m.lead a,.m.bot a{color:inherit;text-decoration:underline}
/* Instagram's message box, measured on instagram.com/direct (2026-10-29): 44px pill, 1px border, 22px radius, 11px
   side padding; 32px emoji button; 15/18 text that grows to 160px then scrolls; a 52x34 #4a5df9 send pill that only
   shows once there's text; "Replying to" bar with a top divider above it. */
.compose{padding:16px;flex:none;position:relative}
.cbox{display:flex;align-items:flex-end;min-height:44px;border:1px solid var(--track);border-radius:22px;padding:0 11px;margin:0}
.cbox .c-emo{display:grid;place-items:center;width:32px;height:32px;margin:6px 0;padding:0;border:0;border-radius:50%;background:none;color:var(--ink);flex:none;cursor:pointer}
.cbox textarea{flex:1;min-width:0;margin:13px 6px;padding:0;border:0;border-radius:0;background:none;color:var(--ink);font-size:15px;line-height:18px;height:18px;max-height:160px;resize:none;overflow-y:auto}
.cbox textarea::placeholder{color:var(--mut)}
.cbox textarea:focus{outline:none}
.cbox textarea:disabled{cursor:not-allowed}
.cbox .c-send{display:grid;place-items:center;width:52px;height:34px;margin:5px 0 5px 6px;padding:0;border:0;border-radius:20px;background:#4a5df9;color:#fff;flex:none;cursor:pointer}
.cbox .c-send:hover{background:#3b4ee8;color:#fff}
.cbox textarea:placeholder-shown~.c-send{display:none}
.compose .note{margin:8px 4px 0;text-align:center}

/* details panel */
.ib-side{border-left:1px solid var(--line)}
.sd-h{display:flex;align-items:center;justify-content:space-between;height:60px;padding:0 12px 0 24px;border-bottom:1px solid var(--line);flex:none;font-size:16px;font-weight:700}
.sd-b{overflow-y:auto;flex:1}
.sd-who{display:flex;flex-direction:column;align-items:center;gap:4px;padding:28px 24px 24px;text-align:center;border-bottom:1px solid var(--line)}
.sd-who .av{margin-bottom:10px}
.sd-who b{font-size:16px}
.sd-who .stg{margin-top:8px}
.sd{padding:16px 24px;border-bottom:1px solid var(--line)}
.sd:last-child{border:0}
.sd h4{margin:0 0 10px;font-size:12px;font-weight:600;color:var(--mut)}
.kv{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:5px 0}
.mem{display:flex;align-items:center;gap:10px;padding:4px 0;font-size:14px;color:var(--ink);text-decoration:none}
.kv span:first-child{color:var(--mut)}.kv span:last-child{text-align:right}
.kv.blk{flex-direction:column;gap:4px}.kv.blk span:last-child{text-align:left;line-height:19px}
.sd .chips form{display:contents}
.addtag{display:inline-flex;align-items:center;gap:4px;border:1px dashed var(--line);border-radius:999px;padding:0 10px;color:var(--mut)}
.addtag input{width:72px;margin:0;padding:5px 0;border:0;background:none;font-size:12px}

/* ---------- settings ---------- */
.sec .ch{justify-content:flex-start;align-items:center;gap:12px;margin-bottom:8px}
.sec .ic{color:var(--ink);display:grid}
.opt{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:16px 0;border-top:1px solid var(--line)}
.sec .ch+.opt{border-top:0}
.opt a{font-weight:600;white-space:nowrap}.opt .t{font-weight:600;display:flex;align-items:center;gap:6px}.opt .d{color:var(--mut);font-size:13px;margin-top:4px;line-height:17px}
.opt.hl{display:block}
.pill{display:inline-block;font-size:11px;font-weight:600;color:var(--pri);background:color-mix(in srgb,var(--pri) 12%,transparent);border-radius:6px;padding:1px 6px;margin-left:2px}
.inl{display:flex;gap:8px;align-items:center;margin-top:12px;color:var(--mut)}.inl input{width:80px;margin:0}.inl select{width:auto;margin:0}
.switch{position:relative;display:inline-block;width:44px;height:26px;flex:none;margin:0}
.switch input{position:absolute;opacity:0;width:0;height:0;margin:0}
.switch span{position:absolute;inset:0;background:var(--track);border-radius:13px;transition:.2s;cursor:pointer}
.switch span:before{content:"";position:absolute;width:22px;height:22px;left:2px;top:2px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.switch input:checked+span{background:var(--ink)}.switch input:checked+span:before{transform:translateX(18px);background:var(--bg)}
.tog{position:relative;width:36px;height:22px;border-radius:11px;background:var(--track);flex:none;transition:.2s}
.tog:before{content:"";position:absolute;width:18px;height:18px;left:2px;top:2px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 2px rgba(0,0,0,.25)}
.tog.on{background:var(--green)}.tog.on:before{transform:translateX(14px)}
.aitog .tog.on{background:var(--pri)}.aitog .tog.idle{opacity:.4}
.two{display:grid;grid-template-columns:1fr auto;gap:8px}

/* ---------- narrower screens ---------- */
@media (max-width:1263px){
  body,html.nav-min body{--rail:64px}
  .side .l{opacity:0}.fold{display:none}
  .stats{grid-template-columns:repeat(3,minmax(0,1fr))}
  .cols{grid-template-columns:minmax(0,1fr)}
  .ct{grid-template-columns:minmax(0,1fr);gap:20px}
  .ct-side{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ct-side h3{margin:0 8px 0 0}
  .ct-side a{margin:0;border:1px solid var(--line);background:var(--panel);border-radius:999px;padding:4px 10px}
  .ib,.ib:not(.open),.ib.open.swap{grid-template-columns:360px minmax(0,1fr)}
  .ib-side{display:none}
  .ib.open.swap .ib-side{display:flex;grid-column:2;grid-row:1}
  .ib.swap .ib-thread{display:none}
}
@media (max-width:767px){
  body,html.nav-min body{--rail:0px}
  .side{top:auto;right:0;width:auto;height:calc(52px + env(safe-area-inset-bottom));flex-direction:row;align-items:center;padding:0 4px env(safe-area-inset-bottom);border-right:0;border-top:1px solid var(--line);background:var(--panel);transition:none}
  .brand,.side .who,.side .gap,.fold,.side .foot{display:none}
  .side nav{flex-direction:row;flex:1;justify-content:space-around;padding:0}
  .nv{height:44px;padding:0 10px}.nv .l{display:none}
  main{padding-bottom:calc(56px + env(safe-area-inset-bottom));transition:none}
  .tb{height:52px;padding:0 16px}.tb h1{font-size:18px;line-height:24px}
  .tb .me{display:block}
  .wrap{padding:16px 16px 48px}
  .card{padding:16px}
  .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .stat{padding:12px 14px 14px}.stat b{font-size:22px;line-height:28px}
  .lc{grid-template-rows:minmax(180px,1fr) auto}
  .lc-x span:nth-child(even){visibility:hidden}
  .seg .w,.tbl .wide{display:none}.seg .n{display:inline}
  .tb-r{gap:10px}
  .ct-h{display:none}
  .ct-row{grid-template-columns:minmax(0,1fr) auto;padding:10px 14px}
  .ct-row .chips,.ct-row .when.first{display:none}
  .ib,.ib:not(.open),.ib.open.swap{grid-template-columns:minmax(0,1fr);height:calc(100dvh - 52px - env(safe-area-inset-bottom))}
  .ib.open .ib-list{display:none}
  .ib:not(.open) .ib-thread{display:none}
  .ib.open.swap .ib-side{grid-column:1}
  body:has(.ib.open){padding:0}
  body:has(.ib.open) .side{display:none}
  body:has(.ib.open) main{padding-bottom:0}
  body:has(.ib.open) .ib{height:100dvh}
  .lh{padding:0 16px}.lh h1{margin:0 -16px 4px;padding:0 16px;height:52px;line-height:51px;font-size:18px}.tabs{margin:0 -16px}
  .conv{padding:8px 16px}
  .back{display:grid}
  .th-head{height:60px;padding:0 8px 0 12px;gap:8px}
  .th-head .av{width:36px;height:36px;font-size:15px}
  .aitog .lbl{display:none}
  .msgs{padding:16px 12px 8px}
  .m{max-width:80%}
  .compose{padding:10px}
  .sd-h{height:60px}
  .pipe{grid-template-columns:repeat(3,1fr);row-gap:18px}
}
/* creatorgoblin shell embeds these pages and draws the navigation itself. */
html.cg-embed{--rail:0px}
html.cg-embed .side{display:none!important}
html.cg-embed main{margin-left:0!important;padding-bottom:0!important}
html.cg-embed .tb{display:none!important}
html.cg-embed .wrap{padding:16px 20px 40px}
html.cg-embed .m-inbox .wrap,html.cg-embed .m-automations .wrap:has(.fe){padding:0}
html.cg-embed .ib{height:100dvh}
</style>`;
