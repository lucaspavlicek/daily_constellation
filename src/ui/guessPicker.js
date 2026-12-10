import { colorForScore } from "../sky/colors.js";

// A search box and a list, plus the button that confirms the guess. On a phone
// the search fills the screen, and on a computer the list is a dropdown. That
// difference is all in style.css.
export function createGuessPicker(parent, { getOptions, onChoose, onSubmit }) {
  const form = document.createElement("form");
  form.className = "guess-form";

  const search = document.createElement("div");
  search.className = "picker";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Search constellations";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-label", "Search constellations");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", "picker-list");

  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "picker-cancel";
  cancel.textContent = "Cancel";

  const list = document.createElement("ul");
  list.id = "picker-list";
  list.className = "picker-list";
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", "Constellations");

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "guess-button";
  submit.textContent = "Guess";

  search.append(input, cancel, list);
  form.append(search, submit);
  parent.append(form);

  let open = false;
  let options = [];
  let active = -1;
  let selectedName = "";

  function renderList() {
    list.replaceChildren(
      ...options.map((option, i) => {
        const row = document.createElement("li");
        row.id = `picker-option-${option.abbr}`;
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(i === active));
        row.dataset.abbr = option.abbr;
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.style.background = colorForScore(option.score);
        row.append(chip, option.label);
        return row;
      }),
    );
    if (options.length === 0) {
      const empty = document.createElement("li");
      empty.className = "picker-empty";
      empty.textContent = "No matches";
      list.append(empty);
    }
    if (active >= 0) {
      input.setAttribute("aria-activedescendant", `picker-option-${options[active].abbr}`);
      list.children[active].scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function refresh() {
    options = getOptions(input.value);
    active = input.value.trim() && options.length > 0 ? 0 : -1;
    renderList();
  }

  function setOpen(next) {
    if (open === next) return;
    open = next;
    search.classList.toggle("open", open);
    document.body.classList.toggle("picker-open", open);
    input.setAttribute("aria-expanded", String(open));
    if (open) {
      input.value = "";
      refresh();
    } else {
      input.value = selectedName;
    }
  }

  function choose(abbr) {
    onChoose(abbr);
    setOpen(false);
    input.blur();
  }

  input.addEventListener("focus", () => setOpen(true));
  input.addEventListener("click", () => setOpen(true));
  input.addEventListener("input", refresh);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      input.blur();
    } else if (!open) {
      return;
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (options.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      active = (active + step + options.length) % options.length;
      renderList();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active >= 0) choose(options[active].abbr);
    }
  });

  cancel.addEventListener("click", () => {
    setOpen(false);
    input.blur();
  });

  // Keeps the box focused until the click on a row has landed.
  list.addEventListener("pointerdown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    const abbr = event.target.closest("[data-abbr]")?.dataset.abbr;
    if (abbr) choose(abbr);
  });

  document.addEventListener("pointerdown", (event) => {
    if (open && !search.contains(event.target)) {
      setOpen(false);
      input.blur();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit();
  });

  // Keeps the phone's full-screen search above the keyboard.
  window.visualViewport?.addEventListener("resize", () => {
    document.documentElement.style.setProperty("--visible-height", `${window.visualViewport.height}px`);
  });

  return {
    update({ selectedName: name, canSubmit, hidden }) {
      selectedName = name;
      form.hidden = hidden;
      submit.disabled = !canSubmit;
      if (!open) input.value = name;
      else refresh();
    },
  };
}
