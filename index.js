// ================== CONFIG ==================
const API_URL =
  "https://fsa-crud-2aa9294fe819.herokuapp.com/api/2408-ftb-et-web-ft/events";

let state = {
  parties: [],
  selectedParty: null,
};

// ================== STYLE (Injected) ==================
(function injectStyles() {
  const css = `
    :root {
      --bg:#f6f7f9; --card:#ffffff; --ink:#1f2328; --muted:#6b7280; --line:#e5e7eb;
      --pill:#eef2f7; --pill-ink:#334155; --pill-active:#111827; --accent:#111827;
      --danger:#b91c1c; --danger-ink:#fff;
    }
    *{ box-sizing:border-box }
    body{ margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial;
          background:var(--bg); color:var(--ink) }
    .wrap{ max-width:1000px; margin:40px auto; padding:0 20px }
    h1{ margin:0 0 18px; font-size:28px; letter-spacing:.3px }
    .grid{ display:grid; grid-template-columns: 360px 1fr; gap:28px; align-items:start }
    .panel{ background:var(--card); border:1px solid var(--line); border-radius:10px;
            box-shadow:0 1px 2px rgba(0,0,0,.03); overflow:hidden }
    .panel h2{ margin:0; padding:14px 16px 0; font-size:18px }
    .panel-body{ padding:12px 16px 16px }
    .pillbox{ display:flex; flex-wrap:wrap; gap:8px }
    .pill{
      border:1px solid var(--line); background:var(--pill); color:var(--pill-ink);
      padding:8px 12px; border-radius:8px; font-size:14px; cursor:pointer;
      transition:transform .02s ease-in-out, background .15s, color .15s, border-color .15s;
    }
    .pill:hover{ transform:translateY(-1px) }
    .pill.active{ background:#e5e7eb; color:var(--pill-active); border-color:#d1d5db }
    .muted{ color:var(--muted) }
    .card{ padding:8px 16px 16px }
    .kicker{ font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.08em; margin:0 0 4px }
    .title{ font-size:18px; font-weight:600; margin:0 0 8px }
    .row{ margin:6px 0 }
    hr{ border:0; border-top:1px solid var(--line); margin:12px 0 }
    .btn{ display:inline-flex; align-items:center; gap:8px; border:1px solid var(--line);
          padding:8px 12px; border-radius:8px; background:#f8fafc; cursor:pointer }
    .btn.danger{ background:var(--danger); color:var(--danger-ink); border-color:var(--danger) }
    .btn:active{ transform:translateY(1px) }

    /* Form */
    .form{ display:grid; gap:8px }
    .form-row{ display:grid; gap:6px }
    label{ font-size:12px; color:var(--muted) }
    input, textarea{
      width:100%; padding:10px 12px; border:1px solid var(--line); border-radius:8px;
      background:#fff; font-size:14px
    }
    textarea{ resize:vertical; min-height:72px }
    .form-actions{ margin-top:4px; display:flex; gap:8px }
    .btn.primary{ background:#111827; color:#fff; border-color:#111827 }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
})();

// ================== API ==================
async function fetchParties() {
  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    state.parties = json.data ?? [];
    render();
  } catch (err) {
    console.error("Error fetching parties", err);
    renderError("Could not load parties.");
  }
}

async function fetchPartyById(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const json = await res.json();
    state.selectedParty = json.data ?? null;
    render();
  } catch (err) {
    console.error("Error fetching party", err);
    renderError("Could not load party details.");
  }
}

async function createParty(newParty) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newParty),
    });
    if (!res.ok) throw new Error("Failed to create");
    state.selectedParty = null;
    await fetchParties();
  } catch (err) {
    console.error(err);
    alert("Could not create party. Check your fields.");
  }
}

async function deleteParty(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete");
    state.selectedParty = null;
    await fetchParties();
  } catch (err) {
    console.error(err);
    alert("Could not delete party.");
  }
}

// ================== HELPERS ==================
const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "2-digit",
      })
    : "—";

// ================== COMPONENTS ==================
function PartyList(parties) {
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.innerHTML = `<h2>Upcoming Parties</h2><div class="panel-body"><div class="pillbox"></div></div>`;

  const box = panel.querySelector(".pillbox");
  parties.forEach((p) => {
    const btn = document.createElement("button");
    btn.className =
      "pill" + (state.selectedParty?.id === p.id ? " active" : "");
    btn.textContent = p.name;
    btn.addEventListener("click", () => fetchPartyById(p.id));
    box.appendChild(btn);
  });

  // Add the form under the list
  const formPanel = document.createElement("div");
  formPanel.className = "panel";
  formPanel.innerHTML = `<h2 style="padding:16px 16px 0;margin:0;font-size:18px">Add a new party</h2>`;
  const body = document.createElement("div");
  body.className = "panel-body";
  body.appendChild(PartyForm());
  formPanel.appendChild(body);

  const column = document.createElement("div");
  column.appendChild(panel);
  column.appendChild(formPanel);

  return column;
}

function PartyForm() {
  const form = document.createElement("form");
  form.className = "form";
  form.innerHTML = `
    <div class="form-row">
      <label for="name">Name</label>
      <input id="name" name="name" placeholder="name" required />
    </div>
    <div class="form-row">
      <label for="description">Description</label>
      <textarea id="description" name="description" placeholder="description" required></textarea>
    </div>
    <div class="form-row">
      <label for="date">Date</label>
      <input id="date" name="date" type="date" required />
    </div>
    <div class="form-row">
      <label for="location">Location</label>
      <input id="location" name="location" placeholder="location" required />
    </div>
    <div class="form-actions">
      <button class="btn primary" type="submit">Add party</button>
    </div>
  `;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const isoDate = new Date(fd.get("date")).toISOString(); // required by API
    createParty({
      name: fd.get("name"),
      description: fd.get("description"),
      date: isoDate,
      location: fd.get("location"),
    });
    form.reset();
  });
  return form;
}

function PartyDetails(party) {
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.innerHTML = `<h2>Party Details</h2><div class="panel-body"></div>`;
  const body = panel.querySelector(".panel-body");

  if (!party) {
    body.innerHTML = `<p class="muted">Select a party to see details.</p>`;
    return panel;
  }

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="kicker">party #${party.id}</div>
    <h3 class="title">${party.name}</h3>
    <div class="row"><em>${fmtDate(party.date)}</em></div>
    <div class="row"><span class="muted">${party.location ?? "—"}</span></div>
    <div class="row" style="margin-top:10px">${party.description ?? ""}</div>
    <hr />
  `;

  const del = document.createElement("button");
  del.className = "btn danger";
  del.textContent = "Delete party";
  del.addEventListener("click", () => deleteParty(party.id));

  card.appendChild(del);
  body.appendChild(card);
  return panel;
}

function App() {
  const wrap = document.createElement("div");
  wrap.className = "wrap";
  const h1 = document.createElement("h1");
  h1.textContent = "Party Planner Admin";
  wrap.appendChild(h1);

  const grid = document.createElement("div");
  grid.className = "grid";
  grid.appendChild(PartyList(state.parties));
  grid.appendChild(PartyDetails(state.selectedParty));

  wrap.appendChild(grid);
  return wrap;
}

// ================== RENDER ==================
function render() {
  const root = document.getElementById("app");
  root.innerHTML = "";
  root.appendChild(App());
}

function renderError(msg) {
  const root = document.getElementById("app");
  root.innerHTML = `<div class="wrap"><p class="muted">${msg}</p></div>`;
}

// ================== INIT ==================
document.getElementById("app").textContent = "Loading…";
fetchParties();
