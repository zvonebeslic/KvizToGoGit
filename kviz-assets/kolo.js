// Native touch scrolling handles inertia. Desktop also supports drag, arrows and keyboard.
(() => {
  const wheel = document.querySelector(".kt-wheel");
  if (!wheel) return;
  const track = wheel.querySelector(".kt-track");
  const tiles = [...track.querySelectorAll(".kt-choice")];
  // Keep jumps within this exact page, including its query string and clean URL.
  for (const tile of tiles) {
    if (tile.hash.startsWith("#izbor-")) tile.href = location.pathname + location.search + tile.hash;
  }
  const colors = tiles.map(tile => getComputedStyle(tile).getPropertyValue("--ink"));
  const prev = wheel.querySelector(".kt-prev");
  const next = wheel.querySelector(".kt-next-choice");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = index => Math.max(0, Math.min(index, tiles.length - 1));
  let current = tiles.findIndex(tile => tile.hasAttribute("data-start"));
  let stride = 0;
  let frame;
  let drag;
  let moved = false;

  function draw() {
    frame = 0;
    const x = track.scrollLeft;
    current = clamp(Math.round(x / stride));
    prev.disabled = current === 0;
    next.disabled = current === tiles.length - 1;
    wheel.style.setProperty("--offset", "calc(50% - " + x + "px)");
    wheel.style.setProperty("--arc", colors[current]);
    tiles.forEach((tile, i) => {
      const distance = Math.max(-2, Math.min(2, i - x / stride));
      const d = Math.abs(distance);
      tile.classList.toggle("is-current", i === current);
      tile.classList.toggle("is-left", i < current);
      tile.style.setProperty("--scale", 1 - d * .087);
      tile.style.setProperty("--rise", d * 4 + "px");
      tile.style.setProperty("--yaw", -distance * 18 + "deg");
      tile.style.setProperty("--opacity", 1 - d * .26);
    });
  }

  function moveTo(index, instant = false) {
    const left = clamp(index) * stride;
    track.scrollTo({left, behavior: instant || reduced.matches ? "instant" : "smooth"});
  }
  function measure() {
    stride = (track.scrollWidth - track.clientWidth) / (tiles.length - 1);
    if (!stride) return;
    moveTo(current, true);
    draw();
  }

  track.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(draw);
  }, {passive:true});
  prev.addEventListener("click", () => moveTo(current - 1));
  next.addEventListener("click", () => moveTo(current + 1));
  track.addEventListener("keydown", event => {
    const index = tiles.indexOf(event.target);
    const targets = {ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:tiles.length - 1};
    if (index < 0 || !(event.key in targets)) return;
    event.preventDefault();
    const target = clamp(targets[event.key]);
    tiles[target].focus({preventScroll:true});
    moveTo(target, event.key === "Home" || event.key === "End");
  });
  track.addEventListener("focusin", event => {
    const index = tiles.indexOf(event.target);
    if (index >= 0 && event.target.matches(":focus-visible")) moveTo(index);
  });

  track.addEventListener("dragstart", event => event.preventDefault());
  track.addEventListener("pointerdown", event => {
    moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = {id:event.pointerId, x:event.clientX, start:track.scrollLeft};
  });
  track.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) < 5 && !moved) return;
    if (!moved) {
      moved = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add("is-dragging");
    }
    track.scrollLeft = drag.start - dx;
  });
  function stopDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    drag = null;
    if (!moved) return;
    const target = Math.round(track.scrollLeft / stride);
    track.classList.remove("is-dragging");
    moveTo(target);
  }
  window.addEventListener("pointerup", stopDrag);
  window.addEventListener("pointercancel", stopDrag);
  track.addEventListener("click", event => {
    if (moved && event.detail) event.preventDefault();
  }, true);

  wheel.classList.add("kt-ready");
  measure();
  if (window.ResizeObserver) new ResizeObserver(measure).observe(track);
  else window.addEventListener("resize", measure);
})();
