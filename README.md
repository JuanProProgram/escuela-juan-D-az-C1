# 🎓 CRUD Alumnos — Panel de Gestión

Aplicación web para gestionar alumnos de una academia. Usa una API REST simulada con **json-server**.

---

## 📁 Estructura del proyecto

```
/
├── index.html    → Estructura de la página
├── styles.css    → Estilos visuales
├── index.js      → Lógica CRUD con fetch
├── db.json       → Base de datos simulada
└── README.md     → Este archivo
```

---

## 🚀 Cómo ejecutar el proyecto

### 1. Instalar json-server (solo la primera vez)

```bash
npm install -g json-server
```

> Si no tenés Node.js instalado, descargalo desde https://nodejs.org

### 2. Iniciar el servidor

Desde la carpeta del proyecto, ejecutar:

```bash
npx json-server db.json
```

El servidor queda escuchando en: **http://localhost:3000**

### 3. Abrir la aplicación

Abrí el archivo `index.html` en tu navegador.

> ⚠️ Importante: el servidor json-server debe estar corriendo para que la app funcione.

---

## ✨ Funcionalidades

| Operación | Método HTTP | Descripción |
|-----------|-------------|-------------|
| Listar    | `GET`       | Muestra todos los alumnos al cargar |
| Agregar   | `POST`      | Agrega un nuevo alumno con el formulario |
| Editar    | `PUT`       | Carga los datos en el formulario y los actualiza |
| Eliminar  | `DELETE`    | Borra un alumno con confirmación previa |

---

## 🔌 Endpoints de la API

```
GET    http://localhost:3000/alumnos        → obtener todos
POST   http://localhost:3000/alumnos        → crear nuevo
PUT    http://localhost:3000/alumnos/:id    → actualizar por id
DELETE http://localhost:3000/alumnos/:id    → eliminar por id
```

---

## 📐 Estructura de un alumno

```json
{
  "id": 1,
  "nombre": "Ana",
  "apellido": "Gomez",
  "edad": 20,
  "email": "ana@gmail.com",
  "comision": "A",
  "activo": true
}
```

---

## 🧩 Organización del código JavaScript

El archivo `index.js` está dividido en secciones claras:

- **Estado de la app** → variables `modoEdicion` e `idEditando`
- **Utilidades** → `mostrarNotificacion()`, `limpiarFormulario()`, `validarFormulario()`
- **API / Fetch** → `obtenerAlumnos()`, `crearAlumno()`, `actualizarAlumno()`, `eliminarAlumno()`
- **Renderizado** → `renderizarTabla()`, `crearFilaHTML()`
- **Manejadores** → listeners del form, buscador, botón cancelar
