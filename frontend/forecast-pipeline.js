const FORECAST_STAGES = [
  {
    title: ["Shift inputs", "Параметры смены"],
    help: ["All 14 inputs used for this forecast, in the units shown on the form.",
      "Все 14 параметров этого прогноза в тех единицах, в которых они показаны в форме."],
  },
  {
    title: ["Validation", "Проверка"],
    help: ["The server checks categories and numeric limits. The form sends the target as a fraction and overtime as team minutes. A missing WIP value in a loaded record becomes zero.",
      "Сервер проверяет категории и допустимые пределы чисел. Форма передаёт план в долях, а сверхурочные — в минутах на бригаду. При загрузке записи пропущенный WIP заменяется нулём."],
  },
  {
    title: ["Log transform", "Логарифмы"],
    help: ["log1p(x) = ln(1 + x) compresses large bonus and WIP values and maps zero to zero.",
      "Формула log1p(x) = ln(1 + x) сжимает большие значения премии и WIP и сохраняет ноль."],
  },
  {
    title: ["One-hot encoding", "Кодирование"],
    help: ["Each category gets its own indicator. The selected category is 1 and the others are 0. These 28 indicators join the 9 numeric features.",
      "У каждой категории свой индикатор. Для выбранной категории он равен 1, для остальных — 0. К 28 индикаторам добавляются 9 числовых признаков."],
  },
  {
    title: ["Scaling", "Масштабирование"],
    help: ["StandardScaler subtracts the training mean and divides by the training standard deviation for each numeric feature. One-hot indicators keep their 0 and 1 values.",
      "StandardScaler вычитает среднее обучающей выборки и делит на её стандартное отклонение для каждого числового признака. Индикаторы сохраняют значения 0 и 1."],
  },
  {
    title: ["Predictions", "Прогнозы"],
    help: ["All four models use the same 37 prepared features to estimate actual productivity.",
      "Все четыре модели получают одни и те же 37 подготовленных признаков и оценивают фактическую продуктивность."],
  },
];

function createForecastPipeline(section, i18n, modelName) {
  const toggle = node("button","tc-pipeline-toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-controls", section.id);
  toggle.setAttribute("aria-expanded", "false");
  toggle.append(node("span"),node("span","tc-menu-chevron"));
  toggle.lastElementChild.setAttribute("aria-hidden","true");

  const heading = node("h3");
  heading.id = "forecast-pipeline-heading";
  const close = node("button","tc-pipeline-close","×");
  close.type = "button";
  const header = node("div","tc-pipeline-header");
  header.append(heading,close);

  const tabList = node("div","tc-pipeline-tabs");
  tabList.setAttribute("role","tablist");
  tabList.dataset.manualTabs = "";
  const stagePanel = node("div","tc-pipeline-stage");
  stagePanel.id = "forecast-pipeline-stage";
  stagePanel.setAttribute("role","tabpanel");
  stagePanel.tabIndex = 0;
  const tabs = FORECAST_STAGES.map((_,index) => {
    const tab = node("button","tc-pipeline-tab");
    tab.type = "button";
    tab.id = `forecast-pipeline-tab-${index}`;
    tab.setAttribute("role","tab");
    tab.setAttribute("aria-controls",stagePanel.id);
    const badge = node("b","",index+1);
    badge.setAttribute("aria-hidden","true");
    tab.append(badge,node("span"));
    tab.addEventListener("click", () => { active = index; render(); });
    return tab;
  });
  tabList.append(...tabs);
  section.append(header,tabList,stagePanel);
  let active = 0, result = null, model = null;

  const number = value => i18n.number(value, { maximumFractionDigits:6 });

  function valuesList(values) {
    const list = node("dl","tc-pipeline-values");
    for (const [label,value] of values) {
      const row = node("div");
      const detail = node("dd");
      detail.append(value);
      row.append(node("dt","",label),detail);
      list.append(row);
    }
    return list;
  }

  function formatInput(key, value) {
    if (typeof value === "string") return i18n.category(key,value);
    if (key === "targeted_productivity") return i18n.number(value,{ style:"percent",maximumFractionDigits:4 });
    const control = NUMBERS[key];
    const shown = number(value * (control?.scale ?? 1));
    return control?.unit ? `${shown} ${i18n.text(control.unit)}` : shown;
  }

  function renderIndicators(inputs, encoded) {
    const list = node("div","tc-pipeline-indicators");
    for (const [key,value] of Object.entries(inputs)) {
      if (typeof value !== "string") continue;
      const group = node("div","tc-pipeline-indicator-group");
      const bits = node("ul","tc-pipeline-bits");
      for (const [feature,bit] of Object.entries(encoded)) {
        if (!feature.startsWith(`${key}_`)) continue;
        const item = node("li",bit === 1 ? "is-on" : "");
        item.append(node("code","",feature),node("b","",bit));
        bits.append(item);
      }
      group.append(node("h5","",i18n.field(key)),bits);
      list.append(group);
    }
    return list;
  }

  function renderOutputs() {
    const list = node("ul","tc-pipeline-outputs");
    for (const name of MODEL_IDS) {
      const item = node("li",name === model ? "is-on" : "");
      const label = node("h5","",modelName(name));
      if (name === model) label.append(node("span","tc-tag",i18n.text("pipelineSelected")));
      item.append(label,node("strong","",i18n.percent(result.predictions[name])));
      list.append(item);
    }
    return list;
  }

  function render() {
    const { inputs, encoded, scaled } = result.pipeline;
    for (const [index,tab] of tabs.entries()) {
      const title = i18n.pair(FORECAST_STAGES[index].title);
      tab.setAttribute("aria-label",title);
      tab.lastElementChild.textContent = title;
      tab.setAttribute("aria-selected",String(index === active));
      tab.tabIndex = index === active ? 0 : -1;
    }
    stagePanel.setAttribute("aria-labelledby",tabs[active].id);
    const stage = FORECAST_STAGES[active];
    stagePanel.replaceChildren(node("h4","",i18n.pair(stage.title)),node("p","tc-pipeline-help",i18n.pair(stage.help)));
    switch (active) {
      case 0:
        stagePanel.append(valuesList(Object.entries(inputs).map(([key,value]) => [i18n.field(key),formatInput(key,value)])));
        break;
      case 1: {
        stagePanel.append(valuesList([
          [i18n.field("targeted_productivity"), `${formatInput("targeted_productivity",inputs.targeted_productivity)} → ${number(inputs.targeted_productivity)}`],
          [i18n.field("over_time"), `${formatInput("over_time",inputs.over_time)} → ${number(inputs.over_time)} ${i18n.text("minutes")}`],
        ]));
        const warning = result.outside.length
          ? `${i18n.text("outsideTraining")} · ${result.outside.map(key => i18n.field(key)).join(", ")}`
          : i18n.text("pipelineRangeOk");
        stagePanel.append(node("p",result.outside.length ? "range-notice" : "tc-pipeline-help",warning));
        break;
      }
      case 2:
        stagePanel.append(valuesList(["incentive","wip"].map(key => [
          i18n.field(key),node("code","",`log1p(${number(inputs[key])}) = ${number(encoded[`log_${key}`])}`),
        ])));
        break;
      case 3:
        stagePanel.append(renderIndicators(inputs,encoded));
        break;
      case 4:
        stagePanel.append(valuesList(Object.entries(scaled).map(([key,value]) => [
          key.startsWith("log_") ? key : i18n.field(key),
          node("code","",`${number(encoded[key])} → ${number(value)}`),
        ])));
        break;
      case 5:
        stagePanel.append(renderOutputs());
        break;
    }
  }

  function openSection(open) {
    section.hidden = !open;
    toggle.setAttribute("aria-expanded",String(open));
    if (!open) return;
    render();
    if (section.getBoundingClientRect().top > innerHeight - 160) {
      section.scrollIntoView({ block:"start", behavior:REDUCED.matches ? "instant" : "smooth" });
    }
  }

  toggle.addEventListener("click", () => openSection(section.hidden));
  close.addEventListener("click", () => {
    openSection(false);
    toggle.focus();
  });
  tabList.addEventListener("keydown", event => {
    const next = {
      ArrowLeft:(active+tabs.length-1)%tabs.length, ArrowRight:(active+1)%tabs.length,
      Home:0, End:tabs.length-1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    active = next;
    render();
    tabs[active].focus();
  });

  return {
    toggle,
    update(value,key) {
      result = value;
      model = key;
      toggle.hidden = !value?.pipeline;
      if (toggle.hidden) {
        openSection(false);
        active = 0;
      }
      toggle.firstElementChild.textContent = i18n.text("pipelineToggle");
      close.setAttribute("aria-label",i18n.text("pipelineClose"));
      heading.textContent = i18n.text("pipelineTitle");
      tabList.setAttribute("aria-label",heading.textContent);
      if (!section.hidden) render();
    },
  };
}
