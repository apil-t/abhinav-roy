"use strict";

const cases = {
  flexport: {
    company: "Flexport · Distributed systems",
    title: "Logistics search at Flexport",
    sections: [
      ["The challenge", "Search across Flexport’s omnichannel platform needed to move from Algolia to OpenSearch while keeping changing logistics records in sync."],
      ["My contribution", "I led the migration and built the logistics search service. I designed change data capture pipelines with Maxwell to stream record changes, then used the search service to transform and index those updates in OpenSearch."],
      ["The result", "The platform gained a logistics search service backed by OpenSearch, with a continuous path from source data changes to the search index."]
    ]
  },
  google: {
    company: "Google Docs · Performance engineering",
    title: "Faster encrypted file imports",
    sections: [
      ["The challenge", "Opening large, client-side encrypted Office files in Google Docs put conversion work on the main thread. I profiled the full client import flow to find where time was being spent."],
      ["My contribution", "I designed and implemented chunked conversion and moved encrypted file loading onto a worker thread. I also set up benchmarks to measure the effect of changes across the import flow."],
      ["The result", "The team reported around 50% improvement for p99 files and lower conversion latencies. The work received a bronze medal in Google’s Perfy awards."]
    ]
  }
};

const caseDialog = document.querySelector("#case-dialog");
for (const button of document.querySelectorAll("[data-case]")) {
  button.addEventListener("click", () => {
    const item = cases[button.dataset.case];
    document.querySelector("#case-org").textContent = item.company;
    document.querySelector("#case-title").textContent = item.title;
    const content = document.querySelector("#case-content");
    content.replaceChildren();
    for (const [heading, body] of item.sections) {
      const h = document.createElement("h3");
      h.textContent = heading;
      const p = document.createElement("p");
      p.textContent = body;
      content.append(h, p);
    }
    caseDialog.showModal();
  });
}
document.querySelector("#close-case").addEventListener("click", () => caseDialog.close());
caseDialog.addEventListener("click", event => {
  if (event.target !== caseDialog) return;
  const bounds = caseDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) caseDialog.close();
});

function startParticleStudy() {
  const canvas = document.querySelector("#particles");
  const context = canvas.getContext("2d");
  if (!context) return;
  const motion = document.querySelector("#motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const points = [];

  // Sweep a tube along a trefoil. The tangent and a radial vector define each ring.
  function center(t) {
    const radius = 1.42 + 0.56 * Math.cos(3 * t);
    return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.86 * Math.sin(3 * t)];
  }
  const unit = v => {
    const length = Math.hypot(...v);
    return v.map(component => component / length);
  };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  for (let ring = 0; ring < 240; ring++) {
    const t = tau * ring / 240;
    const c = center(t);
    const next = center(t + 0.001);
    const tangent = unit(next.map((v, i) => v - c[i]));
    const axis = unit(cross(tangent, [0,0,1]));
    const normal = cross(tangent, axis);
    for (let dot = 0; dot < 46; dot++) {
      const angle = tau * (dot + ring / 240 * 3) / 46;
      const n = axis.map((v, i) => v * Math.cos(angle) + normal[i] * Math.sin(angle));
      const [x,y,z] = c.map((v,i) => v + n[i] * 0.39);
      points.push({x,y,z,nx:n[0],ny:n[1],nz:n[2]});
    }
  }
  const colors = Array.from({length:64}, (_, i) => {
    const v = i / 63;
    return 'rgb(' + [31 + 193*v, 73 + 177*v, 51 + 154*v].map(Math.round).join(',') + ')';
  });
  let width = 0, height = 0;
  let yaw = -0.15, pitch = 0.77, roll = -0.35;
  let paused = preference.matches, visible = false, frame = 0, previous = 0;
  let drag = null;
  function draw() {
    context.clearRect(0, 0, width, height);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const scale = Math.min(width / 5.35, height / 4.34);
    const pointSize = Math.max(0.9, Math.min(1.85, scale / 64));
    for (const p of points) {
      const x = p.x * cy - p.z * sy;
      const depth = p.x * sy + p.z * cy;
      const y = p.y * cx - depth * sx;
      const z = p.y * sx + depth * cx;
      const nx = p.nx * cy - p.nz * sy;
      const nd = p.nx * sy + p.nz * cy;
      const ny = p.ny * cx - nd * sx;
      const nz = p.ny * sx + nd * cx;
      if (nz < -0.12) continue;
      const light = Math.max(0, -nx * 0.38 - ny * 0.53 + nz * 0.73);
      const fog = Math.max(0.22, Math.min(1, 0.65 + z * 0.23));
      const intensity = (0.25 + light * 0.75) * fog;
      const perspective = scale * 8 / (8 - z * 0.4);
      context.fillStyle = colors[Math.min(63, Math.floor(intensity * 63))];
      const size = pointSize * (0.68 + 0.48 * intensity);
      context.fillRect(width / 2 + (x * cr - y * sr) * perspective,
                       height / 2 + (x * sr + y * cr) * perspective, size, size);
    }
  }
  function animate(now) {
    frame = 0;
    if (paused || !visible || document.hidden || drag) return;
    if (now - previous >= 32) {
      yaw += Math.min(now - previous, 60) * 0.00011;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    previous = performance.now();
    frame = requestAnimationFrame(animate);
    const label = paused ? "Play animation" : "Pause animation";
    motion.setAttribute("aria-label", label);
    motion.title = label;
    motion.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  preference.addEventListener("change", () => { paused = preference.matches; refresh(); });
  motion.addEventListener("click", () => { paused = !paused; refresh(); });
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {x:event.clientX, y:event.clientY, id:event.pointerId};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    yaw += (event.clientX - drag.x) * 0.009;
    pitch -= (event.clientY - drag.y) * 0.009;
    drag.x = event.clientX;
    drag.y = event.clientY;
    draw();
  });
  canvas.addEventListener("lostpointercapture", () => { drag = null; refresh(); });
  canvas.addEventListener("keydown", event => {
    const turns = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
    if (!(event.key in turns)) return;
    event.preventDefault();
    yaw += turns[event.key][0] * 0.12;
    pitch += turns[event.key][1] * 0.12;
    draw();
  });
}
startParticleStudy();
