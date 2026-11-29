document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return; // kituose puslapiuose formos nėra

  const sendBtn = document.getElementById("sendBtn");
  const clearBtn = document.getElementById("clearBtn");
  const output = document.getElementById("formOutput");

  // ---------- Validavimo taisyklės (grąžina klaidos tekstą arba "") ----------
  const letters = (v) => (/^\p{L}+$/u.test(v) ? "" : "Leidžiamos tik raidės");

  function ratingRule(v) {
    if (!v) return "Laukas privalomas";
    if (!/^\d+$/.test(v)) return "Įveskite sveiką skaičių";
    const n = Number(v);
    return n >= 1 && n <= 10 ? "" : "Reikšmė turi būti nuo 1 iki 10";
  }

  const rules = {
    firstName: (v) => (!v ? "Laukas privalomas" : letters(v)),
    lastName: (v) => (!v ? "Laukas privalomas" : letters(v)),
    email: (v) =>
      !v
        ? "Laukas privalomas"
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        ? ""
        : "Neteisingas el. pašto formatas",
    phone: (v) =>
      !v
        ? "Laukas privalomas"
        : /^\+370 6\d{2} \d{5}$/.test(v)
        ? ""
        : "Formatas: +370 6xx xxxxx",
    address: (v) => (!v ? "Laukas privalomas" : ""),
    q1: ratingRule,
    q2: ratingRule,
    q3: ratingRule,
  };

  const ids = Object.keys(rules);
  const touched = new Set();

  const getValue = (id) => form.elements[id].value.trim();

  // ---------- Klaidų rodymas ----------
  function showError(id, message) {
    const input = form.elements[id];
    const box = document.getElementById(id + "-error");
    box.textContent = message;
    input.classList.toggle("is-invalid", Boolean(message));
  }

  // Tikrina visus laukus, rodo klaidas tik paliestuose, valdo mygtuką „Siųsti“
  function updateForm() {
    let allValid = true;
    ids.forEach((id) => {
      const error = rules[id](getValue(id));
      if (error) allValid = false;
      showError(id, touched.has(id) ? error : "");
    });
    sendBtn.disabled = !allValid;
    return allValid;
  }

  // ---------- Telefono formatavimas realiu laiku ----------
  function formatPhone(value) {
    let raw = value;
    if (raw.startsWith("+370")) raw = raw.slice(4); // jau įdėtas prefiksas
    const digits = raw.replace(/\D/g, "").slice(0, 8); // tik skaitmenys, max 8
    if (!digits) return "";
    let result = "+370 " + digits.slice(0, 3);
    if (digits.length > 3) result += " " + digits.slice(3);
    return result;
  }

  // ---------- Įvykiai ----------
  ids.forEach((id) => {
    const input = form.elements[id];
    input.addEventListener("input", () => {
      if (id === "phone") input.value = formatPhone(input.value);
      touched.add(id);
      updateForm();
    });
    input.addEventListener("blur", () => {
      touched.add(id);
      updateForm();
    });
  });

  // Siuntimas
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // puslapis neperkraunamas
    ids.forEach((id) => touched.add(id));
    if (!updateForm()) return;

    const data = {
      vardas: getValue("firstName"),
      pavarde: getValue("lastName"),
      email: getValue("email"),
      telefonas: getValue("phone"),
      adresas: getValue("address"),
      klausimas1: Number(getValue("q1")),
      klausimas2: Number(getValue("q2")),
      klausimas3: Number(getValue("q3")),
    };

    console.log(data);

    const average = (data.klausimas1 + data.klausimas2 + data.klausimas3) / 3;

    const lines = [
      `Vardas: ${data.vardas}`,
      `Pavardė: ${data.pavarde}`,
      `El. paštas: ${data.email}`,
      `Tel. Numeris: ${data.telefonas}`,
      `Adresas: ${data.adresas}`,
      `Klausimas 1: ${data.klausimas1}`,
      `Klausimas 2: ${data.klausimas2}`,
      `Klausimas 3: ${data.klausimas3}`,
    ];

    output.innerHTML = "";
    lines.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text; // textContent apsaugo nuo HTML injekcijos
      output.appendChild(p);
    });

    const avg = document.createElement("p");
    avg.className = "form-average";
    avg.textContent = `${data.vardas} ${data.pavarde}: ${average.toFixed(2)}`;
    output.appendChild(avg);

    output.hidden = false;
  });

  // Išvalymas be puslapio perkrovimo
  clearBtn.addEventListener("click", () => {
    form.reset();
    touched.clear();
    output.innerHTML = "";
    output.hidden = true;
    updateForm();
  });

  updateForm(); // pradinė būsena: „Siųsti“ neaktyvus
});