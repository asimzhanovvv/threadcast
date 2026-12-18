const NUMBERS = {
  targeted_productivity:{ scale:100, step:.1, unit:"%", meter:true },
  smv:{ delta:.5, unit:"minutes", quick:[4,15,25,50] },
  no_of_workers:{ delta:.5, unit:"people", quick:[8,30,58] },
  over_time:{ delta:1, unit:"hours", scale:1 / 60, quick:[0,30,60,120] },
  wip:{ delta:100, unit:"pieces", quick:[0,500,1000] },
  incentive:{ delta:5, unit:"taka", meter:true },
  idle_time:{ delta:1, unit:"minutes" },
  idle_men:{ delta:1, unit:"people" },
};

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function fieldLabel(key, tag = "span") {
  const label = node(tag, "tc-label");
  label.dataset.fieldLabel = key;
  return label;
}

function translated(key, tag = "span") {
  const label = node(tag);
  label.dataset.i18n = key;
  return label;
}

function departmentIcon(value) {
  const image = node("img", "department-icon");
  image.src = STATIC_ROOT + `threadcast/${value}-icon.png`;
  image.width = image.height = 30;
  image.alt = "";
  return image;
}

function choices(key, values, wide) {
  const group = node("fieldset", wide ? "control tc-field wide" : "control tc-field");
  const design = {
    department:"tc-choice2", team:"tc-chips tc-chips--12", day:"tc-chips tc-chips--7",
    month:"tc-chips", quarter:"tc-chips", no_of_style_change:"tc-chips",
  }[key];
  const options = node("div", `choices ${design}`);
  options.style.setProperty("--choices", values.length);
  for (const value of values) {
    const label = node("label");
    const input = node("input");
    input.type = "radio";
    input.name = key;
    input.value = value;
    input.required = true;
    if (value === "Friday") {
      input.disabled = true;
      input.dataset.unavailable = "";
    }
    const text = node("span", key === "department" ? "" : "tc-chip");
    text.dataset.option = key;
    text.dataset.value = value;
    if (key === "department") {
      const copy = node("span", "choice-copy");
      text.className = "choice-name";
      const description = translated(`${value}Detail`, "small");
      description.className = "choice-description";
      copy.append(text, description);
      const card = node("span", "tc-choice");
      card.append(departmentIcon(value), copy);
      label.append(input, card);
    } else {
      label.append(input, text);
    }
    options.append(label);
  }
  const legend = node("legend");
  const caption = node("span", "tc-label");
  caption.append(fieldLabel(key));
  if (key === "day") {
    const hint = translated("noFriday");
    hint.className = "tc-hint";
    caption.append(hint);
  }
  legend.append(caption);
  group.append(legend, options);
  return group;
}

function quickValues(input, values, suffix = "") {
  const list = node("div", "tc-chips tc-chips--quick");
  for (const value of values) {
    const button = node("button", "tc-chip", `${value}${suffix}`);
    button.type = "button";
    button.addEventListener("click", () => {
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles:true }));
    });
    list.append(button);
  }
  return list;
}

function rangeHint(key, control) {
  const hint = node("p", "tc-hint bounds-note");
  hint.id = `bounds-${key}`;
  hint.dataset.bounds = key;
  hint.setAttribute("aria-live", "polite");
  control.setAttribute("aria-describedby", hint.id);
  return hint;
}

// Inputs only accept values the models have seen (min and max of the dataset).
function keepInRange(input, min, max) {
  // the mouse wheel must not change a number by accident: drop focus and let the page scroll
  input.addEventListener("wheel", () => { if (document.activeElement === input) input.blur(); }, { passive:true });
  // a typed value outside the range is moved to the nearest edge, and the user sees the new value
  input.addEventListener("change", () => {
    if (input.value === "" || !Number.isFinite(input.valueAsNumber)) return;
    const fixed = Math.min(max, Math.max(min, input.valueAsNumber));
    if (fixed === input.valueAsNumber) return;
    input.value = fixed;
    input.dispatchEvent(new Event("input", { bubbles:true }));
  });
}

function targetDial(input) {
  const row = node("div", "tc-dial-row");
  const dial = node("div", "tc-dial");
  dial.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="12"/><circle class="arc" cx="60" cy="60" r="50" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="314.16"/><circle class="knob" r="9" fill="var(--bg)" stroke="var(--accent)" stroke-width="4"/></svg>';
  const center = node("span", "val");
  center.append(input, node("span", "", "%"));
  dial.append(center);
  const details = node("div", "tc-field");
  const hint = translated("targetHint");
  hint.className = "tc-hint";
  details.append(hint, rangeHint(input.name, input), quickValues(input, [50,65,70,75,80], "%"));
  row.append(dial, details);
  const arc = dial.querySelector(".arc");
  const knob = dial.querySelector(".knob");
  function paint() {
    const digits = input.value.slice(0, 5).length;
    input.style.setProperty("--digits", Math.max(2, digits));
    const portion = Math.max(0, Math.min(100, input.valueAsNumber || 0)) / 100;
    const angle = portion * Math.PI * 2 - Math.PI / 2;
    arc.setAttribute("stroke-dashoffset", 314.16 * (1 - portion));
    knob.setAttribute("cx", 60 + 50 * Math.cos(angle));
    knob.setAttribute("cy", 60 + 50 * Math.sin(angle));
  }
  // The ring is followed as one continuous turn, so dragging past the top does not
  // jump from the minimum to the maximum: the value just stays at the edge.
  let turned = 0;
  let lastTurn = 0;
  function pointerTurn(event) {
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    return ((Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1) * 100;
  }
  function setValue(value) {
    const fixed = Math.min(Number(input.max), Math.max(Number(input.min), Math.round(value)));
    if (input.valueAsNumber === fixed) return;
    input.value = fixed;
    input.dispatchEvent(new Event("input", { bubbles:true }));
  }
  function drag(event) {
    if (!dial.hasPointerCapture(event.pointerId)) return;
    const now = pointerTurn(event);
    let step = now - lastTurn;
    if (step > 50) step -= 100;
    if (step < -50) step += 100;
    lastTurn = now;
    turned += step;
    setValue(turned);
  }
  dial.addEventListener("pointerdown", event => {
    if (input.disabled || event.target === input) return;
    dial.setPointerCapture(event.pointerId);
    lastTurn = turned = pointerTurn(event);
    setValue(turned);
  });
  // mouse wheel over the ring: one percent per notch, inside the allowed range
  dial.addEventListener("wheel", event => {
    if (input.disabled) return;
    event.preventDefault();
    const current = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : Number(input.min);
    setValue(Math.round(current) + (event.deltaY < 0 ? 1 : -1));
  }, { passive:false });
  dial.addEventListener("pointermove", drag);
  input.addEventListener("input", paint);
  row.addEventListener("refresh-control", paint);
  paint();
  return row;
}

function numberControl(key, info) {
  const config = NUMBERS[key];
  const scale = config.scale ?? 1;
  const bounds = info.input_ranges[key];
  // toFixed removes float noise such as 7.000000000000001
  const min = Number((bounds.min * scale).toFixed(6));
  const max = Number((bounds.max * scale).toFixed(6));
  const wide = key === "targeted_productivity" || key === "incentive";
  const field = node("div", wide ? "control tc-field wide" : "control tc-field");
  const label = fieldLabel(key, "label");
  const input = node("input");
  input.id = `field-${key}`;
  input.name = key;
  input.required = true;
  input.type = "number";
  input.inputMode = "decimal";
  input.min = min;
  input.max = max;
  input.step = "any";
  label.htmlFor = input.id;
  keepInRange(input, min, max);
  const unit = config.unit === "%" ? node("span", "unit", "%") : translated(config.unit);
  unit.classList.add("u");
  field.append(label);
  if (key === "targeted_productivity") {
    field.append(targetDial(input));
    return field;
  }
  if (config.meter) {
    const meter = node("div", "tc-range meter");
    const slider = node("input");
    slider.type = "range";
    slider.min = min;
    slider.max = max;
    slider.step = config.step ?? 1;
    slider.dataset.slider = key;
    slider.addEventListener("input", () => { input.value = slider.value; });
    input.addEventListener("input", () => { slider.value = input.value; });
    const reading = node("div", "bonus-reading");
    reading.append(input, unit);
    meter.append(slider, reading);
    field.append(meter, rangeHint(key, input));
    return field;
  }
  const stepper = node("div", "tc-stepper");
  const decrement = node("button", "", "−");
  const increment = node("button", "", "+");
  for (const [button, direction, action] of [[decrement, -1, "less"], [increment, 1, "more"]]) {
    button.type = "button";
    button.dataset.stepper = key;
    button.dataset.action = action;
    button.addEventListener("click", () => {
      const current = input.valueAsNumber;
      const next = (Number.isFinite(current) ? current : min) + config.delta * direction;
      input.value = Math.min(max, Math.max(min, Number(next.toFixed(6))));
      input.dispatchEvent(new Event("input", { bubbles:true }));
    });
  }
  const reading = node("label");
  reading.append(input, unit);
  stepper.append(decrement, reading, increment);
  field.append(stepper);
  if (config.quick) field.append(quickValues(input, config.quick));
  field.append(rangeHint(key, input));
  return field;
}

function createControls(form, info, i18n) {
  const { categories } = info;
  const tabs = [...form.querySelectorAll("[data-step]")];
  const panels = [...form.querySelectorAll(".step-panel")];
  const back = form.querySelector(".step-back");
  const next = form.querySelector(".step-next");
  const idle = node("input");
  idle.type = "checkbox";
  const idleLabel = node("label", "tc-toggle idle-toggle wide");
  const idleOptions = node("div", "idle-options wide");
  idleLabel.append(idle, node("i"), translated("idleToggle"));
  idleOptions.append(numberControl("idle_time", info), numberControl("idle_men", info));

  const number = key => numberControl(key, info);
  const select = (key, wide, values = categories[key]) => choices(key, values, wide);
  panels[0].append(
    select("department", true, ["sewing","finishing"]), select("team", true),
    select("day", true, ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]),
    select("month", false), select("quarter", false),
  );
  const styleKey = "no_of_style_change";
  const styleValues = Array.from({ length:info.input_ranges[styleKey].max + 1 }, (_, i) => String(i));
  const styleChanges = select(styleKey, true, styleValues);
  styleChanges.append(rangeHint(styleKey, styleChanges));
  panels[1].append(
    number("targeted_productivity"), number("smv"), number("no_of_workers"),
    styleChanges,
  );
  panels[2].append(
    number("over_time"), number("wip"), number("incentive"), idleLabel, idleOptions,
  );
  const bonus = node("input");
  bonus.type = "checkbox";
  const bonusToggle = node("label", "tc-toggle");
  bonusToggle.append(bonus,node("i"),translated("noBonus"));
  const bonusField = panels[2].querySelector(".meter").closest(".control");
  const bonusHead = node("div","tc-label");
  bonusHead.append(bonusField.firstElementChild,bonusToggle);
  bonusField.prepend(bonusHead);
  const bonusInput = form.elements.incentive;
  let lastBonus = 0;
  bonus.addEventListener("change", () => {
    if (bonus.checked && bonusInput.valueAsNumber > 0) lastBonus = bonusInput.valueAsNumber;
    bonusInput.value = bonus.checked ? 0 : lastBonus || 75;
    bonusInput.dispatchEvent(new Event("input", { bubbles:true }));
  });
  bonusField.addEventListener("input", event => {
    if (event.target !== bonus) bonus.checked = bonusInput.valueAsNumber === 0;
  });
  const idleFields = ["idle_time", "idle_men"];
  const sliders = [...form.querySelectorAll("[data-slider]")];
  const ranges = [...form.querySelectorAll("[data-bounds]")];
  let current = 0;
  let busy = false;

  function showStep(index, focus = false) {
    current = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = index === i ? 0 : -1;
    });
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    back.disabled = busy || current === 0;
    next.disabled = busy || current === tabs.length - 1;
    if (focus) tabs[index].focus();
    form.dispatchEvent(new CustomEvent("step-change", { detail:index }));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showStep(index));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowLeft:(index + 2) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      showStep(step, true);
    });
  });
  back.addEventListener("click", () => showStep(current - 1, true));
  next.addEventListener("click", () => showStep(current + 1, true));
  form.addEventListener("invalid", (event) => {
    const index = panels.indexOf(event.target.closest(".step-panel"));
    if (index !== -1 && index !== current) showStep(index);
  }, true);
  idle.addEventListener("change", () => {
    idleOptions.hidden = !idle.checked;
    if (!idle.checked) for (const key of idleFields) form.elements[key].value = 0;
  });

  return {
    showStep,
    focusStep() {
      tabs[current].focus({ preventScroll:true });
    },
    plan() {
      return form.elements.targeted_productivity.valueAsNumber / NUMBERS.targeted_productivity.scale;
    },
    setValues(values) {
      for (const [key, value] of Object.entries(values)) {
        const input = form.elements[key];
        if (!input) continue;
        const scale = NUMBERS[key]?.scale;
        input.value = scale ? Number((value * scale).toFixed(9)) : value;
      }
      for (const slider of sliders) slider.value = form.elements[slider.dataset.slider].value;
      panels[1].querySelector(".tc-dial-row").dispatchEvent(new Event("refresh-control"));
      bonus.checked = bonusInput.valueAsNumber === 0;
      idle.checked = idleFields.some(key => Number(form.elements[key].value) !== 0);
      idleOptions.hidden = !idle.checked;
    },
    values() {
      const values = Object.fromEntries(new FormData(form));
      values.targeted_productivity = this.plan();
      values.over_time = Number((Number(values.over_time) / NUMBERS.over_time.scale).toFixed(6));
      return values;
    },
    refreshRanges() {
      const outside = [];
      for (const hint of ranges) {
        const key = hint.dataset.bounds;
        const input = form.elements[key];
        const scale = NUMBERS[key]?.scale ?? 1;
        const value = input instanceof HTMLInputElement ? input.valueAsNumber : parseFloat(input.value);
        const raw = key === "over_time" ? Number((value / scale).toFixed(6)) : value / scale;
        const { min, max } = info.training_ranges[key];
        const warn = raw < min || raw > max;
        const format = key === "targeted_productivity"
          ? bound => i18n.percent(bound, 0)
          : bound => i18n.number(bound * scale, { maximumFractionDigits:2 });
        const message = `${i18n.text(warn ? "outsideTraining" : "trainingRange")} · ${format(min)}–${format(max)}`;
        if (hint.textContent !== message) hint.textContent = message;
        hint.classList.toggle("is-outside", warn);
        if (warn) outside.push({ key, otherStep:hint.closest(".step-panel").hidden });
      }
      return outside;
    },
    setBusy(value) {
      busy = value;
      for (const input of form.elements) input.disabled = busy || "unavailable" in input.dataset;
      form.setAttribute("aria-busy", String(busy));
      back.disabled = busy || current === 0;
      next.disabled = busy || current === tabs.length - 1;
    },
    localize() {
      const labels = { month:"monthYear", targeted_productivity:"targetField", smv:"garmentMinutes", no_of_workers:"workersField", no_of_style_change:"styleField", wip:"wipField", incentive:"bonus", over_time:"overtimeField" };
      for (const label of form.querySelectorAll("[data-field-label]")) {
        const key = label.dataset.fieldLabel;
        label.textContent = labels[key] ? i18n.text(labels[key]) : i18n.field(key);
      }
      for (const option of form.querySelectorAll("[data-option]")) {
        const { option:key, value } = option.dataset;
        option.textContent = i18n.category(key, value, true);
        option.closest("label").title = i18n.category(key, value);
      }
      for (const slider of sliders) slider.setAttribute("aria-label", i18n.field(slider.dataset.slider));
      for (const button of form.querySelectorAll("[data-stepper]")) {
        button.setAttribute("aria-label", `${i18n.text(button.dataset.action)} · ${i18n.field(button.dataset.stepper)}`);
      }
    },
  };
}
