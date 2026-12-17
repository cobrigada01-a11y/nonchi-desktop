const input = document.getElementById("slug");
const go = document.getElementById("go");
const err = document.getElementById("err");
const clean = (v) => v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\.nonchi\.uz.*$/, "").replace(/\/.*$/, "");
input.addEventListener("input", () => { err.textContent = ""; go.disabled = !/^[a-z0-9-]{2,40}$/.test(clean(input.value)); });
document.getElementById("f").addEventListener("submit", async (e) => {
  e.preventDefault();
  go.disabled = true;
  const r = await window.nonchiDesktop.openCompany(clean(input.value));
  if (!r.ok) { err.textContent = "Bunday korxona topilmadi. Manzilni tekshiring yoki rahbaringizdan so'rang."; go.disabled = false; }
});
document.getElementById("team").addEventListener("click", (e) => { e.preventDefault(); window.nonchiDesktop.openMarkaz(); });
input.focus();
