function drawGlass(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * density;
  canvas.height = height * density;
  const glass = canvas.getContext("2d");
  if (!glass) return;
  glass.scale(density, density);
  glass.lineJoin = "round";

  function drawImpact(center, unit, rotation, opacity) {
    const reach = [[.88,1.3],[1.33,.68],[.98,1.18],[1.19,.76],[.90,1.42],
                   [1.32,.82],[1.01,1.25],[.81,.92],[1.41,.84],[1.13,1.15],
                   [1.26,.69],[.84,1.37],[1.18,.79],[.93,1.1],[1.06,1.27]];
    const spokes = reach.map(([near, far], index) => {
      const angle = index * Math.PI * 2 / reach.length + rotation + .07 * Math.sin(index * 3);
      return [.03 * near,.095 * near,.18 * near,.33 * far,1.12 * far].map((radius, step) => {
        const turn = angle + .075 * Math.sin(index + step * 2);
        return [center[0] + unit * radius * Math.cos(turn),
                center[1] + unit * radius * Math.sin(turn)];
      });
    });
    function crack(points, alpha, lineWidth) {
      glass.beginPath();
      glass.moveTo(...points[0]);
      points.slice(1).forEach(point => glass.lineTo(...point));
      glass.strokeStyle = "rgba(132,221,167," + alpha * opacity + ")";
      glass.lineWidth = lineWidth;
      glass.stroke();
    }
    spokes.forEach((spoke,index) => {
      const origin = [center[0] + unit * .012 * Math.sin(index * 4.1),
                      center[1] + unit * .009 * Math.cos(index * 2.7)];
      crack([origin,...spoke], .33, index % 4 === 0 ? 1.45 : .95);
      crack([origin,spoke[0],spoke[1]],.49,1);
      if (index % 2 === 0) {
        const scatter = [origin[0] + unit * .022 * Math.cos(index + rotation),
                         origin[1] + unit * .018 * Math.sin(index + rotation)];
        crack([scatter,origin,spokes[(index + 2) % spokes.length][0]],.36,.8);
      }
      const next = spokes[(index + 1) % spokes.length];
      [1,2,3].forEach(ring => {
        if ((index + ring) % 4 === 0) return;
        const a = spoke[ring];
        const b = next[ring];
        const bend = [(a[0]+b[0])/2 + unit*.008*Math.sin(index+ring),
                      (a[1]+b[1])/2 + unit*.012*Math.cos(index+ring)];
        crack([a,bend,b], .29,.9);
      });
    });
  }
  const scale = Math.min(width / 1120, height / 680);
  drawImpact([width - 100 * scale, 145 * scale], 660 * scale, 0, 1);
  drawImpact([90 * scale, height - 125 * scale], 490 * scale, .6, .92);
}

for (const frame of document.querySelectorAll("[data-hypno-frame]")) {
  const canvas = frame.querySelector(".hypno-glass");
  const glitchPlane = frame.querySelector(".hypno-glitch-plane");
  const toggle = frame.querySelector("[data-hypno-effects]");
  const glitchMotion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const codePageGlyphs = [..."╫╬╪▒░▓⌐¬ƒµΩΣ╡╢▄▀╞╥■±÷∞Φ╩╦"];
  const randomIndex = length => Math.floor(Math.random() * length);
  const glitchSections = [...frame.querySelectorAll(".hypno-header, .hypno-system, .hypno-metrics > div, .hypno-box")];
  const scrollRegion = frame.querySelector(".hypno-preview");
  let inView = false;
  let timer;

  function running() {
    return inView && !document.hidden && glitchMotion.matches && toggle.getAttribute("aria-pressed") === "true";
  }

  function syncEffects() {
    const active = running();
    frame.classList.toggle("has-crt-effects", active);
    clearTimeout(timer);
    if (active) timer = setTimeout(signalFailure, 260);
    else glitchPlane.replaceChildren();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncEffects();
  });
  visibility.observe(frame);
  const resize = new ResizeObserver(() => {
    drawGlass(canvas);
    glitchPlane.replaceChildren();
  });
  resize.observe(frame);
  scrollRegion.addEventListener("scroll", () => glitchPlane.replaceChildren(), { passive: true });

  toggle.hidden = false;
  toggle.setAttribute("aria-pressed", String(glitchMotion.matches));
  toggle.addEventListener("click", () => {
    const enabled = toggle.getAttribute("aria-pressed") === "true";
    toggle.setAttribute("aria-pressed", String(!enabled));
    syncEffects();
  });
  glitchMotion.addEventListener("change", () => {
    toggle.setAttribute("aria-pressed", String(glitchMotion.matches));
    syncEffects();
  });
  document.addEventListener("visibilitychange", syncEffects);

  function placeGlitch(mark, x, y, width, height, duration) {
    const origin = glitchPlane.getBoundingClientRect();
    Object.assign(mark.style, {
      left: (x - origin.left) + "px", top: (y - origin.top) + "px",
      width: width + "px", height: height + "px"
    });
    glitchPlane.append(mark);
    setTimeout(() => mark.remove(), duration);
  }

  function glitchGlyph(section) {
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return /[A-Za-z0-9]/.test(node.data) &&
          !node.parentElement.closest("[aria-hidden=true], button") ?
          NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const letters = [];
    while (walker.nextNode()) {
      for (const match of walker.currentNode.data.matchAll(/[A-Za-z0-9]/g)) {
        letters.push({node: walker.currentNode, index: match.index});
      }
    }
    if (!letters.length) return;
    const {node, index} = letters[randomIndex(letters.length)];
    const range = document.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    const rect = range.getBoundingClientRect();
    const area = glitchPlane.getBoundingClientRect();
    if (!rect.width || rect.left < area.left || rect.top < Math.max(0, area.top) ||
        rect.bottom > Math.min(innerHeight, area.bottom)) return;
    const target = node.parentElement;
    const style = getComputedStyle(target);
    let ancestor = target;
    let background = getComputedStyle(ancestor).backgroundColor;
    while (ancestor.parentElement && (background === "transparent" || background === "rgba(0, 0, 0, 0)")) {
      ancestor = ancestor.parentElement;
      background = getComputedStyle(ancestor).backgroundColor;
    }

    const glyph = document.createElement("span");
    glyph.className = "hypno-glitch-glyph";
    const first = randomIndex(codePageGlyphs.length);
    glyph.textContent = codePageGlyphs[first];
    Object.assign(glyph.style, {
      color: style.color, backgroundColor: background,
      fontSize: style.fontSize, fontFamily: "ui-monospace, monospace",
      lineHeight: "1"
    });
    placeGlitch(glyph, rect.x, rect.y, rect.width, rect.height, 220 + Math.random() * 180);
    for (const delay of [45, 98, 155]) {
      setTimeout(() => {
        const current = codePageGlyphs.indexOf(glyph.textContent);
        glyph.textContent = codePageGlyphs[(current + 1 + randomIndex(codePageGlyphs.length - 1)) % codePageGlyphs.length];
        glyph.style.transform = "translateX(" + (randomIndex(5) - 2) + "px)";
      }, delay);
    }
  }

  function glitchBand(section) {
    const rect = section.getBoundingClientRect();
    const area = glitchPlane.getBoundingClientRect();
    const top = Math.max(0, area.top, rect.top);
    const bottom = Math.min(innerHeight, area.bottom, rect.bottom);
    const height = 8 + Math.random() * 26;
    const width = Math.min(rect.width, 75 + Math.random() * rect.width);
    const band = document.createElement("span");
    band.className = "hypno-glitch-band";
    placeGlitch(band, rect.left + Math.random() * (rect.width - width),
      top + Math.random() * Math.max(0, bottom - top - height), width, height,
      85 + Math.random() * 220);
  }

  function signalFailure() {
    if (!running()) return;
    let failingHard = false;
    const area = glitchPlane.getBoundingClientRect();
    const visible = glitchSections.filter(section => {
      const rect = section.getBoundingClientRect();
      return rect.bottom > Math.max(0, area.top) && rect.top < Math.min(innerHeight, area.bottom);
    });
    if (visible.length) {
      failingHard = Math.random() < .38;
      const candidates = visible.slice();
      const hits = Math.min(candidates.length, (failingHard ? 4 : 2) + randomIndex(4));
      for (let hit = 0; hit < hits; hit++) {
        const [section] = candidates.splice(randomIndex(candidates.length), 1);
        if (hit === 0 || (failingHard && hit === 2)) glitchBand(section);
        else {
          glitchGlyph(section);
          if (failingHard) setTimeout(() => {
            if (running()) glitchGlyph(section);
          }, 75 + randomIndex(100));
        }
      }
    }
    timer = setTimeout(signalFailure, failingHard ? 140 + Math.random() * 260 : 260 + Math.random() * 790);
  }
}
