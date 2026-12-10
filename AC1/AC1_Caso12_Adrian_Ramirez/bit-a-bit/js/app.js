// app.js - Bit a Bit

// ---------- Elementos de la página
const filtro = document.getElementById("filtro");
const listaCatalogo = document.getElementById("lista-catalogo");
const resumenCatalogo = document.getElementById("resumen-catalogo");
const formulario = document.getElementById("formulario");
const cliente = document.getElementById("cliente");
const selItem = document.getElementById("item");
const cantidad = document.getElementById("cantidad");
const extra = document.getElementById("extra");
const estimado = document.getElementById("estimado");
const enviar = document.getElementById("enviar");
const listaRegistros = document.getElementById("lista-registros");
const textoUbicacion = document.getElementById("texto-ubicacion");
const btnUbicar = document.getElementById("ubicar");

// ---------- Datos
const CLAVE_REGISTROS = "bit-a-bit.registros";
const CLAVE_UBICACION = "bit-a-bit.ubicacion";
let catalogo = []; // se llena con el JSON
let registros = []; // objetos Registro

// Formato de colones: 18500 → "₡18 500"
const colones = (n) => `₡${n.toLocaleString("es-CR")}`;

// switch: devuelve el nombre visible de cada categoría
function nombreCategoria(categoria) {
  // Pista: switch (categoria) {
  //   case "laptop": return "Laptops"; … default: … }
  switch (categoria) {
    case "laptop":
      return "Laptops";
    case "periferico":
      return "Periféricos";
    case "almacenamiento":
      return "Almacenamiento";
    default:
      return categoria;
  }
}

// ---------- 1. Catálogo
// a) elegidos = catalogo.filter(…) según filtro.value ("todos" o categoría)
// b) destacado = catalogo.find(…) con x.destacado
// c) vaciar la lista (innerHTML = "") y recorrer elegidos con for…of:
//    crear un <li> con: nombre · categoría · precio
//    si NO está disponible: classList.add("agotado") y agregar " (agotado)"
//    si es el destacado: classList.add("destacado") y prepend;
//    si no, append
// d) disponibles = elegidos.filter(…); suma con reduce; promedio redondeado
// e) resumen: "N disponibles · promedio ₡X"
function mostrarCatalogo() {
  const elegidos =
    filtro.value === "todos"
      ? catalogo
      : catalogo.filter((x) => x.categoria === filtro.value);

  const destacado = catalogo.find((x) => x.destacado);

  listaCatalogo.innerHTML = "";

  for (const prod of elegidos) {
    const li = document.createElement("li");
    let texto = `${prod.nombre} · ${nombreCategoria(prod.categoria)} · ${colones(prod.precio)}`;

    if (!prod.disponible) {
      li.classList.add("agotado");
      texto += " (agotado)";
    }

    li.textContent = texto;

    if (destacado && prod.codigo === destacado.codigo) {
      li.classList.add("destacado");
      listaCatalogo.prepend(li);
    } else {
      listaCatalogo.append(li);
    }
  }

  const disponibles = elegidos.filter((x) => x.disponible);
  const suma = disponibles.reduce((acc, prod) => acc + prod.precio, 0);
  const promedio =
    disponibles.length > 0 ? Math.round(suma / disponibles.length) : 0;

  resumenCatalogo.textContent = `${disponibles.length} disponibles · promedio ${colones(promedio)}`;
}

function llenarSelect() {
  // Por cada disponible: crear <option> con value = codigo
  // y texto = nombre (precio)
  selItem.innerHTML = "";
  const disponibles = catalogo.filter((x) => x.disponible);

  for (const prod of disponibles) {
    const option = document.createElement("option");
    option.value = prod.codigo;
    option.textContent = `${prod.nombre} (${colones(prod.precio)})`;
    selItem.append(option);
  }
}

// ---------- 2. Formulario
function registroDelFormulario() {
  // Buscar el item elegido con find (codigo === selItem.value)
  // return new Registro(nombre sin espacios, item, cantidad, extra.checked)
  const itemElegido = catalogo.find((x) => x.codigo === selItem.value);
  return new Registro(
    cliente.value.trim(),
    itemElegido,
    cantidad.value,
    extra.checked,
  );
}

function revisarFormulario() {
  // nombreOk: al menos 3 letras (trim) · cantidadOk: Number(cantidad) >= 1
  // classList.toggle("error", …) en el nombre si escribió algo muy corto
  // enviar.disabled = … (apagado si algo no está bien)
  // estimado: "Total estimado: ₡…" con registroDelFormulario().total()
  const nombreLimpio = cliente.value.trim();
  const nombreOk = nombreLimpio.length >= 3;
  const cantidadOk = Number(cantidad.value) >= 1;

  // Marca error visual solo si ya empezó a escribir pero tiene menos de 3 letras
  cliente.classList.toggle("error", nombreLimpio.length > 0 && !nombreOk);

  enviar.disabled = !(nombreOk && cantidadOk && selItem.value !== "");

  const regActual = registroDelFormulario();
  estimado.textContent = `Total estimado: ${colones(regActual.total())}`;
}

// Pista: addEventListener "input" en cliente y cantidad;
// "change" en item, extra y filtro

cliente.addEventListener("input", revisarFormulario);
cantidad.addEventListener("input", revisarFormulario);
selItem.addEventListener("change", revisarFormulario);
extra.addEventListener("change", revisarFormulario);
filtro.addEventListener("change", mostrarCatalogo);

// ---------- 3. Historial
function mostrarRegistros() {
  // Vaciar la lista y crear un <li> por registro con r.resumen()
  listaRegistros.innerHTML = "";

  for (const r of registros) {
    const li = document.createElement("li");
    li.textContent = r.resumen();
    listaRegistros.append(li);
  }
}

function guardarRegistros() {
  // localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(registros))
  localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(registros));
}

function cargarRegistros() {
  // getItem → si es null, salir · JSON.parse → map(…) a new Registro(…)
  const guardado = localStorage.getItem(CLAVE_REGISTROS);
  if (guardado === null) return;

  const datos = JSON.parse(guardado);
  registros = datos.map(
    (d) => new Registro(d.cliente, d.item, d.cantidad, d.extra, d.fecha),
  );
}

// Pista: evento "submit" del formulario: preventDefault, crear, push,
// guardar, mostrar, reset y revisarFormulario()

formulario.addEventListener("submit", (e) => {
  e.preventDefault();

  const nuevoRegistro = registroDelFormulario();
  registros.push(nuevoRegistro);

  guardarRegistros();
  mostrarRegistros();

  formulario.reset();
  cliente.classList.remove("error");
  revisarFormulario();
});

// ---------- 4. Geolocalización
function mostrarUbicacion(u) {
  // "Ubicación guardada: lat, lng · fecha"
  textoUbicacion.textContent = `Ubicación guardada: ${u.lat}, ${u.lng} · ${u.fecha}`;
}

// Pista: click en #ubicar: revisar "geolocation" in navigator,
// getCurrentPosition(éxito, error). En el éxito: objeto { lat, lng, fecha },
// setItem con JSON.stringify y mostrarUbicacion. En el error: el mensaje.

if (btnUbicar) {
  btnUbicar.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      textoUbicacion.textContent =
        "La geolocalización no es compatible con este navegador.";
      return;
    }

    textoUbicacion.textContent = "Obteniendo ubicación…";

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const ubicacion = {
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
          fecha: new Date().toLocaleString("es-CR"),
        };
        localStorage.setItem(CLAVE_UBICACION, JSON.stringify(ubicacion));
        mostrarUbicacion(ubicacion);
      },
      (err) => {
        textoUbicacion.textContent = `No se pudo obtener la ubicación: ${err.message}`;
      },
    );
  });
}

// ---------- Inicio
// a) Si hay ubicación guardada, mostrarla
const ubicacionGuardada = localStorage.getItem(CLAVE_UBICACION);
if (ubicacionGuardada) {
  mostrarUbicacion(JSON.parse(ubicacionGuardada));
}

// b) cargarRegistros() y mostrarRegistros()
cargarRegistros();
mostrarRegistros();

// c) fetch("data/productos.json") → respuesta.json() →
//    catalogo = datos.productos;
//    mostrarCatalogo(); llenarSelect(); revisarFormulario();
fetch("data/productos.json")
  .then((respuesta) => respuesta.json())
  .then((datos) => {
    catalogo = datos.productos;
    mostrarCatalogo();
    llenarSelect();
    revisarFormulario();
  })

  .catch((error) => {
    resumenCatalogo.textContent = "Error al cargar el catálogo.";
    console.error("Error cargando productos.json:", error);
  });
