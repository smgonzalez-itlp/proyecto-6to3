const $formTarea = document.querySelector("#form-tarea")
const $listaTareas = document.querySelector("#lista-tareas")
let filtroViejo = "todas";

// { id: uuid4, estado: "pendiente", tarea: "Hacer XYZ", timestamp: Date.now() }
let tareas = localStorage.getItem("tareas") !== null ? JSON.parse(localStorage.getItem("tareas")) : [];

function escapeChars(input) {
    const p = document.createElement('p');
    p.textContent = input;
    return p.innerHTML;
}

function renderTareas(filtro) {
    const filtroActual = filtro ? filtro.toLowerCase() : filtroViejo;
    filtroViejo = filtroActual;
    
    let tareasFiltradas = [];

    switch(filtroActual){
        case "todas": {
            tareasFiltradas = tareas;
            filtroViejo = filtro;
            break;
        }

        case "pendientes": {
            tareasFiltradas = tareas.filter(tarea => tarea.estado === "pendiente")
            filtroViejo = filtro;
            break;
        }

        case "completadas": {
            tareasFiltradas = tareas.filter(tarea => tarea.estado === "completada")
            filtroViejo = filtro;
            break;
        }

        default: {
            tareasFiltradas = tareas;
            break;
        }
    }

    

    $listaTareas.innerHTML = tareasFiltradas.map(tarea => {

        const checked = tarea.estado === "completada" ? true : false;

        return `
            <li data-id="${tarea.id}">
                <button onclick="borrarTarea('${tarea.id.trim()}')">Borrar</button>
                <input data-id="${tarea.id}" type="checkbox" ${checked ? "checked" : ""}></input>
                <span>${tarea.tarea}</span>
            </li>
        `
    }).join("\n")
}

function agregarTarea(tarea) {
    tareas.push(tarea)
    localStorage.setItem("tareas", JSON.stringify(tareas))
    renderTareas("todas");
}

function borrarTarea(tareaId) {
    tareas = tareas.filter(tarea => tarea.id !== tareaId);
    localStorage.setItem("tareas", JSON.stringify(tareas));
    renderTareas("todas");    
}

$formTarea.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const nombreTarea = formData.get("input-tarea");

    if (!nombreTarea || nombreTarea.trim() === "") { return; }

    agregarTarea({
        id: crypto.randomUUID(),
        estado: "pendiente",
        tarea: escapeChars(nombreTarea), // para no XSS
        timestamp: Date.now()
    })

    e.target.reset()
})

document.addEventListener("change", (event) => {
    if (event.target.type === "checkbox" && event.target.dataset.id !== null) {

        const tareaId = event.target.dataset.id;
        const nuevoEstado = tareas.find(tarea => tarea.id == tareaId).estado === "pendiente" ? "completada" : "pendiente"

        tareas = tareas.map(tarea => tarea.id == tareaId ? {...tarea, estado: nuevoEstado} : tarea);

    }

    localStorage.setItem("tareas", JSON.stringify(tareas));
    renderTareas("todas");
})

const $filtros = document.querySelector(".filtros");

$filtros.addEventListener("click", (event) => {
    const filtro = event.target.dataset.filtro;

    if (filtro) {
        renderTareas(filtro)
    }
    
})

renderTareas() // render inicial