const REEL_ROOT = STATIC_ROOT + "threadcast/reel-hd/";

function characterReel(scene, site, onAmbient) {
  const canvas = scene.querySelector(".knit-motion");
  const context = canvas.getContext("2d");
  const tracks = {};
  const sheets = new Map();
  const sheetLimit = matchMedia("(pointer: coarse)").matches ? 7 : 10;
  let manifest, setup, visible = false, frame = 0;
  let phase = "idle", started = 0, pointer = 0, lastPointer = 0, lastPaint = null;
  let gaze = null, ambient = null, nextAmbient = 0;

  function requestSheet(track, index) {
    const file = track?.sheets[index];
    if (!file) return null;
    const cached = sheets.get(file);
    if (cached) {
      sheets.delete(file);
      sheets.set(file, cached);
      return cached.ready ? cached.image : null;
    }
    const image = new Image();
    const entry = { image, ready:false };
    sheets.set(file, entry);
    image.src = REEL_ROOT + file;
    image.decode().then(() => {
      entry.ready = true;
      const ready = [...sheets].filter(([, tile]) => tile.ready);
      for (const [key] of ready.slice(0, Math.max(0, ready.length - sheetLimit))) sheets.delete(key);
    }).catch(() => sheets.delete(file));
    return null;
  }

  function warm(track, first, last) {
    if (!track) return;
    const capacity = manifest.columns * manifest.rows;
    const end = Math.min(track.sheets.length - 1, Math.floor(last / capacity));
    for (let index = Math.floor(first / capacity); index <= end; index++) {
      requestSheet(track, index);
    }
  }

  function activate() {
    if (!setup && !REDUCED.matches && context) {
      setup = fetch(REEL_ROOT + "manifest.json", { cache:"no-cache" })
        .then(response => {
          if (!response.ok) throw new Error("Animation unavailable");
          return response.json();
        })
        .then(asset => {
          manifest = asset;
          canvas.width = asset.width;
          canvas.height = asset.height;
          context.imageSmoothingQuality = "high";
          tracks.idle = asset.idle;
          tracks.reveal = asset.reveal;
          const { center, left, right } = asset.idle.look;
          warm(tracks.idle, center, center);
          warm(tracks.idle, Math.min(left, right), Math.max(left, right));
          if (asset.reveal) warm(tracks.reveal, asset.reveal.knit[0], asset.reveal.knit[0] + 4);
          if (phase === "knitting") warmKnitting();
        })
        .then(kick)
        .catch(() => { setup = null; });
    }
  }

  function paint(name, index) {
    const track = tracks[name];
    if (!track) return;
    const selected = Math.min(track.frames - 1, Math.max(0, Math.round(index)));
    const key = `${name}-${selected}`;
    if (lastPaint === key && scene.classList.contains("has-motion")) return;
    const { width, height, columns, rows } = manifest;
    const count = columns * rows;
    const cell = selected % count;
    const sheet = Math.floor(selected / count);
    const image = requestSheet(track, sheet);
    const nextSheet = sheet + (name === "idle" && pointer < 0 && !ambient ? -1 : 1);
    if (cell === 1 || !image) requestSheet(track, nextSheet);
    if (!image) return;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, (cell % columns) * width, Math.floor(cell / columns) * height,
      width, height, 0, 0, width, height);
    lastPaint = key;
    scene.classList.add("has-motion");
  }

  function drawIdle(now) {
    const track = tracks.idle;
    if (!track) return;
    const { look } = track;
    const pressed = now - lastPointer < 1850;
    if (!nextAmbient) nextAmbient = now + 2350;
    if (!pressed && !ambient && now > nextAmbient) {
      const range = track.ambient[Math.floor(Math.random() * track.ambient.length)];
      if (range) {
        ambient = { start:now, range };
        onAmbient();
      }
    }
    if (ambient && !pressed) {
      const index = ambient.range[0] + (now - ambient.start) * manifest.fps / 1000;
      if (index <= ambient.range[1]) {
        paint("idle", index);
        gaze = index;
        return;
      }
      ambient = null;
      gaze = look.center;
      nextAmbient = now + 3400 + Math.random() * 2800;
    }
    if (pressed && ambient) {
      ambient = null;
      gaze = look.center;
      nextAmbient = now + 2800;
    }
    const to = !pressed ? look.center
      : pointer < 0 ? look.center + (look.center - look.left) * pointer
      : look.center + (look.right - look.center) * pointer;
    gaze = gaze === null ? to : gaze + (to - gaze) * .145;
    paint("idle", gaze);
  }

  function draw(now) {
    frame = 0;
    if (!visible || !site.isConnected || REDUCED.matches || !manifest || phase === "done") return;
    if (phase === "idle") drawIdle(now);
    const clip = tracks.reveal;
    if (clip && phase === "knitting") {
      const [first,last] = clip.knit;
      const span = Math.max(1,last-first);
      const tick = Math.max(0,(now-started)*manifest.fps/1000) % (span*2);
      paint("reveal", first + (tick <= span ? tick : span * 2 - tick));
    }
    if (clip && phase === "lifting") {
      const [first,last] = clip.lift;
      paint("reveal", Math.min(last,first + (now-started)*manifest.fps/1000));
    }
    frame = requestAnimationFrame(draw);
  }

  function kick() {
    if (!frame && visible && manifest && !REDUCED.matches) frame = requestAnimationFrame(draw);
  }

  function warmKnitting() {
    const clip = tracks.reveal;
    if (!clip) return;
    const [begin,end] = clip.knit;
    warm(clip, begin, begin + 8);
    warm(clip, end - 3, end + 4);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!site.isConnected) { observer.disconnect(); return; }
      visible = entry.isIntersecting;
      if (visible) { activate(); kick(); }
    }, { rootMargin:"230px" });
    observer.observe(scene);
  } else {
    visible = true;
    activate();
  }
  site.addEventListener("pointermove", event => {
    if (!visible || event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width === 0) return;
    pointer = Math.min(1,Math.max(-1,2 * (event.clientX - bounds.left) / bounds.width - 1));
    lastPointer = performance.now();
  }, { passive:true });
  REDUCED.addEventListener("change", () => {
    if (REDUCED.matches) scene.classList.remove("has-motion");
    else if (visible) { activate(); kick(); }
  });
  return {
    reset() {
      phase = "idle";
      scene.classList.remove("is-lifting");
      gaze = null;
      ambient = null;
      nextAmbient = performance.now() + 2350;
      kick();
    },
    knit() {
      if (!tracks.reveal) scene.classList.remove("has-motion");
      phase = "knitting";
      started = performance.now();
      warmKnitting();
      kick();
    },
    lift() {
      const clip = tracks.reveal;
      if (REDUCED.matches || !visible || !clip) return 0;
      phase = "lifting";
      scene.classList.add("is-lifting");
      started = performance.now();
      kick();
      const [first,last] = clip.lift;
      warm(clip, first, first + 12);
      return (last-first+1) * 1000 / manifest.fps;
    },
    finish() {
      phase = "done";
      scene.classList.remove("is-lifting");
    },
  };
}
