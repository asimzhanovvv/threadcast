function createSelectMenus(site) {
  const menu = node("ul", "tc-dd-list tc-menu");
  menu.id = "threadcast-options";
  menu.hidden = true;
  menu.setAttribute("role", "listbox");
  site.append(menu);

  let opened = null;
  let active = -1;
  let query = "";
  let typedAt = 0;

  function refreshControl({ select, button, value }) {
    const caption = select.selectedOptions[0]?.label ?? "";
    if (value.textContent !== caption) value.textContent = caption;
    button.disabled = select.disabled || !select.options.length;
    if (opened?.button === button && button.disabled) close();
  }

  function close() {
    if (!opened) return;
    opened.button.setAttribute("aria-expanded", "false");
    opened.button.removeAttribute("aria-activedescendant");
    menu.hidden = true;
    opened = null;
    query = "";
  }

  function position() {
    if (!opened) return;
    const rect = opened.button.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight || !rect.width) {
      close();
      return;
    }
    const gap = 6;
    const below = innerHeight - Math.max(rect.bottom, 0) - 2 * gap;
    const above = Math.min(rect.top, innerHeight) - 2 * gap;
    // as wide as the button, or wider when an option needs it, so no label is cut
    menu.style.width = "max-content";
    const width = Math.min(Math.max(rect.width, 164, menu.offsetWidth), innerWidth - 2 * gap);
    menu.style.width = `${width}px`;
    menu.style.left = `${Math.max(gap, Math.min(rect.left, innerWidth - width - gap))}px`;
    const up = below < Math.min(menu.scrollHeight + 2, 280) && above > below;
    menu.style.maxHeight = `${Math.min(280, up ? above : below)}px`;
    menu.style.top = `${up ? rect.top - menu.offsetHeight - gap : rect.bottom + gap}px`;
  }

  function setActive(index) {
    const option = menu.children[index];
    if (!option) return;
    menu.children[active]?.classList.remove("is-active");
    option.classList.add("is-active");
    active = index;
    opened.button.setAttribute("aria-activedescendant", option.id);
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    else if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
    }
  }

  function enabledOptions() {
    return Array.from(opened.select.options, (option, index) => option.disabled ? -1 : index)
      .filter(index => index !== -1);
  }

  function open(control) {
    close();
    opened = control;
    active = -1;
    menu.setAttribute("aria-labelledby", control.label.id);
    menu.replaceChildren(...Array.from(control.select.options, (option, index) => {
      const item = node("li", "", option.label);
      item.id = `threadcast-option-${index}`;
      item.dataset.index = index;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (option.disabled) item.setAttribute("aria-disabled", "true");
      return item;
    }));
    menu.hidden = false;
    menu.scrollTop = 0;
    control.button.setAttribute("aria-expanded", "true");
    position();
    if (opened) setActive(control.select.selectedIndex < 0 ? enabledOptions()[0] : control.select.selectedIndex);
  }

  function choose(index) {
    const { select, button } = opened;
    if (!select.options[index] || select.options[index].disabled) return;
    close();
    button.focus({ preventScroll:true });
    if (select.selectedIndex === index) return;
    select.selectedIndex = index;
    refresh();
    select.dispatchEvent(new Event("input", { bubbles:true }));
    select.dispatchEvent(new Event("change", { bubbles:true }));
  }

  const controls = [...site.querySelectorAll(".tc-select > select")].map((select, index) => {
    const label = select.labels[0] ?? document.getElementById(select.getAttribute("aria-labelledby"));
    label.id ||= `threadcast-select-label-${index}`;
    const button = node("button", "tc-dd-btn tc-menu-toggle");
    button.id = `threadcast-select-${index}`;
    button.type = "button";
    button.setAttribute("role", "combobox");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", menu.id);
    const value = node("span");
    value.id = `threadcast-select-value-${index}`;
    button.setAttribute("aria-labelledby", `${label.id} ${value.id}`);
    button.append(value, node("i", "tc-menu-chevron"));
    select.hidden = true;
    select.after(button);
    label.htmlFor = button.id;
    const control = { select, button, value, label };
    new MutationObserver(() => {
      refreshControl(control);
      if (opened === control) open(control);
    }).observe(select, { attributes:true, attributeFilter:["disabled"], childList:true, subtree:true, characterData:true });

    button.addEventListener("click", () => {
      if (opened === control) close();
      else open(control);
    });
    button.addEventListener("keydown", event => {
      const { key } = event;
      if (key === "Tab" || key === "Escape") {
        if (opened === control && key === "Escape") event.preventDefault();
        close();
        return;
      }
      if (key === "Enter" || key === " ") {
        if (opened === control) {
          event.preventDefault();
          choose(active);
        }
        return;
      }
      const arrow = key === "ArrowDown" || key === "ArrowUp";
      const edge = key === "Home" || key === "End";
      const letter = /^[\p{L}\p{N}]$/u.test(key) && !event.ctrlKey && !event.metaKey && !event.altKey;
      if (!arrow && !edge && !letter) return;
      event.preventDefault();
      const wasOpen = opened === control;
      if (!wasOpen) open(control);
      if (!opened) return;
      const options = enabledOptions();
      if (edge) setActive(key === "Home" ? options[0] : options.at(-1));
      if (arrow && wasOpen) {
        const next = options.indexOf(active) + (key === "ArrowDown" ? 1 : -1);
        setActive(options[Math.max(0, Math.min(options.length - 1, next))]);
      }
      if (letter) {
        const now = performance.now();
        query = (now - typedAt < 650 ? query : "") + key.toLocaleLowerCase(site.lang);
        typedAt = now;
        const match = options.find(index => select.options[index].label.toLocaleLowerCase(site.lang).startsWith(query));
        if (match !== undefined) setActive(match);
      }
    });
    return control;
  });

  function refresh() {
    controls.forEach(refreshControl);
  }

  menu.addEventListener("click", event => {
    const option = event.target.closest("[data-index]");
    if (opened && option) choose(Number(option.dataset.index));
  });
  document.addEventListener("pointerdown", event => {
    if (opened && !opened.button.contains(event.target) && !opened.label.contains(event.target) && !menu.contains(event.target)) close();
  });
  document.addEventListener("focusin", event => {
    if (opened && event.target !== opened.button) close();
  });
  addEventListener("scroll", event => { if (event.target !== menu) position(); }, true);
  addEventListener("resize", position);
  refresh();
  return { refresh };
}
