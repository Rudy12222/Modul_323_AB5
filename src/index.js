import hh from "hyperscript-helpers";
import { h, diff, patch } from "virtual-dom";
import createElement from "virtual-dom/create-element";

const { div, button, input, table, thead, tbody, tfoot, tr, th, td } = hh(h);

const MSGS = {
  UPDATE_LABEL: "UPDATE_LABEL",
  UPDATE_CALORIES: "UPDATE_CALORIES",
  ADD_MENU: "ADD_MENU",
  DELETE_MENU: "DELETE_MENU",
};

function totalCalories(menus) {
  return menus.reduce((total, menu) => total + menu.calories, 0);
}

function menuRow(dispatch, menu) {
  return tr({ className: "border-b border-gray-100 last:border-b-0" }, [
    td({ className: "px-3 py-2" }, menu.label),
    td({ className: "px-3 py-2 text-right" }, `${menu.calories}`),
    td({ className: "px-3 py-2 text-right" }, [
      button(
        {
          className: "bg-red-500 hover:bg-red-600 text-white font-semibold py-1 px-2 rounded",
          onclick: () => dispatch({ type: MSGS.DELETE_MENU, id: menu.id }),
        },
        "Löschen",
      ),
    ]),
  ]);
}

function view(dispatch, model) {
  const total = totalCalories(model.menus);

  return div({ className: "w-full flex flex-col gap-4" }, [
    div({ className: "w-full grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-2" }, [
      input({
        className: "border border-gray-300 rounded px-3 py-2",
        type: "text",
        placeholder: "Bezeichnung",
        value: model.labelInput,
        oninput: (event) => dispatch({ type: MSGS.UPDATE_LABEL, value: event.target.value }),
      }),
      input({
        className: "border border-gray-300 rounded px-3 py-2",
        type: "number",
        min: "0",
        placeholder: "Kalorien",
        value: model.caloriesInput,
        oninput: (event) => dispatch({ type: MSGS.UPDATE_CALORIES, value: event.target.value }),
      }),
      button(
        {
          className: "bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded",
          onclick: () => dispatch({ type: MSGS.ADD_MENU }),
        },
        "Menu hinzufügen",
      ),
    ]),
    table({ className: "w-full border border-gray-300 rounded overflow-hidden" }, [
      thead({ className: "bg-gray-100" }, [
        tr({}, [
          th({ className: "px-3 py-2 text-left" }, "Bezeichnung"),
          th({ className: "px-3 py-2 text-right" }, "Kalorien"),
          th({ className: "px-3 py-2 text-right" }, "Aktion"),
        ]),
      ]),
      tbody(
        {},
        model.menus.length > 0
          ? model.menus.map((menu) => menuRow(dispatch, menu))
          : [
              tr({}, [
                td({ className: "px-3 py-3 text-center text-gray-500", colSpan: 3 }, "Keine Menüs vorhanden"),
              ]),
            ],
      ),
      tfoot({ className: "bg-gray-50 font-semibold" }, [
        tr({}, [
          td({ className: "px-3 py-2" }, "Total"),
          td({ className: "px-3 py-2 text-right" }, `${total}`),
          td({ className: "px-3 py-2" }, ""),
        ]),
      ]),
    ]),
  ]);
}

function update(msg, model) {
  switch (msg.type) {
    case MSGS.UPDATE_LABEL:
      return { ...model, labelInput: msg.value };
    case MSGS.UPDATE_CALORIES:
      return { ...model, caloriesInput: msg.value };
    case MSGS.ADD_MENU: {
      const label = model.labelInput.trim();
      const calories = Number(model.caloriesInput);

      if (!label || Number.isNaN(calories) || calories < 0) {
        return model;
      }

      return {
        ...model,
        labelInput: "",
        caloriesInput: "",
        nextId: model.nextId + 1,
        menus: [...model.menus, { id: model.nextId, label, calories }],
      };
    }
    case MSGS.DELETE_MENU:
      return { ...model, menus: model.menus.filter((menu) => menu.id !== msg.id) };
    default:
      return model;
  }
}

// impure code below (not avoidable but controllable)
function app(initModel, update, view, node) {
  let model = initModel;
  let currentView = view(dispatch, model);
  let rootNode = createElement(currentView);
  node.appendChild(rootNode);
  function dispatch(msg) {
    model = update(msg, model);
    const updatedView = view(dispatch, model);
    const patches = diff(currentView, updatedView);
    rootNode = patch(rootNode, patches);
    currentView = updatedView;
  }
}

const initModel = {
  labelInput: "",
  caloriesInput: "",
  menus: [],
  nextId: 1,
};

const rootNode = document.getElementById("app");
app(initModel, update, view, rootNode);
