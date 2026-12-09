/* One board, one kitchen. The shop photo is drawn with object-fit: cover; board corners are given as fractions of that
   photo and mapped to the screen through the same cover math (including object-position), then through the camera's
   zoom about the board's centre. The kitchen sits behind a clip-path polygon that starts as the board's top face and
   opens to the full stage. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const shop = hero && hero.querySelector("[data-shop]");
  if (!shop) return;
  const stage = hero.querySelector(".hero__stage"), portal = hero.querySelector("[data-portal]");
  const shopImg = shop.querySelector("img");
  const caps = [...hero.querySelectorAll("[data-caps] li")];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ramp = (p, a, z) => clamp((p - a) / (z - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const mix = (a, z, t) => a + (z - a) * t;
  const IA = 2000 / 1500;
  const BOARD = [[0.477, 0.433], [0.823, 0.419], [0.849, 0.507], [0.542, 0.535]]; // TL TR BR BL of the board's top face
  let W = 0, H = 0, PX = 0.5, last = -1;
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; PX = parseFloat(getComputedStyle(shopImg).objectPosition) / 100 || 0.5; };
  function toScreen([fx, fy]) {
    const ea = W / H, dw = ea > IA ? W : H * IA, dh = ea > IA ? W / IA : H;
    return [(W - dw) * PX + fx * dw, (H - dh) / 2 + fy * dh];
  }
  function update(p) {
    if (!W) measure();
    const st = stage.style;
    st.setProperty("--p", p.toFixed(4));
    const quad = BOARD.map(toScreen);
    const cx = quad.reduce((s, q) => s + q[0], 0) / 4, cy = quad.reduce((s, q) => s + q[1], 0) / 4;
    const s = 1 + 1.7 * ease(ramp(p, 0.05, 0.6));
    shop.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
    shop.style.transform = `scale(${s.toFixed(4)})`;
    st.setProperty("--sb", (0.82 - 0.3 * ramp(p, 0.3, 0.7)).toFixed(3));
    const o = ease(ramp(p, 0.4, 0.86));
    const FULL = [[-2, -2], [W + 2, -2], [W + 2, H + 2], [-2, H + 2]];
    const pts = quad.map(([x, y], i) => {
      const zx = cx + (x - cx) * s, zy = cy + (y - cy) * s;
      return `${mix(zx, FULL[i][0], o).toFixed(1)}px ${mix(zy, FULL[i][1], o).toFixed(1)}px`;
    });
    const show = ramp(p, 0.16, 0.36);
    portal.style.clipPath = show > 0 ? `polygon(${pts.join(",")})` : "polygon(0 0,0 0,0 0,0 0)";
    portal.style.opacity = show.toFixed(3);
    st.setProperty("--edge", (show * (1 - o)).toFixed(3));
    st.setProperty("--kz", (1.3 - 0.3 * ease(ramp(p, 0.4, 0.95))).toFixed(4));
    const cap = p < 0.18 ? 0 : p < 0.42 ? 1 : p < 0.74 ? 2 : 3;
    if (cap !== last) { last = cap; caps.forEach((li, i) => li.classList.toggle("is-now", i === cap)); }
  }
  window.HERO = { update };
  addEventListener("resize", () => { measure(); update(+stage.style.getPropertyValue("--p") || 0); });
  update(0);
})();
