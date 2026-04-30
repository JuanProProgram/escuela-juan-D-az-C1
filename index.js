// =============================================
//  index.js — CRUD Alumnos
//  Consume la API REST simulada con json-server
//  en http://localhost:3000/alumnos
// =============================================

const API_URL = "http://localhost:3000/alumnos";

// ---- Estado de la app ----
let modoEdicion = false;   // true cuando estamos editando
let idEditando = null;     // id del alumno que se está editando

// ---- Referencias al DOM ----
const form         = document.getElementById("formAlumno");
const inputId      = document.getElementById("alumnoId");
const inputNombre  = document.getElementById("nombre");
const inputApell   = document.getElementById("apellido");
const inputEdad    = document.getElementById("edad");
const inputEmail   = document.getElementById("email");
const inputComis   = document.getElementById("comision");
const inputActivo  = document.getElementById("activo");
const btnGuardar   = document.getElementById("btnGuardar");
const btnCancelar  = document.getElementById("btnCancelar");
const tituloForm   = document.getElementById("tituloForm");
const notif        = document.getElementById("notificacion");
const cuerpoTabla  = document.getElementById("cuerpoTabla");
const contenedor   = document.getElementById("contenedorTabla");
const buscador     = document.getElementById("buscador");
const contadorEl   = document.getElementById("contador");

// =============================================
//  UTILIDADES
// =============================================

/**
 * Muestra una notificación en el formulario.
 * @param {string} mensaje - Texto a mostrar
 * @param {'success'|'error'} tipo - Tipo de mensaje
 */
function mostrarNotificacion(mensaje, tipo = "success") {
  notif.textContent = "";
  notif.className = tipo;

  // Ícono según tipo
  const icono = document.createElement("span");
  icono.textContent = tipo === "success" ? "✓" : "✕";
  notif.appendChild(icono);

  const texto = document.createTextNode(" " + mensaje);
  notif.appendChild(texto);

  notif.style.display = "flex";

  // Ocultar automáticamente después de 3 segundos
  setTimeout(() => {
    notif.style.display = "none";
  }, 3000);
}

/**
 * Limpia el formulario y lo vuelve al modo "Agregar".
 */
function limpiarFormulario() {
  form.reset();
  inputId.value = "";
  inputActivo.checked = true;
  modoEdicion = false;
  idEditando = null;
  tituloForm.textContent = "Agregar alumno";
  btnGuardar.textContent = "➕ Guardar";
  btnCancelar.style.display = "none";

  // Quitar resaltado de edición en filas
  document.querySelectorAll("tr.editando").forEach(tr => tr.classList.remove("editando"));
}

/**
 * Valida los campos obligatorios del formulario.
 * Retorna true si todo está OK, false si hay errores.
 */
function validarFormulario() {
  let valido = true;

  // Limpiar errores previos
  [inputNombre, inputApell, inputEmail].forEach(i => i.classList.remove("error"));

  if (!inputNombre.value.trim()) {
    inputNombre.classList.add("error");
    valido = false;
  }
  if (!inputApell.value.trim()) {
    inputApell.classList.add("error");
    valido = false;
  }
  if (!inputEmail.value.trim()) {
    inputEmail.classList.add("error");
    valido = false;
  } else {
    // Validación básica de formato de email
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(inputEmail.value.trim())) {
      inputEmail.classList.add("error");
      valido = false;
    }
  }

  if (!valido) {
    mostrarNotificacion("Completá los campos obligatorios correctamente.", "error");
  }

  return valido;
}

/**
 * Actualiza el contador de alumnos en el encabezado.
 * @param {number} cantidad
 */
function actualizarContador(cantidad) {
  contadorEl.textContent = `${cantidad} alumno${cantidad !== 1 ? "s" : ""}`;
}

// =============================================
//  API - FUNCIONES FETCH
// =============================================

/**
 * GET — Obtiene todos los alumnos del servidor.
 */
async function obtenerAlumnos() {
  contenedor.innerHTML = '<div class="loading">Cargando alumnos</div>';
  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) throw new Error("Error al obtener datos");
    const alumnos = await respuesta.json();
    renderizarTabla(alumnos);
  } catch (error) {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <div class="icono">⚠️</div>
        <p><strong>No se pudo conectar con el servidor.</strong></p>
        <p>¿Está corriendo <code>json-server</code>?</p>
        <p>Ejecutá: <code>node server.js</code></p>
      </div>`;
    mostrarNotificacion("No se pudo conectar con la API.", "error");
  }
}

/**
 * POST — Crea un nuevo alumno. El servidor asigna el ID entero consecutivo.
 * @param {Object} alumno - Datos del alumno sin id
 */
async function crearAlumno(alumno) {
  const respuesta = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(alumno),
  });
  if (!respuesta.ok) throw new Error("Error al crear alumno");
  return respuesta.json();
}

/**
 * PUT — Actualiza un alumno completo por su id.
 * @param {number} id
 * @param {Object} alumno - Datos actualizados
 */
async function actualizarAlumno(id, alumno) {
  const alumnoConId = { ...alumno, id: id };
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(alumnoConId),
  });
  if (!respuesta.ok) throw new Error("Error al actualizar alumno");
  return respuesta.json();
}

/**
 * DELETE — Elimina un alumno por su id.
 * @param {number} id
 */
async function eliminarAlumno(id) {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!respuesta.ok) throw new Error("Error al eliminar alumno");
}

// =============================================
//  RENDERIZADO
// =============================================

/**
 * Dibuja la tabla con el array de alumnos recibido.
 * @param {Array} alumnos
 */
function renderizarTabla(alumnos) {
  actualizarContador(alumnos.length);

  if (alumnos.length === 0) {
    contenedor.innerHTML = `
      <div class="estado-vacio">
        <div class="icono">🎓</div>
        <p>No hay alumnos registrados todavía.</p>
      </div>`;
    return;
  }

  const html = `
    <div class="tabla-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Alumno</th>
            <th>Edad</th>
            <th>Comisión</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="cuerpoTabla">
          ${alumnos.map(a => crearFilaHTML(a)).join("")}
        </tbody>
      </table>
    </div>`;
  contenedor.innerHTML = html;
}

/**
 * Genera el HTML de una fila de la tabla para un alumno.
 * @param {Object} alumno
 * @returns {string} HTML de la fila <tr>
 */
function crearFilaHTML(alumno) {
  const estadoBadge = alumno.activo
    ? `<span class="badge-activo si">Activo</span>`
    : `<span class="badge-activo no">Inactivo</span>`;

  return `
    <tr id="fila-${alumno.id}" class="fila-nueva">
      <td>
        <span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--text-muted)">
          #${alumno.id}
        </span>
      </td>
      <td>
        <div class="nombre-completo">${alumno.nombre} ${alumno.apellido}</div>
        <div class="email">${alumno.email}</div>
      </td>
      <td>${alumno.edad}</td>
      <td><span class="badge-comision">${alumno.comision}</span></td>
      <td>${estadoBadge}</td>
      <td>
        <div class="acciones">
          <button class="btn-edit"   onclick="cargarEnFormulario('${alumno.id}')">✏️ Editar</button>
          <button class="btn-delete" onclick="confirmarEliminar('${alumno.id}', '${alumno.nombre}')">🗑️ Eliminar</button>
        </div>
      </td>
    </tr>`;
}

// =============================================
//  MANEJADORES DE EVENTOS
// =============================================

/**
 * SUBMIT del formulario: decide si crear o actualizar.
 */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!validarFormulario()) return;

  // Construir objeto alumno con los datos del formulario
  const alumno = {
    nombre:   inputNombre.value.trim(),
    apellido: inputApell.value.trim(),
    edad:     parseInt(inputEdad.value) || 0,
    email:    inputEmail.value.trim(),
    comision: inputComis.value,
    activo:   inputActivo.checked,
  };

  try {
    if (modoEdicion) {
      // --- Modo EDICIÓN: PUT ---
      await actualizarAlumno(idEditando, alumno);
      mostrarNotificacion(`Alumno actualizado correctamente.`, "success");
    } else {
      // --- Modo CREACIÓN: POST ---
      await crearAlumno(alumno);
      mostrarNotificacion(`Alumno ${alumno.nombre} agregado correctamente.`, "success");
    }

    limpiarFormulario();
    obtenerAlumnos(); // Recargar la tabla

  } catch (error) {
    mostrarNotificacion("Ocurrió un error. Revisá la consola.", "error");
    console.error(error);
  }
});

/**
 * Carga los datos de un alumno en el formulario para editarlo.
 * @param {number} id - ID del alumno a editar
 */
async function cargarEnFormulario(id) {
  try {
    const respuesta = await fetch(`${API_URL}/${id}`);
    if (!respuesta.ok) throw new Error("Alumno no encontrado");
    const alumno = await respuesta.json();

    // Llenar formulario
    inputId.value      = alumno.id;
    inputNombre.value  = alumno.nombre;
    inputApell.value   = alumno.apellido;
    inputEdad.value    = alumno.edad;
    inputEmail.value   = alumno.email;
    inputComis.value   = alumno.comision;
    inputActivo.checked = alumno.activo;

    // Cambiar modo a edición
    modoEdicion = true;
    idEditando = alumno.id;
    tituloForm.textContent = "Editar alumno";
    btnGuardar.textContent = "💾 Actualizar";
    btnCancelar.style.display = "block";

    // Resaltar fila en edición
    document.querySelectorAll("tr.editando").forEach(tr => tr.classList.remove("editando"));
    const fila = document.getElementById(`fila-${id}`);
    if (fila) fila.classList.add("editando");

    // Scroll hacia el formulario en mobile
    form.scrollIntoView({ behavior: "smooth", block: "start" });

  } catch (error) {
    mostrarNotificacion("No se pudo cargar el alumno.", "error");
  }
}

/**
 * Pide confirmación y elimina un alumno.
 * @param {number} id
 * @param {string} nombre
 */
async function confirmarEliminar(id, nombre) {
  const confirmado = confirm(`¿Estás seguro que querés eliminar a ${nombre}?\nEsta acción no se puede deshacer.`);
  if (!confirmado) return;

  try {
    await eliminarAlumno(id);
    mostrarNotificacion(`Alumno ${nombre} eliminado.`, "success");
    // Si estabamos editando ese alumno, limpiar el formulario
    if (String(idEditando) === String(id)) limpiarFormulario();
    obtenerAlumnos();
  } catch (error) {
    mostrarNotificacion("No se pudo eliminar el alumno.", "error");
  }
}

/**
 * Botón Cancelar: vuelve al modo creación.
 */
btnCancelar.addEventListener("click", limpiarFormulario);

/**
 * Buscador en tiempo real: filtra la tabla por nombre, apellido o email.
 */
buscador.addEventListener("input", async () => {
  const texto = buscador.value.trim().toLowerCase();
  try {
    const respuesta = await fetch(API_URL);
    const todos = await respuesta.json();
    const filtrados = todos.filter(a =>
      `${a.nombre} ${a.apellido} ${a.email}`.toLowerCase().includes(texto)
    );
    renderizarTabla(filtrados);
  } catch {
    // Si falla silenciosamente, no mostrar error en el buscador
  }
});

// =============================================
//  INICIO
// =============================================

// Cargar alumnos al iniciar la aplicación
obtenerAlumnos();
