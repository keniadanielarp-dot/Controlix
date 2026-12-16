/* -------------------------------------  BLOQUE:  Constantes ------------------------------------- */

// Encabezado que también utiliza nuestro archivo Excel.
const PO_HEADER = [
    "ID", "PO", "Modelo", "Artículo", "Color",
    "XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL",
    "RQSTD", "DELVD"
];

// Número de columnas que vienen del Excel.
const EXCEL_COLUMN_COUNT = 15;

// Tallas disponibles (sufijo de los IDs de los campos).
const SIZES = ["xs", "s", "m", "l", "xl", "2xl", "3xl", "4xl"];

// Posición de la celda "Estado" en la fila HTML:
// checkbox (0) + 15 columnas del Excel (1-15) + Usuario (16) + Estado (17).
const STATUS_CELL_INDEX = 17;

// Relación entre los valores del filtro HTML y los estados de la tabla.
const STATUS_FILTER_MAP = {
    pending: "pendiente",
    assigned: "asignado",
    process: "en proceso",
    finished: "finalizado"
};

// Número de PO que se muestran por página.
const POS_PER_PAGE = 10;

// Todos los modales del módulo.
const MODAL_IDS = [
    "dates_po_js",
    "create_pos_js",
    "edit_pos_js",
    "delete_po_js",
    "assign_ins_js"
];

    
/* -------------------------------------  BLOQUE:  Estado (registros temporales) ------------------------------------- */

// Registros de PO: encabezado + dos filas por PO (cantidades y cajas).
let pos_records = [PO_HEADER];

// Fechas de registro de cada PO: { po_id: "YYYY-MM-DD" }.
let pos_dates = {};

// Página actual de la tabla de PO.
let current_page = 1;

// Historial de inspecciones de cada PO: { po_id: [ inspección, ... ] }.
let pos_inspections = {};

// Consecutivo para el ID de cada inspección.
let next_inspection_id = 1;

// Usuario asignado a cada PO: { po_id: { id_user, name_user, assigned_at } }.
let pos_assignments = {};

// Copia de las PO tal como se guardaron por última vez en la base de datos.
let last_saved_pos = "[]";

// Tipo de inspección guardado en la base de datos para cada PO: { po_id: { id_ins_type, name_ins } }.
// Se usa mientras la PO no tenga inspecciones en esta sesión (por ejemplo, después de F5).
let pos_db_types = {};

// Cantidad de cada PO ("Total" o "Parcial"), se elige al asignar la inspección: { po_id: "Total" }
let pos_qty_types = {};

// Particiones de las PO Parciales: { po_id: 3 }
let pos_qty_parts = {};

// Fecha elegida en el filtro de POs (null = todavía no se elige: usar la fecha en que se subió el Excel).
let pos_date_filter = null;



/* -------------------------------------  BLOQUE:  Utilidades ------------------------------------- */

// Obtener la fecha actual en formato YYYY-MM-DD.
function get_pos_date() {

    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");

}


// Convertir una fecha YYYY-MM-DD a DD/MM/YYYY.
function format_pos_date(date) {

    if (!date) return "—";

    const [year, month, day] = String(date).split("-");

    return `${day}/${month}/${year}`;
}


// Obtener la fecha y hora actual en formato DD/MM/YYYY HH:MM.
function get_date_time() {

    const date = new Date();

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${date.getFullYear()} ${hours}:${minutes}`;
}


// Crear una celda <td> con su valor y rowspan opcional.
function create_cell(value, rowspan = 1) {

    const td = document.createElement("td");

    td.textContent = value ?? "";

    if (rowspan > 1) {
        td.rowSpan = rowspan;
    }

    return td;
}


// Crear la celda Estado con la etiqueta de su color.
function create_status_cell(status, rowspan = 1) {

    // Relacionar cada estado con su clase CSS.
    const classes = {
        "pendiente": "pos_status_pending",
        "asignado": "pos_status_assigned",
        "en proceso": "pos_status_process",
        "finalizado": "pos_status_finished",
        "aceptado": "inspection_result_accepted",
        "rechazado": "inspection_result_rejected"
    };

    const td = create_cell("", rowspan);

    const label = document.createElement("span");
    label.className = "pos_status";
    label.textContent = status;

    // Agregar el color si el estado existe en la lista.
    const class_name = classes[String(status).trim().toLowerCase()];

    if (class_name) {
        label.classList.add(class_name);
    }

    td.appendChild(label);

    return td;
}


// Buscar una PO por ID dentro de pos_records.
// Devuelve { index, quantities, boxes } o null.
function get_pos_by_id(po_id) {

    // Omitir el encabezado y recorrer las PO de dos en dos.
    for (let i = 1; i < pos_records.length; i += 2) {

        const quantity_row = pos_records[i];
        const box_row = pos_records[i + 1];

        if (!quantity_row || !box_row) continue;

        if (String(quantity_row[0]) === String(po_id)) {
            return {
                index: i,
                quantities: quantity_row,
                boxes: box_row
            };
        }
    }

    return null;
}


// Obtener los ID de las PO marcadas en la tabla.
function get_selected_pos() {

    const selected = document.querySelectorAll(
        "#pos_table_excel .select_pos_check:checked"
    );

    return Array.from(selected, checkbox => checkbox.value);
}


// Calcular el siguiente ID disponible.
function get_next_pos_id() {

    const ids = pos_records
        .slice(1)
        .filter((row, index) => index % 2 === 0)
        .map(row => Number(row[0]) || 0);

    return Math.max(0, ...ids) + 1;
}



/* -------------------------------------  BLOQUE:  Cargar Excel ------------------------------------- */

async function load_excel(file) {

    // Verificar que exista un archivo seleccionado.
    if (!file) return;

    try {

        // Leer e interpretar el archivo con SheetJS.
        const data = await file.arrayBuffer();
        const book = XLSX.read(data, { type: "array" });

        // Obtener la primera hoja.
        const sheet_name = book.SheetNames[0];
        const sheet = book.Sheets[sheet_name];

        // Convertir las celdas en una matriz.
        const records = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            defval: "",
            blankrows: true,
            raw: false
        });

        console.log("Archivo:", file.name);
        console.log("Hoja:", sheet_name);
        console.table(records);

        // Guardar los registros del Excel.
        pos_records = records;

        // Excel nuevo: el filtro vuelve a la fecha en que se subió.
        pos_date_filter = null;
        pos_db_types = {};
        pos_qty_types = {};
        pos_qty_parts = {};
        pos_qty_parts = {};

        // Registrar la fecha de carga de cada PO (filas de dos en dos).
        pos_dates = {};

        for (let i = 1; i < pos_records.length; i += 2) {
            const po_id = pos_records[i][0];
            pos_dates[po_id] = get_pos_date();
        }

        // Regresar a la primera página.
        current_page = 1;

        // Actualizar la tabla.
        load_pos_table(pos_records);

    } catch (error) {

        console.error("Error al cargar Excel:", error);

    }
}



/* -------------------------------------  BLOQUE:  Tabla de PO ------------------------------------- */

function load_pos_table(records) {

    const table = document.getElementById("pos_table_excel");

    if (!table) {
        console.error("No se encontró la tabla de PO.");
        return;
    }

    // Limpiar registros anteriores.
    table.innerHTML = "";

    // Reiniciar el checkbox principal.
    reset_select_all();

    // Eliminar la fila de encabezados.
    const rows = records.slice(1);

    // Verificar que cada PO tenga dos filas.
    if (rows.length % 2 !== 0) {
        console.error("El Excel debe tener dos filas por PO.");
        return;
    }

    // Recorrer las PO de dos en dos.
    for (let i = 0; i < rows.length; i += 2) {

        const [tr_quantities, tr_boxes] = create_po_rows(
            rows[i],       // Cantidades
            rows[i + 1]    // Rangos de cajas
        );

        table.appendChild(tr_quantities);
        table.appendChild(tr_boxes);
    }

    // Poner la fecha del filtro (la elegida o la del Excel).
    apply_pos_date_filter();

    // Aplicar los filtros activos una sola vez, al terminar.
    filter_pos();
}


// Fecha en que se subió el Excel por primera vez (la fecha de registro más antigua).
function get_first_upload_date() {

    const dates = Object.values(pos_dates).filter(Boolean).sort();
    return dates[0] ?? "";
}


// Poner en el filtro de fecha la que eligió el usuario, o la del Excel si todavía no elige.
function apply_pos_date_filter() {

    const input = document.getElementById("dpdn_pos_mounth");
    if (!input) return;

    input.value = pos_date_filter ?? get_first_upload_date();

    // Actualizar el texto del botón del calendario.
    const toggle = document.querySelector(".calendar_toggle[data-target='dpdn_pos_mounth']");
    if (toggle && typeof update_calendar_toggle === "function") update_calendar_toggle(toggle);
}


// Construir las dos filas HTML de una PO.
function create_po_rows(quantity_row, box_row) {

    const po_id = quantity_row[0];

    const tr_quantities = document.createElement("tr");
    const tr_boxes = document.createElement("tr");

    // Asociar la fecha de registro a ambas filas.
    const register_date = pos_dates[po_id] ?? get_pos_date();

    tr_quantities.dataset.createdAt = register_date;
    tr_boxes.dataset.createdAt = register_date;


    /* ==========================================
       CHECKBOX ÚNICO POR PO
    ========================================== */

    const td_check = document.createElement("td");
    td_check.rowSpan = 2;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "select_pos_check";
    checkbox.value = po_id ?? "";

    td_check.appendChild(checkbox);
    tr_quantities.appendChild(td_check);


    /* ==========================================
       DATOS DEL EXCEL (15 COLUMNAS)
    ========================================== */

    for (let column = 0; column < EXCEL_COLUMN_COUNT; column++) {
        tr_quantities.appendChild(create_cell(quantity_row[column]));
        tr_boxes.appendChild(create_cell(box_row[column]));
    }


    /* ==========================================
       COLUMNAS ADICIONALES DE CONTROLIX
    ========================================== */

    // Asignación de la PO (si existe).
    const assignment = pos_assignments[po_id];

    // Usuario asignado.
    tr_quantities.appendChild(create_cell(assignment?.name_user ?? "—", 2));

    // Estado con su color.
    tr_quantities.appendChild(create_status_cell(assignment ? "Asignado" : "Pendiente", 2));

    // Tipo de inspección (la más reciente de la PO).
    const inspections = pos_inspections[po_id] ?? [];
    const last_inspection = inspections[inspections.length - 1];

    tr_quantities.appendChild(create_cell(
        last_inspection?.type_name ?? pos_db_types[po_id]?.name_ins ?? "—", 2
    ));


    /* ==========================================
       BOTÓN FECHAS ÚNICO POR PO
    ========================================== */

    const td_dates = document.createElement("td");
    td_dates.rowSpan = 2;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn_po_dates";
    button.dataset.idPo = po_id ?? "";
    button.setAttribute("aria-label", "Ver fechas de PO");

    const icon = document.createElement("i");
    icon.className = "bi bi-calendar3";

    button.appendChild(icon);
    td_dates.appendChild(button);
    tr_quantities.appendChild(td_dates);

    return [tr_quantities, tr_boxes];
}


// Desmarcar el checkbox "Seleccionar todas".
function reset_select_all() {

    const select_all = document.getElementById("select_all_pos");

    if (select_all) {
        select_all.checked = false;
        select_all.indeterminate = false;
    }
}


// Checkbox de todas las PO que cumplen los filtros (de todas las páginas).
let matching_pos_checks = [];


// Obtener los checkbox de las PO que cumplen los filtros, aunque estén en otra página.
function get_visible_pos_checks() {

    return matching_pos_checks.filter(checkbox => checkbox.isConnected);
}


// Marcar o desmarcar todas las PO que cumplen los filtros (todas las páginas).
function toggle_all_pos(checked) {

    get_visible_pos_checks().forEach(checkbox => checkbox.checked = checked);
}


// Actualizar el checkbox principal según las PO marcadas.
function update_select_all() {

    const select_all = document.getElementById("select_all_pos");
    if (!select_all) return;

    // Considerar todas las PO que cumplen los filtros (todas las páginas).
    const checkboxes = get_visible_pos_checks();
    const checked_boxes = checkboxes.filter(checkbox => checkbox.checked);

    // Marcado si todos están seleccionados.
    select_all.checked =
        checkboxes.length > 0 &&
        checked_boxes.length === checkboxes.length;

    // Estado parcial si solo algunos lo están.
    select_all.indeterminate =
        checked_boxes.length > 0 &&
        checked_boxes.length < checkboxes.length;
}



/* -------------------------------------  BLOQUE:  Filtros (búsqueda, estado, mes/año) ------------------------------------- */

// Buscador (POs, Inspecciones, Defectos y Usuarios):
// un número corto se toma como ID exacto; si escriben más números, se busca la PO que empiece así.
// texts: otros datos donde buscar por coincidencia (tipo de inspección, modelo, nombre...).
function matches_id_or_po(search_text, id, po, texts = [], total_rows = 0) {

    if (search_text === "") return true;

    // Cantidad de dígitos que puede tener un ID (ej. 9 registros = 1 dígito, 25 registros = 2).
    const id_digits = Math.max(String(total_rows).length, 1);

    if (/^\d+$/.test(search_text) && search_text.length <= id_digits) {
        return String(id).trim() === search_text;
    }

    return String(po ?? "").trim().toLowerCase().startsWith(search_text) ||
        texts.some(text => String(text ?? "").toLowerCase().includes(search_text));
}


function filter_pos() {

    const table = document.getElementById("pos_table_excel");
    if (!table) return;

    // Texto del buscador.
    const search_text = (document.getElementById("search_pos")?.value ?? "")
        .trim()
        .toLowerCase();

    // Estado seleccionado, convertido al texto de la tabla.
    const status_value = (document.getElementById("options_pos_status")?.value ?? "todos")
        .trim()
        .toLowerCase();

    const status = STATUS_FILTER_MAP[status_value] ?? status_value;

    // Mes y año seleccionados (YYYY-MM).
    const selected_month = document.getElementById("dpdn_pos_mounth")?.value ?? "";

    // Usuario seleccionado (id_user; vacío = Todos).
    const selected_user = document.getElementById("options_user_assing")?.value ?? "";

    // PO que cumplen los filtros: [[fila_cantidades, fila_cajas], ...].
    const matching_pos = [];

    // Recorrer cada PO (dos filas).
    const rows = Array.from(table.querySelectorAll("tr"));

    for (let i = 0; i < rows.length; i += 2) {

        const quantity_row = rows[i];
        const box_row = rows[i + 1];

        if (!box_row) continue;

        const cells = quantity_row.cells;

        // Datos de la PO.
        const id = cells[1]?.textContent.toLowerCase() ?? "";
        const po = cells[2]?.textContent.toLowerCase() ?? "";
        const model = cells[3]?.textContent.toLowerCase() ?? "";
        const po_status = cells[STATUS_CELL_INDEX]?.textContent.trim().toLowerCase() ?? "";

        // Usuario asignado a la PO.
        const po_id = quantity_row.querySelector(".select_pos_check")?.value ?? "";
        const po_user = pos_assignments[po_id]?.id_user ?? "";

        // Comprobar los tres filtros.
        const matches_search = matches_id_or_po(search_text, id, po, [model], rows.length / 2);

        const matches_status =
            status === "todos" ||
            status === "" ||
            po_status === status;

        // Fecha: un día ("2026-11-25") o todo el mes ("2026-11").
        const matches_month =
            selected_month === "" ||
            (quantity_row.dataset.createdAt ?? "").startsWith(selected_month);

        const matches_user =
            selected_user === "" ||
            String(po_user) === String(selected_user);

        // Ocultar ambas filas; la paginación decide cuáles se muestran.
        quantity_row.hidden = true;
        box_row.hidden = true;

        if (matches_search && matches_status && matches_month && matches_user) {
            matching_pos.push([quantity_row, box_row]);
        }
    }


    /* ==========================================
       PAGINACIÓN
    ========================================== */

    // Calcular el total de páginas (mínimo 1).
    const total_pages = Math.max(1, Math.ceil(matching_pos.length / POS_PER_PAGE));

    // Mantener la página actual dentro del rango.
    current_page = Math.min(Math.max(current_page, 1), total_pages);

    // Mostrar solo las PO de la página actual.
    const start = (current_page - 1) * POS_PER_PAGE;

    matching_pos
        .slice(start, start + POS_PER_PAGE)
        .forEach(function ([quantity_row, box_row]) {
            quantity_row.hidden = false;
            box_row.hidden = false;
        });

    // Guardar los checkbox de las PO que cumplen los filtros (de todas las páginas).
    matching_pos_checks = matching_pos
        .map(([quantity_row]) => quantity_row.querySelector(".select_pos_check"))
        .filter(Boolean);

    // Desmarcar solo las PO que ya no cumplen los filtros
    // (las de otras páginas se quedan marcadas).
    document
        .querySelectorAll("#pos_table_excel .select_pos_check")
        .forEach(function (checkbox) {
            if (!matching_pos_checks.includes(checkbox)) checkbox.checked = false;
        });

    update_select_all();

    // Actualizar "Total de registros".
    const total = document.getElementById("pos_total_records");
    if (total) total.textContent = matching_pos.length;

    // Dibujar los botones de página.
    render_pagination(total_pages);
}


// Dibujar los botones Anterior, números de página y Siguiente.
function render_pagination(total_pages) {

    const container = document.querySelector(".pos_pag");
    if (!container) return;

    container.innerHTML = "";

    // Crear un botón de paginación.
    function create_page_button(content, page, label, is_icon = false) {

        const button = document.createElement("button");
        button.type = "button";
        button.dataset.page = page;

        if (is_icon) {
            const icon = document.createElement("i");
            icon.className = content;
            button.appendChild(icon);
            button.setAttribute("aria-label", label);
        } else {
            button.textContent = content;
        }

        return button;
    }

    // Botón Anterior.
    const previous = create_page_button("bi bi-chevron-left", current_page - 1, "Página anterior", true);
    previous.disabled = current_page === 1;
    container.appendChild(previous);

    // Botones de número de página.
    for (let page = 1; page <= total_pages; page++) {

        const button = create_page_button(page, page);

        if (page === current_page) {
            button.classList.add("active");
            button.setAttribute("aria-current", "page");
        }

        container.appendChild(button);
    }

    // Botón Siguiente.
    const next = create_page_button("bi bi-chevron-right", current_page + 1, "Página siguiente", true);
    next.disabled = current_page === total_pages;
    container.appendChild(next);
}

/* -------------------------------------  BLOQUE:  Usuarios ------------------------------------- */

// Usuarios activos obtenidos de la base de datos.
let pos_users = [];


// Consultar los usuarios en PHP.
async function load_pos_users() {

    try {

        const response = await fetch("/sistema_calidad/php/pos.php?action=users");

        // Detener si el servidor respondió con error (404, 500...).
        if (!response.ok) {
            throw new Error(`El servidor respondió ${response.status} (${response.statusText})`);
        }

        const result = await response.json();

        // Verificar que PHP respondió correctamente.
        if (!result.success) {
            throw new Error(result.message || "No se pudieron cargar los usuarios.");
        }

        // Guardar los usuarios y llenar los select.
        pos_users = result.users;
        console.table(pos_users);

    } catch (error) {

        console.error("Error al cargar usuarios:", error);

    }
}

/* -------------------------------------  BLOQUE:  Tipos de inspección ------------------------------------- */
// Tipos de inspección obtenidos de la base de datos.
let pos_inspection_types = [];


// Consultar los tipos de inspección en PHP.
async function load_inspection_types() {

    try {

        // Usa la misma ruta que te funcionó con los usuarios.
        const response = await fetch("/sistema_calidad/php/pos.php?action=inspection_types");

        // Detener si el servidor respondió con error (404, 500...).
        if (!response.ok) {
            throw new Error(`El servidor respondió ${response.status} (${response.statusText})`);
        }

        const result = await response.json();

        // Verificar que PHP respondió correctamente.
        if (!result.success) {
            throw new Error(result.message || "No se pudieron cargar los tipos de inspección.");
        }

        pos_inspection_types = result.inspection_types;

        console.table(pos_inspection_types);

    } catch (error) {

        console.error("Error al cargar tipos de inspección:", error);

    }
}


// Cargar los tipos de inspección al abrir la página.
document.addEventListener("DOMContentLoaded", load_inspection_types);


// Llenar un select con cualquier lista de la base de datos.
function fill_select(select_id, first_text, items = [], value_key, text_key) {

    const select = document.getElementById(select_id);

    if (!select) {
        console.warn("No se encontró el select:", select_id);
        return;
    }

    // Dejar solo la primera opción.
    select.innerHTML = "";
    select.appendChild(new Option(first_text, ""));

    // Agregar una opción por elemento.
    items.forEach(function (item) {
        select.appendChild(new Option(item[text_key], item[value_key]));
    });
}


// Cargar los usuarios al abrir la página.
document.addEventListener("DOMContentLoaded", load_pos_users);



/* -------------------------------------  BLOQUE:  Modales (abrir, cerrar, limpiar) ------------------------------------- */

// Abrir un modal. Con clean = true se vacía el formulario.
function open_form(id_modal, clean = false) {

    const modal = document.getElementById(id_modal);
    if (!modal) return;

    const form = modal.querySelector("form");

    if (form) {
        if (clean) {
            clear_form(form);           // Vaciar campos y errores.
        } else {
            clear_form_errors(form);    // Conservar datos, quitar errores.
        }
    }

    modal.hidden = false;
}


// Cerrar un modal.
function close_form(id_modal) {

    const modal = document.getElementById(id_modal);
    if (!modal) return;

    // El modal Eliminar guarda IDs pendientes: limpiarlos al cerrar.
    if (id_modal === "delete_po_js") {
        delete modal.dataset.idsPo;
    }

    modal.hidden = true;
}


// Quitar mensajes y bordes de error de un formulario.
function clear_form_errors(form) {

    // Ocultar mensajes, conservando su clase CSS.
    form.querySelectorAll("small.input_error").forEach(function (error) {
        error.hidden = true;
        error.textContent = "";
    });

    // Quitar los bordes rojos de los campos.
    form.querySelectorAll(
        "input.input_error, select.input_error, .border_error"
    ).forEach(function (field) {
        field.classList.remove("input_error", "border_error");
    });
}


// Limpiar un formulario completo o un solo campo.
function clear_form(element) {

    if (element.matches("form")) {

        element.reset();
        clear_form_errors(element);

    } else {

        // Quitar el borde rojo del campo corregido.
        element.classList.remove("border_error");

        // Ocultar su mensaje de error.
        const error = element.parentElement.querySelector(".input_error");

        if (error) {
            error.hidden = true;
            error.textContent = "";
        }
    }
}


// Quitar el error de un campo mientras el usuario escribe.
function clear_field_error(field) {

    field.classList.remove("input_error", "border_error");

    const message = field
        .closest(".input_pos_form")
        ?.querySelector("small.input_error");

    if (message) {
        message.hidden = true;
        message.textContent = "";
    }
}



/* -------------------------------------  BLOQUE:  Formularios PO (leer, llenar, convertir) ------------------------------------- */

// Leer los datos del formulario Crear o Editar.
function get_pos_form_data(form) {

    const is_edit = form.id === "form_edit_pos";

    // Elegir el ID según el formulario.
    const get_value = function (create_id, edit_id) {
        const id = is_edit ? edit_id : create_id;
        return form.querySelector(`#${id}`)?.value.trim() ?? "";
    };

    return {
        po: get_value("txt_create_po", "txt_edit_po"),
        model: get_value("txt_new_model", "txt_edit_model"),
        article: get_value("txt_new_art", "txt_edit_art"),
        color: get_value("txt_new_color", "txt_edit_color"),

        xs: get_value("txt_new_xs", "txt_edit_xs"),
        box_xs: get_value("txt_new_bxs", "txt_edit_bxs"),

        s: get_value("txt_new_s", "txt_edit_s"),
        box_s: get_value("txt_new_bs", "txt_edit_bs"),

        m: get_value("txt_new_m", "txt_edit_m"),
        box_m: get_value("txt_new_bm", "txt_edit_bm"),

        l: get_value("txt_new_l", "txt_edit_l"),
        box_l: get_value("txt_new_bl", "txt_edit_bl"),

        xl: get_value("txt_new_xl", "txt_edit_xl"),
        box_xl: get_value("txt_new_bxl", "txt_edit_bxl"),

        xxl: get_value("txt_new_2xl", "txt_edit_2xl"),
        box_2xl: get_value("txt_new_b2xl", "txt_edit_b2xl"),

        xxxl: get_value("txt_new_3xl", "txt_edit_3xl"),
        box_3xl: get_value("txt_new_b3xl", "txt_edit_b3xl"),

        xxxxl: get_value("txt_new_4xl", "txt_edit_4xl"),
        box_4xl: get_value("txt_new_b4xl", "txt_edit_b4xl"),

        rqstd: get_value("txt_new_rqstd", "txt_edit_rqstd"),
        delvd: get_value("txt_new_delvd", "txt_edit_delvd")
    };
}


// Llenar el formulario Editar con los datos de una PO.
function fill_pos_form(form, record) {

    const quantities = record.quantities;
    const boxes = record.boxes;

    const values = {
        txt_edit_po: quantities[1],
        txt_edit_model: quantities[2],
        txt_edit_art: quantities[3],
        txt_edit_color: quantities[4],

        // Cantidades por talla.
        txt_edit_xs: quantities[5],
        txt_edit_s: quantities[6],
        txt_edit_m: quantities[7],
        txt_edit_l: quantities[8],
        txt_edit_xl: quantities[9],
        txt_edit_2xl: quantities[10],
        txt_edit_3xl: quantities[11],
        txt_edit_4xl: quantities[12],

        // Cajas por talla.
        txt_edit_bxs: boxes[5],
        txt_edit_bs: boxes[6],
        txt_edit_bm: boxes[7],
        txt_edit_bl: boxes[8],
        txt_edit_bxl: boxes[9],
        txt_edit_b2xl: boxes[10],
        txt_edit_b3xl: boxes[11],
        txt_edit_b4xl: boxes[12],

        // Totales.
        txt_edit_rqstd: quantities[13],
        txt_edit_delvd: quantities[14]
    };

    Object.entries(values).forEach(function ([id, value]) {
        const field = form.querySelector(`#${id}`);
        if (field) field.value = value ?? "";
    });
}


// Convertir los datos del formulario en las dos filas de una PO.
function pos_form_to_rows(data, po_id) {

    // Primera fila: información y cantidades.
    const quantity_row = [
        po_id,
        data.po,
        data.model,
        data.article,
        data.color,
        data.xs,
        data.s,
        data.m,
        data.l,
        data.xl,
        data.xxl,
        data.xxxl,
        data.xxxxl,
        data.rqstd,
        data.delvd
    ];

    // Segunda fila: cajas por talla.
    const box_row = [
        "", "", "", "", "",
        data.box_xs,
        data.box_s,
        data.box_m,
        data.box_l,
        data.box_xl,
        data.box_2xl,
        data.box_3xl,
        data.box_4xl,
        "", ""
    ];

    return [quantity_row, box_row];
}



/* -------------------------------------  BLOQUE:  Validaciones ------------------------------------- */

function validate_pos_form(form) {

    const fields = form.querySelectorAll("input, select");

    let is_valid = true;
    let first_error = null;
    let has_pair = false;
    let has_size_box_data = false;

    // Prefijo de los IDs según el formulario.
    const prefix = form.id === "form_edit_pos"
        ? "txt_edit_"
        : "txt_new_";

    // Limpiar errores anteriores.
    clear_form_errors(form);


    /* ==========================================
       MOSTRAR UN ERROR EN UN CAMPO
    ========================================== */

    function show_error(field, text) {

        if (!field) return;

        is_valid = false;

        // No reemplazar un error que ya existe.
        if (field.classList.contains("input_error")) return;

        field.classList.add("input_error");

        const message = field
            .closest(".input_pos_form")
            ?.querySelector("small.input_error");

        if (message) {
            message.textContent = text;
            message.hidden = false;
        }

        // Conservar el primer campo incorrecto.
        if (!first_error) first_error = field;
    }


    /* ==========================================
       CAMPOS OBLIGATORIOS Y FORMATOS
    ========================================== */

    fields.forEach(function (field) {

        const value = field.value.trim();

        const is_quantity =
            /^txt_(new|edit)_(xs|s|m|l|xl|2xl|3xl|4xl|rqstd|delvd)$/.test(field.id);

        const is_size =
            /^txt_(new|edit)_(xs|s|m|l|xl|2xl|3xl|4xl)$/.test(field.id);

        const is_box =
            /^txt_(new|edit)_b(xs|s|m|l|xl|2xl|3xl|4xl)$/.test(field.id);

        // Las tallas y cajas son opcionales por separado.
        const is_optional = is_size || is_box;

        // Campos vacíos.
        if (value === "") {
            if (field.required && !is_optional) {
                show_error(field, "Este campo es obligatorio.");
            }
            return;
        }

        // Cantidades numéricas.
        if (is_quantity && !/^\d+$/.test(value)) {
            show_error(field, "Ingrese un número entero válido.");
        }

        // Cajas y rangos.
        if (is_box && !validate_box_range(value)) {
            show_error(field, "Ingrese una caja o rango válido.");
        }
    });


    /* ==========================================
       PAREJAS DE TALLA Y CAJA
    ========================================== */

    SIZES.forEach(function (size_id) {

        const size_field = form.querySelector(`#${prefix}${size_id}`);
        const box_field = form.querySelector(`#${prefix}b${size_id}`);

        if (!size_field || !box_field) return;

        const has_size = size_field.value.trim() !== "";
        const has_box = box_field.value.trim() !== "";

        if (has_size || has_box) {
            has_size_box_data = true;
        }

        // Pareja completa y sin errores.
        if (
            has_size &&
            has_box &&
            !size_field.classList.contains("input_error") &&
            !box_field.classList.contains("input_error")
        ) {
            has_pair = true;
        }

        if (has_size && !has_box) {
            show_error(box_field, "Ingrese la caja correspondiente.");
        }

        if (!has_size && has_box) {
            show_error(size_field, "Ingrese la cantidad correspondiente.");
        }
    });


    /* ==========================================
       EXIGIR AL MENOS UNA PAREJA
    ========================================== */

    // Solo cuando todas las tallas y cajas están vacías.
    if (!has_pair && !has_size_box_data) {
        show_error(
            form.querySelector(`#${prefix}xs`),
            "Ingrese al menos una talla con su respectiva caja."
        );
    }


    // Enfocar el primer error.
    if (first_error) first_error.focus();

    return is_valid;
}


// Validar cajas: "5", "1-10", "1-3, 7, 9-12".
function validate_box_range(value) {

    return value.split(",").every(function (item) {

        const text = item.trim();

        // Aceptar únicamente números o rangos.
        if (!/^\d+(\s*-\s*\d+)?$/.test(text)) return false;

        // Número individual.
        if (!text.includes("-")) return true;

        // Evitar rangos invertidos.
        const [start, end] = text.split("-").map(Number);
        return start <= end;
    });
}



/* -------------------------------------  BLOQUE:  Acciones (crear, editar, eliminar) ------------------------------------- */

// Crear una PO nueva.
function create_pos(form) {

    if (!validate_pos_form(form)) return;

    const data = get_pos_form_data(form);
    console.table(data);

    // Generar ID y registrar la fecha de creación.
    const new_id = get_next_pos_id();
    pos_dates[new_id] = get_pos_date();

    // Agregar las dos filas a los registros.
    pos_records.push(...pos_form_to_rows(data, new_id));

    load_pos_table(pos_records);
    close_form("create_pos_js");

    console.table(pos_records);
}


// Abrir el modal Editar con la PO seleccionada.
function open_edit_pos() {

    const selected = get_selected_pos();

    // Debe haber exactamente una PO seleccionada.
    if (selected.length !== 1) {
        alert(
            selected.length === 0
                ? "Selecciona una PO para editar."
                : "Solo puedes editar una PO a la vez."
        );
        return;
    }

    const po_id = selected[0];
    const record = get_pos_by_id(po_id);

    if (!record) {
        alert("No se encontró la PO seleccionada.");
        return;
    }

    // Guardar el ID en el formulario y llenarlo.
    const form = document.getElementById("form_edit_pos");
    form.dataset.idPo = po_id;

    open_form("edit_pos_js");
    fill_pos_form(form, record);

    console.log("Editar PO con ID:", po_id);
}


// Guardar los cambios de una PO.
function save_edit_pos(form) {

    if (!validate_pos_form(form)) return;

    const po_id = form.dataset.idPo;
    const record = get_pos_by_id(po_id);

    if (!record) {
        alert("No se encontró la PO seleccionada.");
        return;
    }

    const data = get_pos_form_data(form);
    const new_rows = pos_form_to_rows(data, po_id);

    // Reemplazar las dos filas anteriores.
    pos_records.splice(record.index, 2, ...new_rows);

    load_pos_table(pos_records);
    close_form("edit_pos_js");

    console.log("PO actualizada correctamente:", po_id);
    console.table(new_rows);
}


// Abrir el modal Detalle de PO.
async function open_pos_dates(po_id) {

    const record = get_pos_by_id(po_id);

    if (!record) {
        alert("No se encontró la PO seleccionada.");
        return;
    }

    // Número de PO.
    document.getElementById("detail_po_number").textContent =
        record.quantities[1] || "—";

    // Fecha en que se registró la PO.
    document.getElementById("detail_date_register").textContent =
        format_pos_date(pos_dates[po_id]);

    // Usuario y fecha de asignación.
    const assignment = pos_assignments[po_id];

    document.getElementById("detail_po_user").textContent =
        assignment?.name_user ?? "—";

    document.getElementById("detail_date_assign").textContent =
        format_pos_date(assignment?.assigned_at);

    // Inicio y fin: los guarda el inspector con Iniciar PO y Finalizar PO (inspección más reciente).
    document.getElementById("detail_date_start").textContent = "—";
    document.getElementById("detail_date_end").textContent = "—";

    open_form("dates_po_js");

    await load_inspections_from_db();

    const last_inspection = pos_inspections[po_id]?.at(-1);

    document.getElementById("detail_date_start").textContent =
        last_inspection?.started_at ? format_db_date_time(last_inspection.started_at) : "—";

    document.getElementById("detail_date_end").textContent =
        last_inspection?.finished_at ? format_db_date_time(last_inspection.finished_at) : "—";

    console.log("Detalle de PO con ID:", po_id);
}


// Sumar las piezas de la PO (XS a 4XL).
function get_pos_quantity(po_id) {

    const record = get_pos_by_id(po_id);
    if (!record) return 0;

    // Las tallas están en las columnas 5 a 12 de la fila de cantidades.
    return record.quantities
        .slice(5, 13)
        .reduce(function (sum, value) {

            // Quitar comas de miles ("1,200") y tratar vacíos como 0.
            const number = Number(String(value ?? "").replace(/,/g, ""));

            return sum + (Number.isFinite(number) ? number : 0);

        }, 0);
}


// Abrir el modal Asignar inspección con las PO seleccionadas.
function open_assign_ins() {

    const selected = get_selected_pos();

    // Debe haber al menos una PO seleccionada.
    if (selected.length === 0) {
        alert("Selecciona al menos una PO para asignar la inspección.");
        return;
    }


    // Si alguna ya tiene una inspección Pendiente, al guardar se reemplaza (por si se equivocaron).


    /* ==========================================
       MOSTRAR DATOS EN EL MODAL
    ========================================== */

    // Abrir el modal con el formulario limpio.
    open_form("assign_ins_js", true);

    // Inspectores para "Aplicar a las marcadas" (con la opción de quitarlo).
    fill_select("bulk_qty_user", "Inspector", pos_users, "id_user", "name_user");
    add_clear_option("bulk_qty_user", "— Quitar usuario —");

    // Llenar el select con todos los tipos de inspección.
    fill_select(
        "inspection_type",
        "Seleccione una inspección",
        pos_inspection_types,
        "id_ins_type",
        "name_ins"
    );

    // El tipo de arriba se aplica a las PO marcadas con "Aplicar" (cada fila muestra el suyo).
    add_clear_option("inspection_type", "— Quitar inspección —");
    document.getElementById("inspection_type").value = "";

    // Guardar los IDs para usarlos al guardar.
    document.getElementById("form_assign_ins").dataset.idsPo = JSON.stringify(selected);

    // Mostrar cuántas PO se seleccionaron.
    document.getElementById("inspection_po_count").textContent = selected.length;

    // "Aplicar a las marcadas" empieza vacío y todas las filas marcadas.
    document.getElementById("select_all_qty").checked = true;
    document.getElementById("select_all_qty").indeterminate = false;
    document.getElementById("bulk_qty_type").value = "";
    document.getElementById("bulk_qty_parts").value = "";
    document.getElementById("bulk_qty_parts").disabled = true;

    // Una fila por PO con su cantidad y particiones (las que ya tenía, al reasignar).
    const body = document.getElementById("inspection_qty_body");
    body.innerHTML = "";

    selected.forEach(function (po_id) {

        const tr = document.createElement("tr");
        tr.dataset.idPo = po_id;

        // Checkbox para "Aplicar a las marcadas" (marcado por defecto).
        const td_check = document.createElement("td");
        const check = document.createElement("input");
        check.type = "checkbox";
        check.className = "qty_row_check";
        check.checked = true;
        check.setAttribute("aria-label", "Marcar PO");
        td_check.appendChild(check);
        tr.appendChild(td_check);

        // PO y cantidad fija de prendas (suma de XS a 4XL).
        tr.appendChild(create_cell(get_pos_by_id(po_id)?.quantities[1] ?? po_id));
        tr.appendChild(create_cell(get_pos_quantity(po_id).toLocaleString("es-MX")));

        // Inspector como texto (el que ya tenía la PO, al reasignar); se cambia con "Aplicar a las marcadas".
        const assignment = pos_assignments[po_id];
        const td_user = create_cell(assignment?.name_user ?? "—");

        td_user.className = "qty_row_user";
        tr.dataset.idUser = assignment?.id_user ?? "";
        tr.dataset.userName = assignment?.name_user ?? "";
        tr.appendChild(td_user);

        // Cantidad y particiones como texto (las que ya tenía la PO); se cambian con "Aplicar a las marcadas".
        tr.dataset.qtyType = pos_qty_types[po_id] ?? "";
        tr.dataset.qtyParts = pos_qty_parts[po_id] ?? "";

        const td_type = create_cell("");
        td_type.className = "qty_row_type";

        const td_parts = create_cell("");
        td_parts.className = "qty_row_parts";

        // Tipo de inspección actual de la PO (al reasignar); se cambia con "Aplicar a las marcadas".
        const last_type = pos_inspections[po_id]?.at(-1);

        tr.dataset.idInsType = String(last_type?.id_ins_type ?? pos_db_types[po_id]?.id_ins_type ?? "");
        tr.dataset.typeName = last_type?.type_name ?? pos_db_types[po_id]?.name_ins ?? "";

        const td_inspection = create_cell(tr.dataset.typeName || "—");
        td_inspection.className = "qty_row_inspection";

        tr.append(td_type, td_parts, td_inspection);
        body.appendChild(tr);

        show_qty_row(tr);
    });

    console.log("Asignar inspección a PO con ID:", selected);
}


// Actualizar el número rojo de Defectos con las inspecciones rechazadas.
function update_defects_badge() {

    const badge = document.getElementById("defects_badge");
    if (!badge) return;

    // Contar las inspecciones rechazadas que todavía no tienen defectos registrados.
    const total = Object.values(pos_inspections)
        .flat()
        .filter(inspection => inspection.result === "Rechazado" && !inspection.defect_details?.length)
        .length;

    badge.textContent = total;
    badge.setAttribute("aria-label", `${total} pendientes`);

    // Ocultar el número cuando no hay rechazadas.
    badge.hidden = total === 0;
}


// Guardar la misma inspección en cada PO seleccionada (queda Pendiente).
// Crear (o corregir si sigue Pendiente) la inspección en ins_aqls. Regresa su id_ins_aql.
// Agregar al final de un select la opción para dejar el dato en blanco.
function add_clear_option(id_select, text) {

    const select = document.getElementById(id_select);
    if (!select) return;

    const option = document.createElement("option");
    option.value = "clear";
    option.textContent = text;
    select.appendChild(option);
}


// Mostrar en la fila la cantidad y las particiones guardadas en su dataset.
function show_qty_row(tr) {

    tr.querySelector(".qty_row_type").textContent = tr.dataset.qtyType || "—";
    tr.querySelector(".qty_row_parts").textContent =
        tr.dataset.qtyType === "Parcial" && tr.dataset.qtyParts ? tr.dataset.qtyParts : "—";
}


// "Aplicar a las marcadas": poner el mismo inspector, cantidad y particiones en las filas marcadas.
function apply_bulk_qty() {

    const ins_select = document.getElementById("inspection_type");
    const user = document.getElementById("bulk_qty_user").value;
    const type = document.getElementById("bulk_qty_type").value;
    const parts = document.getElementById("bulk_qty_parts").value.trim();

    if (ins_select.value === "" && user === "" && type === "") {
        alert("Selecciona un tipo de inspección, un usuario o una cantidad para aplicar.");
        return;
    }

    // Parcial pide 2 particiones o más.
    if (type === "Parcial" && (!/^\d+$/.test(parts) || Number(parts) < 2)) {
        alert("Escribe en cuántas partes se dividió la PO (2 o más).");
        document.getElementById("bulk_qty_parts").focus();
        return;
    }

    const checked = document.querySelectorAll("#inspection_qty_body .qty_row_check:checked");

    if (checked.length === 0) {
        alert("Marca al menos una PO para aplicar.");
        return;
    }

    checked.forEach(function (check) {

        const tr = check.closest("tr");

        // Inspector: quitarlo, o guardarlo en la fila y mostrar su nombre.
        if (user === "clear") {
            tr.dataset.idUser = "";
            tr.dataset.userName = "";
            tr.querySelector(".qty_row_user").textContent = "—";
        } else if (user !== "") {
            const user_select = document.getElementById("bulk_qty_user");
            tr.dataset.idUser = user;
            tr.dataset.userName = user_select.options[user_select.selectedIndex].text;
            tr.querySelector(".qty_row_user").textContent = tr.dataset.userName;
        }

        // Tipo de inspección: quitarlo, o guardarlo en la fila.
        if (ins_select.value === "clear") {
            tr.dataset.idInsType = "";
            tr.dataset.typeName = "";
            tr.querySelector(".qty_row_inspection").textContent = "—";
        } else if (ins_select.value !== "") {
            tr.dataset.idInsType = ins_select.value;
            tr.dataset.typeName = ins_select.options[ins_select.selectedIndex].text;
            tr.querySelector(".qty_row_inspection").textContent = tr.dataset.typeName;
        }

        // Cantidad y particiones (vacío al quitarla).
        if (type !== "") {
            tr.dataset.qtyType = type === "clear" ? "" : type;
            tr.dataset.qtyParts = type === "Parcial" ? parts : "";
            show_qty_row(tr);
        }

        tr.classList.remove("invalid");

        // Desmarcar la fila para seguir con las demás (por ejemplo, otro inspector).
        check.checked = false;
    });

    update_select_all_qty();
}


// Actualizar el checkbox principal de la tablita.
function update_select_all_qty() {

    const select_all = document.getElementById("select_all_qty");
    if (!select_all) return;

    const checks = document.querySelectorAll("#inspection_qty_body .qty_row_check");
    const checked = document.querySelectorAll("#inspection_qty_body .qty_row_check:checked");

    select_all.checked = checks.length > 0 && checked.length === checks.length;
    select_all.indeterminate = checked.length > 0 && checked.length < checks.length;
}


async function assign_inspection_in_db(po_number, id_ins_type, id_ins_aql = null, qty_type = null, qty_parts = null, id_user = null) {

    const response = await fetch("/sistema_calidad/php/pos.php?action=assign_inspection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            number_po: po_number,
            id_ins_type: Number(id_ins_type),
            id_ins_aql: id_ins_aql,
            qty_type: qty_type,
            qty_parts: qty_parts,
            id_user: id_user
        })
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
        throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
    }

    return result.id_ins_aql;
}


async function save_inspection(form) {

    // Traer primero las inspecciones guardadas (para corregir la Pendiente y no duplicarla).
    await load_inspections_from_db();

    const qty_error = document.getElementById("error_inspection_quantity");

    if (qty_error) {
        qty_error.hidden = true;
        qty_error.textContent = "";
    }


    /* ==========================================
       VALIDAR ANTES DE GUARDAR
    ========================================== */

    // Datos de cada fila. Una fila con tipo de inspección necesita usuario y cantidad;
    // sin tipo, se guardan el usuario y la cantidad como estén (vacío = quitarlos).
    const rows = [];
    let first_invalid = null;

    document.querySelectorAll("#inspection_qty_body tr").forEach(function (tr) {

        const row = {
            po_id: tr.dataset.idPo,
            id_user: tr.dataset.idUser ?? "",
            name_user: tr.dataset.userName ?? "",
            id_ins_type: tr.dataset.idInsType ?? "",
            type_name: tr.dataset.typeName ?? "",
            qty_type: tr.dataset.qtyType ?? "",
            qty_parts: tr.dataset.qtyType === "Parcial" ? Number(tr.dataset.qtyParts) : null
        };

        const valid_parts = row.qty_type !== "Parcial" || (Number.isInteger(row.qty_parts) && row.qty_parts >= 2);
        const valid = valid_parts && (row.id_ins_type === "" || (row.id_user !== "" && row.qty_type !== ""));

        tr.classList.toggle("invalid", !valid);

        if (!valid && !first_invalid) {
            first_invalid = document.getElementById(row.id_user === "" ? "bulk_qty_user" : "bulk_qty_type");
        }

        rows.push(row);
    });

    if (first_invalid) {

        if (qty_error) {
            qty_error.textContent = "Revisa las filas en rojo: las PO con inspección necesitan usuario y cantidad (Total o Parcial con sus particiones).";
            qty_error.hidden = false;
        }

        first_invalid.focus();
        return;
    }


    /* ==========================================
       GUARDAR CADA PO
    ========================================== */

    const button = document.getElementById("btn_save_inspection");
    if (button) button.disabled = true;

    // PO que no se pudieron guardar en la base de datos.
    const failed = [];

    for (const row of rows) {

        const po_id = row.po_id;
        const po_number = get_pos_by_id(po_id)?.quantities[1] ?? "—";
        const history = pos_inspections[po_id] ?? [];
        const last = history.at(-1);
        const is_pending = last?.result === "Pendiente";

        // Crear una inspección nueva solo si la PO no tiene una Pendiente y el tipo cambió (o no tenía).
        const type_changed = String(last?.id_ins_type ?? "") !== String(row.id_ins_type);
        const assign = row.id_ins_type !== "" && (is_pending || !last || type_changed);

        // Quitar la inspección Pendiente si se dejó sin tipo.
        const remove_pending = row.id_ins_type === "" && is_pending;

        try {

            if (assign) {

                // Guardar en ins_aqls (crear la fila o corregir la Pendiente) con usuario y cantidad.
                const id_ins_aql = await assign_inspection_in_db(
                    po_number, row.id_ins_type, is_pending ? (last.id_ins_aql ?? null) : null,
                    row.qty_type, row.qty_parts, row.id_user
                );

                const type_data = pos_inspection_types.find(item => String(item.id_ins_type) === String(row.id_ins_type));

                const data = {
                    id_ins_aql: id_ins_aql,
                    id_ins_type: row.id_ins_type,
                    division: type_data?.division ?? "—",
                    type_name: type_data?.name_ins ?? row.type_name,
                    level: type_data?.level ?? "—",
                    id_inspector: row.id_user,
                    inspector: row.name_user,
                    date_time: get_date_time()
                };

                if (is_pending) {
                    Object.assign(last, data);
                } else {
                    pos_inspections[po_id] = history;
                    history.push({
                        id: next_inspection_id++,
                        po_id: po_id,
                        po_number: po_number,
                        created_at: get_pos_date(),
                        ...data,

                        // Se llenan al registrar el resultado en Inspecciones.
                        defects: null,
                        load_size: null,
                        sample_size: null,
                        result: "Pendiente",
                        result_date_time: null,
                        id_aql: null,
                        started_at: null,
                        finished_at: null
                    });
                }

                pos_db_types[po_id] = { id_ins_type: row.id_ins_type, name_ins: data.type_name };

            } else {

                // Sin inspección nueva: guardar usuario y cantidad (y quitar la Pendiente si se pidió).
                const response = await fetch("/sistema_calidad/php/pos.php?action=update_po_assignment", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        number_po: po_number,
                        id_user: row.id_user || null,
                        qty_type: row.qty_type || null,
                        qty_parts: row.qty_parts,
                        remove_id_ins_aql: remove_pending ? (last.id_ins_aql ?? null) : null
                    })
                });

                const result = await response.json().catch(() => null);

                if (!response.ok || !result?.success) {
                    throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
                }

                if (remove_pending) {

                    history.pop();

                    // El tipo de la PO vuelve al de su inspección anterior (o ninguno).
                    const previous = history.at(-1);

                    if (previous) pos_db_types[po_id] = { id_ins_type: String(previous.id_ins_type), name_ins: previous.type_name };
                    else delete pos_db_types[po_id];
                }
            }

        } catch (error) {
            console.error(`Error al guardar la asignación de la PO ${po_number}:`, error);
            failed.push(`${po_number}: ${error.message}`);
            continue;
        }

        // Usuario asignado (conservar la fecha si no cambió; vacío = sin usuario).
        const previous_user = pos_assignments[po_id];

        if (row.id_user === "") {
            delete pos_assignments[po_id];
        } else {
            pos_assignments[po_id] = {
                id_user: row.id_user,
                name_user: row.name_user,
                assigned_at: previous_user && String(previous_user.id_user) === String(row.id_user)
                    ? previous_user.assigned_at
                    : get_pos_date()
            };
        }

        // Cantidad de la PO (la usa el documento de Resumen; vacío = sin cantidad).
        if (row.qty_type === "") delete pos_qty_types[po_id];
        else pos_qty_types[po_id] = row.qty_type;

        if (row.qty_type === "Parcial") pos_qty_parts[po_id] = row.qty_parts;
        else delete pos_qty_parts[po_id];
    }

    if (button) button.disabled = false;

    // Actualizar el número de Defectos.
    update_defects_badge();

    // Mostrar los cambios en la tabla de PO.
    load_pos_table(pos_records);

    close_form("assign_ins_js");

    if (failed.length > 0) {
        alert(`No se pudo guardar la asignación de estas PO:\n\n${failed.join("\n")}`);
    }

    console.log("Asignación guardada en PO con ID:", rows.map(row => row.po_id));
}


// Abrir el modal de confirmación para eliminar.
function open_delete_pos() {

    const selected = get_selected_pos();

    if (selected.length === 0) {
        alert("Selecciona al menos una PO para eliminar.");
        return;
    }

    const modal = document.getElementById("delete_po_js");

    if (!modal) {
        console.error("No se encontró el modal Eliminar PO.");
        return;
    }

    // Guardar los ID en el modal.
    modal.dataset.idsPo = JSON.stringify(selected);

    open_form("delete_po_js");

    console.log("PO seleccionadas para eliminar:", selected);
}


// Confirmar y eliminar las PO seleccionadas.
function confirm_delete_pos() {

    const modal = document.getElementById("delete_po_js");
    const po_ids = JSON.parse(modal?.dataset.idsPo || "[]");

    if (po_ids.length === 0) {
        alert("No hay PO seleccionadas para eliminar.");
        return;
    }

    po_ids.forEach(function (po_id) {

        const record = get_pos_by_id(po_id);
        if (!record) return;

        // Eliminar las dos filas y su fecha.
        pos_records.splice(record.index, 2);
        delete pos_dates[po_id];

        // Eliminar su historial de inspecciones.
        delete pos_inspections[po_id];

        // Actualizar el número de Defectos.
        update_defects_badge();

        // Eliminar su asignación.
        delete pos_assignments[po_id];
    });

    load_pos_table(pos_records);
    close_form("delete_po_js");   // También limpia los IDs pendientes.

    console.log("PO eliminadas:", po_ids);
}



/* -------------------------------------  BLOQUE:  Guardar en la base de datos ------------------------------------- */

// Convertir un valor del Excel en número ("1,200" → 1200; vacío → null).
function to_number(value) {

    const text = String(value ?? "").replace(/,/g, "").trim();

    if (text === "") return null;

    const number = Number(text);

    return Number.isFinite(number) ? number : null;
}


// Separar una caja o rango: "41" → 41 / 41, "40-45" → 40 / 45.
function parse_box_range(value) {

    const text = String(value ?? "").trim();

    if (text === "") {
        return { min_box: null, max_box: null };
    }

    const [start, end = start] = text.split("-").map(part => to_number(part));

    return { min_box: start, max_box: end };
}


// Preparar las PO de la tabla para enviarlas a PHP.
function build_pos_payload() {

    const pos = [];

    // Omitir el encabezado y recorrer las PO de dos en dos.
    for (let i = 1; i < pos_records.length; i += 2) {

        const quantity_row = pos_records[i];
        const box_row = pos_records[i + 1] ?? [];
        const po_id = quantity_row[0];


        /* ==========================================
           TALLAS CON SUS PIEZAS Y CAJAS
        ========================================== */

        const sizes = {};

        // Las tallas están en las columnas 5 a 12.
        PO_HEADER.slice(5, 13).forEach(function (size_name, offset) {

            const column = 5 + offset;
            const pieces = to_number(quantity_row[column]);

            // Omitir tallas vacías.
            if (!pieces) return;

            sizes[size_name] = {
                pieces: pieces,
                ...parse_box_range(box_row[column])
            };
        });


        /* ==========================================
           DATOS GENERALES DE LA PO
        ========================================== */

        pos.push({
            number_po: String(quantity_row[1] ?? "").trim(),
            model: String(quantity_row[2] ?? "").trim(),
            article: String(quantity_row[3] ?? "").trim(),
            color: String(quantity_row[4] ?? "").trim(),
            rqstd: to_number(quantity_row[13]),
            delvd: to_number(quantity_row[14]),
            id_user: pos_assignments[po_id]?.id_user ?? null,

            // Tipo de la inspección más reciente (null si todavía no tiene).
            id_ins_type: pos_inspections[po_id]?.at(-1)?.id_ins_type ?? pos_db_types[po_id]?.id_ins_type ?? null,

            // Cantidad: Total o Parcial (null si todavía no se elige).
            qty_type: pos_qty_types[po_id] ?? null,
            qty_parts: pos_qty_types[po_id] === "Parcial" ? (pos_qty_parts[po_id] ?? null) : null,

            sizes: sizes
        });
    }

    return pos;
}


// Traer de la base de datos las PO guardadas y dibujarlas en la tabla.
async function load_pos_from_db() {

    try {

        const response = await fetch("/sistema_calidad/php/pos.php?action=list_pos", { cache: "no-store" });

        if (!response.ok) {
            throw new Error(`El servidor respondió ${response.status} (${response.statusText})`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "No se pudieron cargar las PO.");
        }

        // Armar las filas igual que las del Excel: encabezado y dos filas por PO.
        const records = [PO_HEADER];

        pos_dates = {};
        pos_assignments = {};
        pos_db_types = {};
        pos_qty_types = {};

        result.pos.forEach(function (po) {

            const po_id = String(po.id_po);
            const quantity_row = [po_id, po.number_po, po.model_po, po.art_po, po.color_po];
            const box_row = ["", "", "", "", ""];

            // Tallas: piezas en la primera fila y rango de cajas en la segunda.
            PO_HEADER.slice(5, 13).forEach(function (size_name) {

                const size = po.sizes?.[size_name];

                quantity_row.push(size ? String(size.pieces) : "");

                if (!size || size.min_box === null) {
                    box_row.push("");
                } else {
                    box_row.push(size.min_box === size.max_box ? `${size.min_box}` : `${size.min_box}-${size.max_box}`);
                }
            });

            quantity_row.push(String(po.unit_rqstd ?? ""), String(po.unit_delvd ?? ""));
            box_row.push("", "");

            records.push(quantity_row, box_row);

            // Fecha de registro y usuario asignado.
            pos_dates[po_id] = po.created_at ?? get_pos_date();

            // Cantidad guardada (Total o Parcial).
            if (po.qty_type) pos_qty_types[po_id] = po.qty_type;
            if (po.qty_parts) pos_qty_parts[po_id] = Number(po.qty_parts);

            // Tipo de inspección guardado.
            if (po.id_ins_type) {
                pos_db_types[po_id] = { id_ins_type: String(po.id_ins_type), name_ins: po.name_ins ?? "—" };
            }

            if (po.id_user) {
                pos_assignments[po_id] = {
                    id_user: String(po.id_user),
                    name_user: po.name_user ?? "",
                    assigned_at: po.updated_at ?? pos_dates[po_id]
                };
            }
        });

        pos_records = records;
        current_page = 1;
        pos_date_filter = null;

        // Dibujar solo si la tabla de POs está en pantalla.
        if (document.getElementById("pos_table_excel")) load_pos_table(pos_records);

        // Lo que viene de la base de datos ya está guardado: no avisar al salir.
        last_saved_pos = JSON.stringify(build_pos_payload());

    } catch (error) {

        console.error("Error al cargar las PO de la base de datos:", error);
    }
}


// Enviar las PO a PHP para guardarlas.
async function save_pos_to_db() {

    const pos = build_pos_payload();

    if (pos.length === 0) {
        alert("No hay PO para guardar.");
        return;
    }


    // PO sin usuario: se pueden guardar y asignarlo otro día (se avisa al final).
    const without_user = pos.filter(po => !po.id_user).length;

    // Evitar que se presione dos veces mientras se guarda.
    const button = document.getElementById("btn_save_pos");
    if (button) button.disabled = true;

    try {

        const response = await fetch("/sistema_calidad/php/pos.php?action=save_pos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pos: pos })
        });

        // PHP responde JSON también cuando hay error (400, 500).
        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
            throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
        }

        // Recordar lo que quedó guardado para saber si hay cambios pendientes.
        last_saved_pos = JSON.stringify(build_pos_payload());

        // Un solo mensaje con el resumen del guardado.
        let message =
            `PO's guardadas: ${pos.length}\n` +
            `Nuevas: ${result.inserted ?? 0} · Actualizadas: ${result.updated ?? 0}`;

        if (without_user > 0) {
            message +=
                `\n\n${without_user} de ${pos.length} no tienen usuario asignado.\n` +
                `Podrás asignarlas después.`;
        }

        alert(message);
        console.log("PO guardadas:", result);

    } catch (error) {

        console.error("Error al guardar las PO:", error);
        alert(error.message);

    } finally {

        // Volver a habilitar el botón.
        if (button) button.disabled = false;

    }
}



// Saber si hay PO con cambios que todavía no se suben a la base de datos.
function has_unsaved_pos() {
    return JSON.stringify(build_pos_payload()) !== last_saved_pos;
}


// Preguntar antes de salir de Po's si hay cambios sin guardar.
// Regresa true si se puede salir.
function confirm_leave_pos() {

    // Solo aplica cuando se está en la opción Po's.
    if (!document.getElementById("pos_table_js")) return true;

    if (!has_unsaved_pos()) return true;

    return confirm(
        "La información de las PO aún no se ha subido a la base de datos.\n" +
        "Si sales, se conservará solo mientras no recargues la página.\n\n" +
        "¿Deseas salir de todos modos?"
    );
}


// Avisar si se recarga o cierra la página con cambios sin guardar.
window.addEventListener("beforeunload", function (event) {

    if (has_unsaved_pos()) {
        event.preventDefault();
        event.returnValue = "";
    }
});



/* -------------------------------------  BLOQUE:  Eventos ------------------------------------- */

/* ==========================================
   FOCUSIN
========================================== */

document.addEventListener("focusin", function (event) {

    const target = event.target;

    // Llenar el filtro de usuarios si todavía no tiene opciones.
    if (target.matches("#options_user_assing") && target.options.length <= 1) {
        fill_select("options_user_assing", "Todos", pos_users, "id_user", "name_user");
    }
});

/* ==========================================
   CHANGE
========================================== */

document.addEventListener("change", function (event) {

    const target = event.target;

    // Cargar archivo Excel.
    if (target.matches("#file_pos_excel")) {

        load_excel(target.files[0]);

        // Permitir seleccionar nuevamente el mismo archivo.
        target.value = "";
    }

    // Asignar PO: marcar todas las filas o una.
    if (target.matches("#select_all_qty")) {
        document.querySelectorAll("#inspection_qty_body .qty_row_check")
            .forEach(check => check.checked = target.checked);
    }

    if (target.matches("#inspection_qty_body .qty_row_check")) {
        update_select_all_qty();
    }

    // Asignar PO: "Aplicar a las marcadas" solo pide particiones con Parcial.
    if (target.matches("#bulk_qty_type")) {
        const bulk_parts = document.getElementById("bulk_qty_parts");
        bulk_parts.disabled = target.value !== "Parcial";
        if (bulk_parts.disabled) bulk_parts.value = "";
    }

    // Seleccionar todas las PO.
    if (target.matches("#select_all_pos")) {
        toggle_all_pos(target.checked);
    }

    // Actualizar el checkbox principal.
    if (target.matches("#pos_table_excel .select_pos_check")) {
        update_select_all();
    }

    // Filtros de estado y mes/año.
    if (target.matches("#options_pos_status, #dpdn_pos_mounth")) {

        // Recordar la fecha elegida (también "Limpiar").
        if (target.matches("#dpdn_pos_mounth")) pos_date_filter = target.value;

        current_page = 1;
        filter_pos();
    }

    // Filtro de usuario asignado.
    if (target.matches("#options_user_assing")) {
        current_page = 1;
        filter_pos();
    }
});


/* ==========================================
   INPUT
========================================== */

document.addEventListener("input", function (event) {

    const target = event.target;

    // Buscador de PO.
    if (target.matches("#search_pos")) {
        current_page = 1;
        filter_pos();
    }

    // Quitar errores al escribir en los formularios.
    if (target.matches(".pos_form input, .pos_form select")) {
        clear_field_error(target);
    }
});


/* ==========================================
   CLICK
========================================== */

document.addEventListener("click", function (event) {

    const target = event.target;

    // Cerrar el modal donde se presionó X o Cancelar.
    const close_button = target.closest(".btn_x_modal, .btn_cancel_po");

    if (close_button) {

        const modal = close_button.closest(
            MODAL_IDS.map(id => `#${id}`).join(", ")
        );

        if (modal) close_form(modal.id);

        return;
    }

    // Paginación: cambiar de página.
    const page_button = target.closest(".pos_pag button");

    if (page_button) {

        if (!page_button.disabled) {
            current_page = Number(page_button.dataset.page);
            filter_pos();
        }

        return;
    }

    // Modal Fechas de PO.
    const dates_button = target.closest(".btn_po_dates");

    if (dates_button) {
        open_pos_dates(dates_button.dataset.idPo);
        return;
    }

    // Botones de la barra de acciones.
    if (target.closest("#btn_new_pos")) return open_form("create_pos_js", true);
    if (target.closest("#btn_edit_pos")) return open_edit_pos();
    if (target.closest("#btn_delete_pos")) return open_delete_pos();
    if (target.closest("#btn_confirm_delete")) return confirm_delete_pos();
    if (target.closest("#btn_type_ins")) return open_assign_ins();
    if (target.closest("#btn_apply_qty")) return apply_bulk_qty();
    if (target.closest("#btn_save_pos")) return save_pos_to_db();
});


/* ==========================================
   SUBMIT
========================================== */

document.addEventListener("submit", function (event) {

    const target = event.target;

    if (target.matches("#form_create_pos")) {
        event.preventDefault();
        create_pos(target);
    }

    if (target.matches("#form_edit_pos")) {
        event.preventDefault();
        save_edit_pos(target);
    }

    // Asignar PO: guardar inspector, inspección y cantidades.
    if (target.matches("#form_assign_ins")) {
        event.preventDefault();
        save_inspection(target);
    }
});