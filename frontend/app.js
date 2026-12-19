const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');

function flyYarn(site, origin, target) {
  if (REDUCED.matches) return;
  const start = origin.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const startY = Math.min(innerHeight - 43, Math.max(5, start.top + start.height * .5 - 22));
  for (let index = 0; index < 6; index++) {
    const ball = node("span", "flight yarn-texture");
    ball.setAttribute("aria-hidden", "true");
    ball.style.left = `${start.left + start.width * (.2 + index * .11) - 22}px`;
    ball.style.top = `${startY}px`;
    const dx = end.left - parseFloat(ball.style.left) - 22;
    const dy = end.top - parseFloat(ball.style.top) - 22;
    site.append(ball);
    const animation = ball.animate([
      { transform:"translate(0px,0px) scale(.5)", opacity:0 },
      { transform:`translate(${dx * .45}px,${dy * .46 - (38 + index * 12)}px) rotate(${index * 70 + 160}deg) scale(1)`, opacity:1 },
      { transform:`translate(${dx}px,${dy}px) rotate(${index * 110 + 380}deg) scale(.37)`, opacity:.92 },
      { transform:`translate(${dx}px,${dy}px) scale(.08)`, opacity:0 },
    ], { duration:830 + index * 35, delay:index * 72, easing:"ease-in-out", fill:"both" });
    animation.finished.then(() => ball.remove(), () => ball.remove());
  }
}

function preference(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(`threadcast-${key}`);
    localStorage.setItem(`threadcast-${key}`, value);
  } catch {
    return null;
  }
}

function paintViewport() {
  const color = getComputedStyle(document.documentElement).getPropertyValue("--p-bg").trim();
  document.querySelector('meta[name="theme-color"]').content = color;
  // The native scrollbar gutter can expose the Streamlit iframe's background.
  if (window.frameElement) window.frameElement.style.backgroundColor = color;
}

const MODEL_IDS = ["knn","svr","tree","linear"];

function scatter(canvas, test, key) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const density = Math.min(2, devicePixelRatio || 1);
  canvas.width = width * density;
  canvas.height = height * density;
  const pen = canvas.getContext("2d");
  pen.scale(density,density);
  const style = getComputedStyle(canvas);
  const low = .2, high = 1.15, margin = 12;
  const unit = value => Math.max(0,Math.min(1,(value-low)/(high-low)));
  const x = value => margin + unit(value) * (width-2*margin);
  const y = value => height-margin-unit(value) * (height-2*margin);
  pen.strokeStyle = style.color;
  pen.globalAlpha = .25;
  pen.beginPath();
  pen.moveTo(x(low),y(low));
  pen.lineTo(x(high),y(high));
  pen.stroke();
  pen.globalAlpha = .55;
  pen.fillStyle = key === "knn" ? style.getPropertyValue("--accent").trim() : style.color;
  test.actual.forEach((actual,index) => {
    pen.beginPath();
    pen.arc(x(actual),y(test[key][index]),2,0,Math.PI*2);
    pen.fill();
  });
}

function plotBar(value) {
  const bar = node("i");
  bar.style.setProperty("--w", `${Math.max(0,Math.min(1,value))*100}%`);
  bar.setAttribute("aria-hidden","true");
  return bar;
}

function createApp(site, info) {
  const find = selector => site.querySelector(selector);
  const form = find(".form");
  const submit = find(".predict");
  const workbench = find(".tc-app");
  const scene = find(".scene");
  const status = find(".form-status");
  const score = find(".prediction");
  const resultPanel = find(".tc-result");
  const resultBody = find(".tc-result__body");
  const thoughts = find(".thought");
  const example = find("#field-example");
  const selection = find("#field-model");
  const languageToggle = find(".language-toggle");
  const curtain = find(".language-curtain");
  const rangeNotice = find(".range-notice");
  const resultCaution = find(".result-caution");
  const i18n = localizer(site);
  const controls = createControls(form,info,i18n);
  const menus = createSelectMenus(site);
  const actor = characterReel(scene,site,idleThought);
  const expandedModels = new Set();
  let pending = null, result = null, observed = null, message = null, sequence = 0;
  let tone = "thoughtShift", step = 0, idleTimer = 0, selectedExample = "0";
  let switchingLanguage = false;

  const modelName = key => key === "knn" ? "KNN (k = 10)" : i18n.text(key);
  const pipeline = createForecastPipeline(find("#forecast-pipeline"),i18n,modelName);
  const rangeMessage = keys => `${i18n.text("outsideTraining")} · ${keys.map(key => i18n.field(key)).join(", ")}`;

  function say(key) {
    thoughts.firstElementChild.textContent = i18n.text(key);
    if (tone !== key && !REDUCED.matches) {
      thoughts.animate([{ opacity:.15, translate:"0 5px" },{ opacity:1, translate:"0 0" }],
        { duration:310, easing:"ease-out" });
    }
    tone = key;
  }

  function stepThought() {
    if (!pending && !result) say(["thoughtShift","thoughtPlan","thoughtFloor"][step]);
  }

  function idleThought() {
    if (pending || result) return;
    clearTimeout(idleTimer);
    say(Math.random() < .5 ? "thoughtIdle1" : "thoughtIdle2");
    idleTimer = setTimeout(stepThought,2550);
  }

  function sampleLabel(values) {
    return `${i18n.category("department",values.department)}, ${i18n.field("team").toLocaleLowerCase(i18n.language)} ${values.team} (${i18n.category("day",values.day,true)})`;
  }

  function renderPreview() {
    const samples = info.preview;
    find(".tc-preview-rows").replaceChildren(...samples.map(({ values,value },index) => {
      const row = node("div",index === 0 ? "tc-row is-on" : "tc-row");
      const name = `${i18n.field("team")} ${values.team}, ${i18n.category("department",values.department).toLocaleLowerCase(i18n.language)}`;
      row.append(node("b","",name),node("span","tc-mono",i18n.percent(value,0)));
      return row;
    }));
    const { values,value } = samples[0];
    find(".tc-preview-day").textContent = sampleLabel(values);
    find(".tc-big").textContent = i18n.percent(value,0);
    find(".tc-win__q").textContent = `${i18n.text("targetField")} ${i18n.percent(values.targeted_productivity,0)}, ${i18n.number(values.no_of_workers)} ${i18n.text("people")}`;
    info.presets.forEach(({ values:sample },index) => { example.options[index+1].textContent = sampleLabel(sample); });
    example.value = selectedExample;
  }

  function renderModels() {
    const metrics = info.metrics;
    const maximum = col => Math.max(...MODEL_IDS.map(key => metrics[key][col]));
    find(".tc-models").replaceChildren(...MODEL_IDS.map((key,index) => {
      const article = node("article",key === "knn" ? "tc-model span-3 is-best" : "tc-model span-3");
      const heading = node("h3","",modelName(key));
      heading.id = `model-${key}-heading`;
      article.setAttribute("aria-labelledby", heading.id);
      if (key === "knn") heading.append(node("span","tc-tag",i18n.text("recommended")));
      const description = node("p","",i18n.text(["aboutKnn","aboutSvr","aboutTree","aboutLinear"][index]));
      const chart = node("canvas","tc-scatter");
      chart.dataset.model = key;
      chart.setAttribute("role","img");
      chart.setAttribute("aria-label", `${modelName(key)} · ${i18n.text("metricsCaption")}`);
      const content = node("div");
      const measures = node("div","tc-mrows ui ui-metrics");
      for (const [measurement,label,scale,digits] of [["mae","testMAE",maximum("mae"),4],
        ["rmse","testRMSE",maximum("rmse"),4],["r2","testR2",.5,3],["cv","testCV",.5,3]]) {
        const value = metrics[key][measurement];
        const row = node("div","tc-mrow");
        row.id = `model-${key}-${measurement}`;
        row.classList.toggle("tc-mrow--extra", measurement === "rmse" || measurement === "cv");
        row.append(node("span","",i18n.text(label)),node("b","",i18n.number(value,{ minimumFractionDigits:digits,maximumFractionDigits:digits })),plotBar(value/scale));
        measures.append(row);
      }
      const details = node("button","btn btn--secondary tc-model-details");
      details.type = "button";
      details.setAttribute("aria-controls", `model-${key}-rmse model-${key}-cv`);
      function updateDetails() {
        const expanded = expandedModels.has(key);
        article.classList.toggle("is-expanded", expanded);
        details.setAttribute("aria-expanded", String(expanded));
        details.textContent = i18n.text(expanded ? "hideMetrics" : "showMetrics");
      }
      details.addEventListener("click", () => {
        if (expandedModels.has(key)) expandedModels.delete(key);
        else expandedModels.add(key);
        updateDetails();
      });
      updateDetails();
      content.append(chart,measures,details);
      article.append(heading,description,content);
      return article;
    }));
    drawCharts();
  }

  function drawCharts() {
    requestAnimationFrame(() => {
      for (const chart of site.querySelectorAll(".tc-scatter")) scatter(chart,info.test,chart.dataset.model);
    });
  }

  function renderPipeline() {
    const notes = [["whyTitle","whyText"],["limitTitle","limitText"]].map(([label,copy]) => {
      const block = node("div");
      block.append(node("h3","",i18n.text(label)),node("p","",i18n.text(copy)));
      return block;
    });
    find(".tc-notes").replaceChildren(...notes);
    const list = node("ol");
    PIPELINE.forEach(([label,copy,detail],index) => {
      const li = node("li",index === 4 ? "is-hot" : "");
      const text = node("span");
      text.append(node("strong","",i18n.pair(label)),node("small","",i18n.pair(copy)),
        node("span","tc-mono",Array.isArray(detail) ? i18n.pair(detail) : detail));
      li.append(node("b","",index+1),text);
      list.append(li);
    });
    find(".tc-pipe").replaceChildren(list);
  }

  function resultNumber(value) {
    const formatted = i18n.percent(value);
    const out = find("#score");
    const chunks = new Intl.NumberFormat(i18n.language,{ style:"percent",minimumFractionDigits:1,maximumFractionDigits:1 })
      .formatToParts(value);
    out.replaceChildren(...chunks.filter(part => part.type !== "literal")
      .map(part => part.type === "percentSign" ? node("span","",part.value) : document.createTextNode(part.value)));
    out.setAttribute("aria-label",formatted);
  }

  function renderResult() {
    if (!result) return;
    const key = selection.value;
    const value = result.predictions[key];
    resultNumber(value);
    find("#result-model").textContent = modelName(key);
    resultCaution.hidden = !result.outside.length;
    const lead = node("p","tc-verdict");
    lead.append(`${i18n.text("prediction")}: `,node("em","",i18n.percent(value)));
    const rows = node("div","tc-kv");
    const details = [[i18n.text("targetField"),i18n.percent(result.target,0)],
      [i18n.text("typical"),`± ${i18n.number(info.metrics[key].mae*100,{maximumFractionDigits:1})} ${i18n.text("points")}`]];
    for (const [label,detail] of details) {
      const row = node("div");
      row.append(node("span","",label),node("b","",detail));
      rows.append(row);
    }
    const bars = node("div","tc-bars");
    const barsHeading = node("div","tc-bars-heading");
    pipeline.update(result,key);
    barsHeading.append(node("p","",i18n.text("allForecasts")),pipeline.toggle);
    bars.append(barsHeading);
    for (const name of MODEL_IDS) {
      const row = node("div",name === key ? "tc-bar is-on" : "tc-bar");
      const bar = plotBar(result.predictions[name]/1.2);
      bar.style.setProperty("--t",`${result.target/1.2*100}%`);
      row.append(node("span","",modelName(name)),bar,node("b","",i18n.percent(result.predictions[name],0)));
      bars.append(row);
    }
    bars.append(node("p","tc-hint",i18n.text("targetLine")));
    // a day loaded from the dataset (an example or a row of the Data table) also shows what really happened
    const actual = node("p","tc-actual");
    if (result.observed !== null) {
      const off = i18n.number(Math.abs(value - result.observed)*100,{maximumFractionDigits:1});
      actual.append(`${i18n.text("observed")}: `,node("b","",i18n.percent(result.observed)),
        node("span","",` (${i18n.text("offBy")} ${off} ${i18n.text("points")})`));
    }
    resultBody.replaceChildren(...(result.observed !== null ? [lead,actual,rows] : [lead,rows]));
    if (result.outside.length) {
      const warning = node("p","tc-note range-notice");
      warning.append(node("b","",rangeMessage(result.outside)),i18n.text("trainingCaution"));
      resultBody.append(warning);
    }
    resultBody.append(bars);
    status.textContent = `${i18n.text("prediction")}: ${i18n.percent(value)}`;
  }

  function renderStatus() {
    const otherFields = controls.refreshRanges().filter(field => field.otherStep).map(field => field.key);
    rangeNotice.hidden = !otherFields.length;
    const warning = otherFields.length ? rangeMessage(otherFields) : "";
    if (rangeNotice.textContent !== warning) rangeNotice.textContent = warning;
    menus.refresh();
    submit.firstElementChild.textContent = i18n.text(pending ? "knitting" : "predict");
    if (result) renderResult();
    else status.textContent = message ? i18n.text(message) : "";
    status.classList.toggle("tc-sr",message !== "inputError" && message !== "timeout");
  }

  function setResult(value) {
    result = value;
    score.hidden = !value;
    form.hidden = Boolean(value);
    resultPanel.hidden = !value;
    workbench.classList.toggle("is-result",Boolean(value));
    scene.classList.toggle("is-done",Boolean(value));
    if (value) actor.finish();
    else {
      actor.reset();
      pipeline.update(null);
    }
    renderStatus();
  }

  function setBusy(busy) {
    example.disabled = busy;
    controls.setBusy(busy);
    scene.classList.toggle("is-working",busy);
    renderStatus();
  }

  function loadRecord(record, index = "") {
    if (pending) {
      clearTimeout(pending.watchdog);
      pending = null;
      setBusy(false);
    }
    selectedExample = String(index);
    example.value = selectedExample;
    observed = record.actual;
    message = index === "" ? "loadedRow" : null;
    controls.setValues(record.values);
    controls.showStep(0);
    setResult(null);
    stepThought();
  }

  function navigate(hash, updateHistory = true) {
    const destination = hash === "#workbench" ? "#forecast" : hash;
    const target = document.getElementById(destination.slice(1));
    if (!target) return;
    if (updateHistory) {
      try {
        if (parent.location.hash !== destination) parent.history.pushState(null,"",destination);
      } catch {
        history.replaceState(null,"",destination);
      }
    }
    target.scrollIntoView({ behavior:REDUCED.matches ? "instant" : "smooth", block:"start" });
  }

  const explorer = createExplorer(site,i18n,info,record => {
    loadRecord(record);
    navigate("#forecast");
  });

  function updateTheme(value) {
    site.dataset.theme = value;
    document.documentElement.dataset.grade = value;
    paintViewport();
    preference("theme",value);
    const toggle = find(".theme-toggle");
    const label = i18n.text(value === "dark" ? "light" : "dark");
    toggle.setAttribute("aria-label",label);
    toggle.title = label;
    drawCharts();
  }

  function switchTheme() {
    const toggle = find(".theme-toggle");
    const value = site.dataset.theme === "dark" ? "light" : "dark";
    if (REDUCED.matches || !document.startViewTransition) { updateTheme(value); return; }
    const rect = toggle.getBoundingClientRect();
    const x = rect.left + rect.width/2;
    const y = rect.top + rect.height/2;
    const root = document.documentElement.style;
    root.setProperty("--tx",`${x}px`);
    root.setProperty("--ty",`${y}px`);
    root.setProperty("--tr",`${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))}px`);
    document.startViewTransition(() => updateTheme(value));
  }

  function localize(language) {
    site.lang = document.documentElement.lang = language;
    preference("language",language);
    translate(site,i18n);
    const languageLabel = i18n.text("switchLanguage");
    languageToggle.setAttribute("aria-label",languageLabel);
    languageToggle.title = languageLabel;
    controls.localize();
    renderPreview();
    renderModels();
    renderPipeline();
    explorer.render();
    updateTheme(site.dataset.theme ?? "light");
    say(tone);
    renderStatus();
  }

  async function switchLanguage(language) {
    if (switchingLanguage || site.lang === language) return;
    if (find(".nav").classList.contains("is-open")) find(".nav__toggle").click();
    if (REDUCED.matches || !curtain.animate) {
      localize(language);
      return;
    }
    switchingLanguage = true;
    curtain.firstElementChild.textContent = language === "ru" ? "Русский" : "English";
    curtain.hidden = false;
    const rise = curtain.animate(
      [{ transform:"translateY(100%)" },{ transform:"translateY(0)" }],
      { duration:430, easing:"cubic-bezier(.65,0,.26,1)", fill:"both" }
    );
    try {
      await rise.finished;
      localize(language);
      const exit = curtain.animate(
        [{ transform:"translateY(0)" },{ transform:"translateY(-101%)" }],
        { delay:180, duration:480, easing:"cubic-bezier(.65,0,.26,1)", fill:"both" }
      );
      await exit.finished;
    } finally {
      curtain.hidden = true;
      for (const effect of curtain.getAnimations()) effect.cancel();
      switchingLanguage = false;
    }
  }

  function finish(reply) {
    if (!pending || pending.id !== reply?.id || pending.received) return;
    const request = pending;
    request.received = true;
    clearTimeout(request.watchdog);
    const success = !reply.error && Number.isFinite(reply.value) && reply.predictions;
    const wait = Math.max(0,(REDUCED.matches || !success ? 0 : 1450) - (performance.now()-request.at));
    function commit() {
      if (pending !== request) return;
      pending = null;
      setBusy(false);
      if (!success) {
        message = reply.error === "timeout" ? "timeout" : "inputError";
        setResult(null);
        stepThought();
        return;
      }
      message = null;
      setResult({ predictions:reply.predictions, pipeline:reply.pipeline, observed:request.observed, target:request.target,
        outside:request.outside });
      say("thoughtDone");
      if (innerWidth < 1024 && score.getBoundingClientRect().bottom < 0) {
        scene.scrollIntoView({ behavior:REDUCED.matches ? "instant" : "smooth",block:"start" });
      }
    }
    setTimeout(() => {
      if (pending !== request) return;
      const duration = success ? actor.lift() : 0;
      if (duration) setTimeout(commit,duration);
      else commit();
    },wait);
  }

  example.addEventListener("change", () => {
    if (example.value !== "") loadRecord(info.presets[Number(example.value)],example.value);
    else {
      selectedExample = "";
      observed = null;
      renderStatus();
    }
  });
  selection.addEventListener("change", () => {
    form.elements.model.value = selection.value;
    if (result) renderResult();
  });
  languageToggle.addEventListener("click", () => switchLanguage(site.lang === "ru" ? "en" : "ru"));
  find(".theme-toggle").addEventListener("click",switchTheme);
  for (const [button,first] of [[find(".tc-edit"),false],[find(".retry"),true]]) {
    button.addEventListener("click", () => {
      message = null;
      setResult(null);
      if (first) controls.showStep(0);
      stepThought();
      form.scrollIntoView({ behavior:REDUCED.matches ? "instant" : "smooth",block:"nearest" });
      controls.focusStep();
    });
  }
  form.addEventListener("step-change", event => { step = event.detail; renderStatus(); stepThought(); });
  form.addEventListener("change", event => {
    if (event.target.matches(".idle-toggle input")) renderStatus();
  });
  form.addEventListener("input", event => {
    if (event.target === example) return;
    selectedExample = example.value = "";
    observed = null;
    message = null;
    renderStatus();
    stepThought();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (pending) return;
    const { model, ...values } = controls.values();
    const id = `${Date.now()}-${++sequence}`;
    const outside = controls.refreshRanges().map(field => field.key);
    pending = { id, observed, target:values.targeted_productivity, outside, at:performance.now() };
    pending.watchdog = setTimeout(() => finish({ id,error:"timeout" }),15000);
    message = "starting";
    setResult(null);
    say("thoughtWorking");
    setBusy(true);
    actor.knit();
    const stitch = find(".stitch-anchor");
    if (!REDUCED.matches && stitch.getBoundingClientRect().top < 0) {
      scene.scrollIntoView({ behavior:"smooth",block:"center" });
      setTimeout(() => { if (pending?.id === id) flyYarn(site,submit,stitch); },300);
    } else flyYarn(site,submit,stitch);
    postStreamlit("streamlit:setComponentValue",{ value:{ id,model,values }, dataType:"json" });
  });

  const reveals = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-arriving");
      observer.unobserve(entry.target);
    }
  },{ threshold:.16 });
  for (const part of site.querySelectorAll(".art-reveal")) reveals.observe(part);

  const mobileLayout = matchMedia("(max-width: 639px)");
  const returnLink = find(".tc-return-forecast");
  const header = find(".nav");
  const forecastContent = find("#forecast .wrap");
  function updateReturnLink() {
    const hidden = !mobileLayout.matches || forecastContent.getBoundingClientRect().bottom > header.offsetHeight;
    if (returnLink.hidden !== hidden) returnLink.hidden = hidden;
  }

  for (const link of site.querySelectorAll('a[href^="#"]')) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      navigate(link.hash);
      if (link === returnLink) {
        if (result) find(".tc-edit").focus({ preventScroll:true });
        else controls.focusStep();
      }
    });
  }
  addEventListener("scroll",updateReturnLink,{ passive:true });
  addEventListener("resize",() => { drawCharts(); updateReturnLink(); });
  site.dataset.theme = preference("theme") === "dark" ? "dark" : "light";
  localize(preference("language") === "ru" ? "ru" : "en");
  loadRecord(info.presets[0],0);
  explorer.open();
  try {
    if (parent.location.hash) navigate(parent.location.hash,false);
    parent.addEventListener("popstate",() => navigate(parent.location.hash || "#top",false));
  } catch {
    if (location.hash) navigate(location.hash,false);
  }
  updateReturnLink();
  return { finish };
}

function postStreamlit(type, fields = {}) {
  window.parent.postMessage({ isStreamlitMessage:true,type,...fields },location.origin);
}

let threadcast;
window.addEventListener("message", event => {
  if (event.source !== window.parent || event.origin !== location.origin || event.data?.type !== "streamlit:render") return;
  const args = event.data.args;
  if (!args?.info) return;
  window.frameElement?.setAttribute("scrolling","yes");
  threadcast ??= createApp(document.body,args.info);
  if (args.response) threadcast.finish(args.response);
});
paintViewport();
postStreamlit("streamlit:componentReady",{ apiVersion:1 });
