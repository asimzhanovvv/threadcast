const CSV_URL = STATIC_ROOT + "garments_worker_productivity.csv";
const SOURCE_COLUMNS = Object.keys(FIELDS).filter(key => key !== "month");
const COMPACT_COLUMNS = ["date","department","team","day","targeted_productivity","smv","over_time","incentive","no_of_workers","actual_productivity"];
const HIDE_SMALL = ["smv","over_time","incentive","no_of_workers","day"];
const HIDE_MEDIUM = ["incentive","over_time"];
const TABLE_HEADINGS = {
  targeted_productivity:["Plan, %","План, %"],
  actual_productivity:["Actual, %","Факт, %"],
  smv:["SMV, min","SMV, мин"],
  wip:["WIP","WIP"],
};

function isoDate(value) {
  const [month, day, year] = value.split("/");
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function sourceRows(csv) {
  // The supplied UCI file has one unquoted comma-separated record per line.
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const keys = header.replace(/^\uFEFF/, "").split(",");
  return lines.filter(Boolean).map(line => {
    const row = Object.fromEntries(line.split(",").map((value, index) => [keys[index], value.trim()]));
    row.department = row.department.replace("sweing", "sewing");
    row.month = row.date.split("/")[0];
    return row;
  });
}

function createExplorer(site, i18n, info, loadShift) {
  const find = selector => site.querySelector(selector);
  const search = find(".data-search");
  const department = find(".data-department");
  const team = find(".data-team");
  const summary = find(".data-summary");
  const previous = find(".data-prev");
  const next = find(".data-next");
  const table = find(".data-table");
  const dataHeader = table.tHead.rows[0];
  const dataBody = table.tBodies[0];
  const columnsGrid = find(".column-grid");
  let rows = null;
  let request = null;
  let fullTable = false;
  let page = 0;
  let sort = { key:"date", direction:1 };

  function cellText(key, value) {
    if (!value) return "—";
    const field = FIELDS[key];
    if (field.format === "percent") return i18n.percent(Number(value));
    if (field.type === "numeric") return i18n.number(Number(value), { maximumFractionDigits:2 });
    if (field.type === "calendar") {
      return new Intl.DateTimeFormat(i18n.language, { month:"short", day:"numeric", timeZone:"UTC" })
        .format(new Date(isoDate(value)));
    }
    return i18n.category(key, value, key === "day");
  }

  function useRow(row) {
    const values = {};
    for (const key of Object.keys(info.categories)) values[key] = row[key];
    for (const key of Object.keys(info.ranges)) values[key] = Number(row[key] || 0);
    loadShift({ values, actual:Number(row.actual_productivity) });
  }

  function filters() {
    const query = search.value.trim().toLocaleLowerCase(i18n.language);
    return rows.filter(row => {
      if (team.value && row.team !== team.value) return false;
      if (department.value && row.department !== department.value) return false;
      if (!query) return true;
      if (/^\d{1,2}$/.test(query)) return row.team === query;
      return [row.date, isoDate(row.date), row.day, cellText("date", row.date),
        cellText("day", row.day), cellText("department", row.department)]
        .some(text => text.toLocaleLowerCase(i18n.language).includes(query));
    });
  }

  function compare(a, b) {
    const { key, direction } = sort;
    if (a[key] === "" || b[key] === "") return Number(b[key] === "") * -1 + Number(a[key] === "");
    if (key === "date") return isoDate(a.date).localeCompare(isoDate(b.date)) * direction;
    if (key === "team" || ["numeric","target"].includes(FIELDS[key].type)) return (Number(a[key]) - Number(b[key])) * direction;
    return cellText(key, a[key]).localeCompare(cellText(key, b[key]), i18n.language) * direction;
  }

  function renderData() {
    if (!rows) return;
    const shown = fullTable ? SOURCE_COLUMNS : COMPACT_COLUMNS;
    const pageSize = innerWidth < 640 ? Math.max(5,Math.min(12,Math.floor((innerHeight - 500) / 44)))
      : Math.max(12,Math.min(40,Math.floor((2 * innerHeight - 560) / 44)));
    const classes = key => [
      ["numeric","target"].includes(FIELDS[key].type) ? "num" : "",
      !fullTable && HIDE_SMALL.includes(key) ? "tc-hide-sm" : "",
      !fullTable && HIDE_MEDIUM.includes(key) ? "tc-hide-md" : "",
    ].filter(Boolean).join(" ");
    const toggle = find(".data-all");
    table.classList.toggle("is-full", fullTable);
    toggle.textContent = i18n.text(fullTable ? "compactColumns" : "allColumns");
    toggle.setAttribute("aria-pressed", String(fullTable));
    const filtered = filters().sort(compare);
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(pages - 1, page);
    const missing = filtered.filter(row => row.wip === "").length;
    summary.textContent = `${i18n.number(filtered.length)} / ${i18n.number(rows.length)} ${i18n.text("rows")} · ${i18n.number(missing)} ${i18n.text("wipMissing")}`;
    find(".page-label").textContent = `${i18n.text("page")} ${page + 1} / ${pages}`;
    previous.disabled = page === 0;
    next.disabled = page === pages - 1;
    dataHeader.replaceChildren(...shown.map(key => {
      const th = node("th", classes(key));
      th.scope = "col";
      const active = key === sort.key;
      if (active) th.setAttribute("aria-sort", sort.direction === 1 ? "ascending" : "descending");
      const label = i18n.field(key);
      const button = node("button", "sort-key", TABLE_HEADINGS[key] ? i18n.pair(TABLE_HEADINGS[key]) : label);
      button.title = label;
      button.setAttribute("aria-label", label);
      if (active) {
        const arrow = node("span", "arr", sort.direction === 1 ? "↑" : "↓");
        arrow.setAttribute("aria-hidden", "true");
        button.append(arrow);
      }
      button.type = "button";
      button.addEventListener("click", () => {
        sort = { key, direction:active ? -sort.direction : 1 };
        page = 0;
        renderData();
        dataHeader.children[shown.indexOf(key)].firstElementChild.focus();
      });
      th.append(button);
      return th;
    }));
    const loadLabel = i18n.text("loadShift");
    const actionHeader = node("th", "tc-load-cell tc-hide-sm");
    actionHeader.scope = "col";
    actionHeader.append(node("span", "tc-sr", loadLabel));
    dataHeader.append(actionHeader);
    const pageRows = filtered.slice(page * pageSize, (page + 1) * pageSize);
    dataBody.replaceChildren(...pageRows.map(row => {
      const tr = node("tr");
      for (const key of shown) {
        const value = cellText(key, row[key]);
        const td = node("td", classes(key), value);
        if (key === "actual_productivity") td.replaceChildren(node("span",
          Number(row[key]) >= .8 ? "tc-pct is-hi" : "tc-pct", i18n.percent(Number(row[key]),0)));
        if (key === "targeted_productivity") td.textContent = i18n.percent(Number(row[key]),0);
        if (key === "date") {
          const button = node("button", "use-record", value);
          button.type = "button";
          button.addEventListener("click", () => useRow(row));
          td.replaceChildren(button);
        }
        if (row[key] === "") { td.classList.add("missing-cell"); td.title = i18n.text("missing"); }
        tr.append(td);
      }
      const load = node("td", "tc-load-cell tc-hide-sm");
      const action = node("button", "tc-load");
      action.type = "button";
      action.title = loadLabel;
      action.setAttribute("aria-label", loadLabel);
      action.innerHTML = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg>';
      action.addEventListener("click", () => useRow(row));
      load.append(action);
      tr.append(load);
      tr.addEventListener("click", event => {
        if (!event.target.closest("button")) useRow(row);
      });
      return tr;
    }));
    if (!pageRows.length) {
      const tr = node("tr");
      const td = node("td", "empty-table", i18n.text("noRows"));
      td.colSpan = shown.length + 1;
      tr.append(td);
      dataBody.append(tr);
    }
  }

  function updateFilters() {
    for (const [field, select] of [["department",department], ["team",team]]) {
      const current = select.value;
      select.replaceChildren(new Option(i18n.text(field === "department" ? "allDepartments" : "allTeams"), ""),
        ...info.categories[field].map(value => new Option(i18n.category(field, value), value)));
      select.value = current || "";
    }
  }

  function bars(values) {
    const chart = node("div", "tc-hist");
    chart.setAttribute("aria-hidden", "true");
    const max = Math.max(...values, 1);
    for (const value of values) {
      const bar = node("i");
      bar.style.height = `${Math.max(2, 100 * value / max)}%`;
      chart.append(bar);
    }
    return chart;
  }

  function distribution(key, values) {
    const { type } = FIELDS[key];
    if (type === "calendar") {
      const dates = values.map(isoDate).sort();
      return [`${dates[0]} – ${dates.at(-1)}`, bars(Array(14).fill(1))];
    }
    if (type === "category" || type === "derived") {
      const counts = Object.entries(values.reduce((tally, value) => {
        tally[value] = (tally[value] ?? 0) + 1;
        return tally;
      }, {}));
      const list = node("div", "tc-cats");
      list.setAttribute("role", "img");
      list.setAttribute("aria-label", counts.map(([value,count]) => `${i18n.category(key,value)} ${count}`).join(", "));
      const max = Math.max(...counts.map(([, count]) => count));
      for (const [, count] of counts.slice(0,5)) {
        const meter = node("i");
        meter.style.width = `${100 * count / max}%`;
        list.append(meter);
      }
      return ["", list];
    }
    const numbers = values.map(Number).sort((a,b) => a - b);
    const [min, max] = [numbers[0], numbers.at(-1)];
    const hist = Array(14).fill(0);
    for (const value of numbers) hist[Math.min(13, Math.floor(14 * (value - min) / (max - min || 1)))]++;
    const show = value => FIELDS[key].format === "percent" ? i18n.percent(value) : i18n.number(value, { maximumFractionDigits:2 });
    return [`${show(min)} – ${show(max)}`, bars(hist)];
  }

  function renderColumns() {
    if (!rows) return;
    find(".column-status").textContent = "";
    const ordered = ["actual_productivity","targeted_productivity","department","team","day","quarter",
      "smv","no_of_workers","over_time","incentive","wip","no_of_style_change","idle_time","idle_men","date","month"];
    columnsGrid.replaceChildren(...ordered.map(key => {
      const field = FIELDS[key];
      const card = node("li", field.type === "target" ? "tc-col is-target" : "tc-col");
      const values = rows.map(row => row[key]).filter(Boolean);
      const [stat, graphic] = distribution(key, values);
      const name = node("div", "tc-col__name");
      name.append(node("h3", "", i18n.field(key)), node("code", "", key));
      const meta = node("div", "tc-meta");
      meta.append(node("div", "", i18n.text(field.type)));
      if (stat) meta.append(node("div", "", stat));
      if (values.length < rows.length) meta.append(node("div", "", `${i18n.number(rows.length - values.length)} ${i18n.text("missing")}`));
      card.append(
        name, node("p", "", i18n.pair(field.about)), meta, graphic,
      );
      return card;
    }));
  }

  function render() {
    updateFilters();
    renderData();
    renderColumns();
  }

  function changePage(delta) {
    page += delta;
    renderData();
    find(".data-window").scrollTop = 0;
  }

  for (const el of [search, team, department]) {
    el.addEventListener(el === search ? "input" : "change", () => { page = 0; renderData(); });
  }
  previous.addEventListener("click", () => changePage(-1));
  next.addEventListener("click", () => changePage(1));
  find(".data-all").addEventListener("click", () => {
    fullTable = !fullTable;
    if (!fullTable && !COMPACT_COLUMNS.includes(sort.key)) sort = { key:"date", direction:1 };
    renderData();
  });
  addEventListener("resize", () => renderData());
  return {
    render,
    open() {
      if (rows) { render(); return; }
      summary.textContent = i18n.text("loading");
      find(".column-status").textContent = i18n.text("loading");
      if (!request) {
        request = fetch(CSV_URL)
          .then(response => {
            if (!response.ok) throw new Error("Dataset unavailable");
            return response.text();
          })
          .then(csv => { rows = sourceRows(csv); render(); })
          .catch(() => {
            summary.textContent = i18n.text("dataError");
            find(".column-status").textContent = i18n.text("dataError");
            request = null;
          });
      }
    },
  };
}
