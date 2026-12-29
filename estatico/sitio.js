"use strict";

// Menú: se cierra con Escape o al pulsar fuera.
const menu = document.querySelector(".menu");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
document.addEventListener("click", (e) => {
  if (menu.open && !menu.contains(e.target)) menu.open = false;
});

// Al salir con el tabulador también se cierra, para no tapar la página.
menu.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
});

// Antes y hoy: la barra descubre una foto sobre la otra.
for (const c of document.querySelectorAll(".comparar")) {
  const barra = c.querySelector("input");
  c.classList.add("viva");
  barra.hidden = false;
  let previo;
  const pinta = () => {
    c.style.setProperty("--corte", `${barra.value}%`);
    barra.setAttribute("aria-valuetext", `${barra.value} % de la foto antigua`);
  };
  barra.addEventListener("input", pinta);
  // un dedo que solo baja por la página no debe mover la barra
  barra.addEventListener("pointerdown", () => { previo = barra.value; });
  barra.addEventListener("pointercancel", () => { barra.value = previo; pinta(); });
  window.addEventListener("pageshow", pinta); // al volver atrás, el navegador recuerda el valor
}

// Formularios: componen un correo o un WhatsApp. Nada se envía ni se guarda aquí.
function fallo(c) {
  if (c.type === "checkbox") return c.checked ? "" : "Marca esta casilla para poder seguir.";
  if (c.required && !c.value.trim()) return c.tagName === "SELECT" ? "Elige una de las opciones." : "Rellena este campo.";
  if (c.validity.valid) return "";
  return c.type === "tel" ? "Escribe el teléfono con sus 9 cifras." : "Escribe el correo completo, por ejemplo nombre@correo.es.";
}

for (const form of document.querySelectorAll(".formulario")) {
  const { asunto, correo, telefono, whatsapp } = form.dataset;
  const campos = [...form.querySelectorAll("input, textarea, select")];
  const estado = form.querySelector(".estado");
  form.hidden = false;

  const revisar = (c) => {
    const texto = fallo(c);
    c.setAttribute("aria-invalid", String(Boolean(texto)));
    document.getElementById(`${c.id}-error`).textContent = texto;
    return !texto;
  };
  // una vez marcado un error, desaparece en cuanto se corrige
  form.addEventListener("input", (e) => e.target.getAttribute("aria-invalid") === "true" && revisar(e.target));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    estado.textContent = "";
    const malos = campos.filter((c) => !revisar(c));
    if (malos.length) {
      malos[0].focus();
      return;
    }
    const lineas = campos.filter((c) => c.name && c.value.trim()).map((c) => `${c.name}: ${c.value.trim()}`);
    const texto = encodeURIComponent([asunto, "", ...lineas].join("\n"));
    if (e.submitter?.value === "correo") {
      window.location.href = `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${texto.replaceAll("%0A", "%0D%0A")}`;
      estado.textContent = `Falta que lo envíes desde tu correo. ¿No se ha abierto nada? Escribe a ${correo} o llama al ${telefono}.`;
    } else {
      window.open(`https://wa.me/${whatsapp}?text=${texto}`, "_blank", "noopener,noreferrer");
      estado.textContent = `Falta que lo envíes desde WhatsApp. ¿No se ha abierto nada? Llama al ${telefono}.`;
    }
  });
}
