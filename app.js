const formBusqueda = document.getElementById("formBusqueda");
const inputCantidad = document.getElementById("cantidad");
const selectSexo = document.getElementById("sexo");
const selectNacionalidad = document.getElementById("nacionalidad");
const btnBuscar = document.getElementById("btnBuscar");
const mensajeEstado = document.getElementById("mensajeEstado");
const listaPersonas = document.getElementById("listaPersonas");
const listaAgenda = document.getElementById("listaAgenda");

const paises = {
  es: "España",
  fr: "Francia",
  gb: "Reino Unido",
  us: "Estados Unidos",
  de: "Alemania"
};

async function buscarPersonas() {
  let cantidad = parseInt(inputCantidad.value, 10);
  if (isNaN(cantidad) || cantidad < 1) cantidad = 1;
  if (cantidad > 12) cantidad = 12;
  inputCantidad.value = cantidad;

  const sexo = selectSexo.value;
  const nacionalidad = selectNacionalidad.value;

  let url = `https://randomuser.me/api/?results=${cantidad}&nat=${nacionalidad}`;
  if (sexo !== "") {
    url += `&gender=${sexo}`;
  }

  mensajeEstado.textContent = "Cargando...";
  mensajeEstado.classList.remove("error");
  btnBuscar.disabled = true;
  listaPersonas.innerHTML = "";

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error("Error en la petición");
    }

    const datos = await respuesta.json();
    pintarPersonas(datos.results);
    mensajeEstado.textContent = "";
  } catch (error) {
    mensajeEstado.textContent = "No se han podido cargar las personas.";
    mensajeEstado.classList.add("error");
  } finally {
    btnBuscar.disabled = false;
  }
}

function pintarPersonas(personas) {
  listaPersonas.innerHTML = "";

  personas.forEach((persona) => {
    const nombreCompleto = `${persona.name.first} ${persona.name.last}`;
    const pais = paises[persona.nat?.toLowerCase()] || persona.location.country;
    const direccion = `${persona.location.street.name} ${persona.location.street.number}, ${persona.location.city}`;

    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    tarjeta.innerHTML = `
      <div class="tarjeta-top">
        <img src="${persona.picture.large}" alt="${nombreCompleto}">
        <div>
          <h2 class="tarjeta-nombre">${nombreCompleto}</h2>
          <p class="tarjeta-pais">${pais}</p>
        </div>
      </div>
      <p class="tarjeta-email">${persona.email}</p>
      <p class="tarjeta-direccion">${direccion}</p>
      <button type="button" class="btn-guardar">Guardar</button>
    `;

    const btnGuardar = tarjeta.querySelector(".btn-guardar");
    btnGuardar.addEventListener("click", () => {
      guardarPersona(nombreCompleto, persona.email, btnGuardar);
    });

    listaPersonas.appendChild(tarjeta);
  });
}

async function guardarPersona(nombre, email, boton) {
  boton.disabled = true;

  try {
    const respuesta = await fetch("https://jsonplaceholder.typicode.com/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: nombre,
        email: email
      })
    });

    if (!respuesta.ok) {
      throw new Error("Error al guardar");
    }

    const li = document.createElement("li");
    li.textContent = `${nombre} - ${email}`;
    listaAgenda.appendChild(li);
    boton.textContent = "Guardado";
  } catch (error) {
    alert("Error al guardar en la agenda.");
    boton.disabled = false;
  }
}

formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();
  buscarPersonas();
});

buscarPersonas();