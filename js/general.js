/* -------------------------------------  BLOQUE:  Opción General (evidencias) ------------------------------------- */

// Este archivo usa variables y funciones de pos.js
// (pos_inspections, get_pos_by_id, get_date_time y assign_inspection_in_db), por eso se carga DESPUÉS de pos.js en dashboard_admin.html.


// Nombre de cada renglón de evidencias (también es el texto que se guarda en des_gnrl de img_gnrls).
const EVIDENCE_LABELS = {
    measures_photo: "Foto de medidas",
    china_hangtag: "Etiqueta colgante China",
    special_packaging: "Foto de empaque especial",
    compare_sample: "Comparar muestra vs. producto real",
    defect_photo: "Foto del defecto",
    exceptional_approval: "Aprobación de desarrollo excepcional vs. producto real",
    others: "Otros"
};

// Fotos de la inspección elegida mientras se editan: { china_hangtag: [File, { photo_path }], others: [File] ... }
// File = foto nueva; { photo_path } = foto ya guardada en la base de datos.
let evidence_photos = {};

// PO e inspección elegidas en el select.
let evidence_po_id = null;
let evidence_index = null;

// Direcciones temporales de las miniaturas (para liberarlas al cambiar de PO).
let evidence_urls = [];


// Preparar la opción General al abrirla.
async function init_general_module() {

    // Traer las inspecciones guardadas (después de F5 o de iniciar sesión).
    await load_inspections_from_db();

    fill_evidence_pos();
    load_evidence_po(null);
}


// Clave del renglón (china_hangtag) según el nombre de la categoría ("Etiqueta colgante China").
function get_evidence_item(category) {

    const name = String(category ?? "").trim().toLowerCase();

    return Object.keys(EVIDENCE_LABELS)
        .find(item => EVIDENCE_LABELS[item].toLowerCase() === name) ?? "others";
}


// Evidencias guardadas de una inspección: { china_hangtag: [{ photo_path }] ... }
function get_inspection_evidence(inspection) {

    const evidence = {};

    (inspection?.general_rows ?? []).forEach(function (row) {
        (evidence[get_evidence_item(row.category)] ??= []).push({ photo_path: row.photo_path });
    });

    return evidence;
}


// Evidencias de todas las inspecciones de una PO (las usa Resumen): { china_hangtag: [{ photo_path, attempt }] ... }
function get_po_evidence(po_id) {

    const evidence = {};

    (pos_inspections[po_id] ?? []).forEach(function (inspection, index) {

        Object.entries(get_inspection_evidence(inspection)).forEach(function ([item, photos]) {
            photos.forEach(photo => (evidence[item] ??= []).push({ ...photo, attempt: index + 1 }));
        });
    });

    return evidence;
}


// Fecha de la evidencia más reciente de una PO (la usa Resumen).
function get_po_evidence_date(po_id) {

    const dates = (pos_inspections[po_id] ?? [])
        .flatMap(inspection => inspection.general_rows ?? [])
        .map(row => row.created_at)
        .filter(Boolean)
        .sort();

    return dates.length > 0 ? format_db_date_time(dates.at(-1)) : null;
}


/* ==========================================
   SELECT DE PO ASIGNADAS
========================================== */

// Número de la PO (columna "POs Adidas").
function get_evidence_po_number(po_id) {
    return get_pos_by_id(po_id)?.quantities[1] ?? pos_inspections[po_id]?.at(-1)?.po_number ?? po_id;
}


// Llenar el select con cada inspección de las PO que ya tienen un tipo de inspección asignado.
// Valor: "po_id|posición" (la reinspección tiene sus propias evidencias).
function fill_evidence_pos() {

    const select = document.getElementById("evidence_po");
    if (!select) return;

    select.innerHTML = '<option value="">Seleccione una PO</option>';

    Object.entries(pos_inspections)
        .filter(([po_id, inspections]) => inspections.length > 0)
        .forEach(function ([po_id, inspections]) {

            inspections.forEach(function (inspection, index) {

                const kind = index === 0 ? "Inspección" : `Reinspección ${index + 1}`;

                const option = document.createElement("option");
                option.value = `${po_id}|${index}`;
                option.textContent = `PO ${get_evidence_po_number(po_id)} · ${kind} · ${inspection.type_name}`;
                select.appendChild(option);
            });
        });
}


// Inspección elegida en el select.
function get_evidence_inspection() {
    return evidence_po_id ? (pos_inspections[evidence_po_id] ?? [])[evidence_index] ?? null : null;
}


// Mostrar los datos y las fotos de la inspección elegida ("po_id|posición").
function load_evidence_po(value) {

    const [po_id, index] = String(value ?? "").split("|");

    evidence_po_id = po_id || null;
    evidence_index = po_id ? Number(index) : null;

    const inspection = get_evidence_inspection();

    // Copiar las fotos guardadas (para poder cancelar sin perderlas).
    evidence_photos = {};

    Object.entries(get_inspection_evidence(inspection)).forEach(function ([item, files]) {
        evidence_photos[item] = [...files];
    });

    // Inspector y estado de la inspección elegida.
    document.getElementById("evidence_inspector").textContent = inspection?.inspector ?? "—";
    document.getElementById("evidence_status").textContent =
        !evidence_po_id ? "—" : (inspection?.result ?? "Sin inspección");

    // Sin PO no se pueden subir fotos.
    document.querySelectorAll(".btn_evidence, .evidence_input_take, .evidence_input_upload, #btn_save_evidence")
        .forEach(element => element.disabled = !evidence_po_id);

    document.querySelector(".evidence_dropzone")?.classList.toggle("disabled", !evidence_po_id);

    render_all_evidence();
}


/* ==========================================
   FOTOS
========================================== */

// Agregar fotos a un renglón.
function add_evidence_photos(item, files) {

    const images = [...files].filter(file => file.type.startsWith("image/"));

    if (images.length === 0) return;

    evidence_photos[item] = [...(evidence_photos[item] ?? []), ...images];

    render_all_evidence();
}


// Quitar una foto de un renglón.
function remove_evidence_photo(item, position) {

    evidence_photos[item]?.splice(position, 1);

    render_all_evidence();
}


// Dibujar las miniaturas y los contadores de todos los renglones.
function render_all_evidence() {

    // Liberar las miniaturas anteriores.
    evidence_urls.forEach(url => URL.revokeObjectURL(url));
    evidence_urls = [];

    document.querySelectorAll(".evidence_row").forEach(function (row) {

        const item = row.dataset.item;
        const files = evidence_photos[item] ?? [];

        // Miniaturas con botón para quitar.
        const thumbs = row.querySelector(".evidence_thumbs");
        thumbs.innerHTML = "";

        files.forEach(function (file, position) {

            // Foto nueva: dirección temporal. Foto guardada: su ruta en el servidor.
            let url = `/sistema_calidad/${file.photo_path}`;

            if (file instanceof File) {
                url = URL.createObjectURL(file);
                evidence_urls.push(url);
            }

            const box = document.createElement("div");
            box.className = "evidence_thumb";

            const link = document.createElement("a");
            link.href = url;
            link.target = "_blank";
            link.rel = "noopener";
            link.setAttribute("aria-label", `Ver foto ${position + 1}`);

            const image = document.createElement("img");
            image.src = url;
            image.alt = file.name ?? EVIDENCE_LABELS[item] ?? item;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn_evidence_remove";
            remove.dataset.item = item;
            remove.dataset.position = position;
            remove.setAttribute("aria-label", `Quitar foto ${position + 1}`);
            remove.innerHTML = '<i class="bi bi-x"></i>';

            link.appendChild(image);
            box.appendChild(link);
            box.appendChild(remove);
            thumbs.appendChild(box);
        });

        // Etiqueta "Sin fotos" / "2 fotos" (Otros no la tiene).
        const count = row.querySelector(".evidence_count");

        if (count) {
            count.textContent = files.length === 0 ? "Sin fotos" : photo_text(files.length);
            count.classList.toggle("has_photos", files.length > 0);
        }
    });

    // Fotos de cada categoría.
    document.querySelectorAll(".evidence_section").forEach(function (section) {

        const total = [...section.querySelectorAll(".evidence_row")]
            .reduce((sum, row) => sum + (evidence_photos[row.dataset.item]?.length ?? 0), 0);

        section.querySelector(".evidence_summary_count").textContent = photo_text(total);
    });

    // Total de la inspección.
    const total = Object.values(evidence_photos).reduce((sum, files) => sum + files.length, 0);
    document.getElementById("evidence_total").textContent = photo_text(total);
}


// "1 foto" / "3 fotos".
function photo_text(total) {
    return `${total} ${total === 1 ? "foto" : "fotos"}`;
}


// Guardar las fotos de la inspección en la base de datos (img_gnrls).
async function save_evidence() {

    const inspection = get_evidence_inspection();

    if (!inspection) {
        alert("Selecciona una PO.");
        return;
    }

    // Una evidencia por foto: las guardadas mandan su ruta y las nuevas van como archivo.
    const evidences = [];
    const data = new FormData();

    Object.entries(evidence_photos).forEach(function ([item, files]) {

        files.forEach(function (file) {

            const index = evidences.length;
            const is_new = file instanceof File;

            evidences.push({
                category: EVIDENCE_LABELS[item] ?? item,
                photo_path: is_new ? null : file.photo_path
            });

            if (is_new) data.append(`photo_${index}`, file);
        });
    });

    const button = document.getElementById("btn_save_evidence");
    if (button) button.disabled = true;

    try {

        // Inspección asignada antes de este cambio: crear primero su fila en ins_aqls.
        if (!inspection.id_ins_aql) {
            inspection.id_ins_aql = await assign_inspection_in_db(
                inspection.po_number, inspection.id_ins_type
            );
        }

        // La PO todavía no está guardada en la base de datos.
        if (!inspection.id_ins_aql) {
            throw new Error(`La PO ${inspection.po_number} todavía no está guardada. Presiona Guardar en Po's primero.`);
        }

        data.append("id_ins_aql", inspection.id_ins_aql);
        data.append("evidences", JSON.stringify(evidences));

        const response = await fetch("/sistema_calidad/php/pos.php?action=save_general", {
            method: "POST",
            body: data
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
            throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
        }

        // Guardar en la inspección las rutas que regresó el servidor.
        // Fecha y hora local en formato de MySQL ("2026-12-01 15:57:00").
        const now = get_db_now();

        inspection.general_rows = result.photos.map(photo => ({
            category: photo.category,
            photo_path: photo.photo_path,
            created_at: now
        }));

        // Volver a dibujar con las fotos ya guardadas.
        load_evidence_po(`${evidence_po_id}|${evidence_index}`);

        alert("Evidencias guardadas.");

    } catch (error) {

        console.error("Error al guardar las evidencias:", error);
        alert(`No se pudieron guardar las evidencias: ${error.message}`);

    } finally {
        if (button) button.disabled = !evidence_po_id;
    }
}



/* -------------------------------------  BLOQUE:  Eventos de General ------------------------------------- */

/* ==========================================
   CHANGE
========================================== */

document.addEventListener("change", function (event) {

    const target = event.target;

    // Elegir otra PO.
    if (target.matches("#evidence_po")) {
        load_evidence_po(target.value);
    }

    // Fotos tomadas o elegidas en un renglón.
    if (target.matches(".evidence_row .evidence_input_take, .evidence_row .evidence_input_upload")) {

        add_evidence_photos(target.closest(".evidence_row").dataset.item, target.files);

        // Vaciar el campo para poder elegir la misma foto otra vez.
        target.value = "";
    }
});


/* ==========================================
   CLICK
========================================== */

document.addEventListener("click", function (event) {

    const target = event.target;

    // Cámara: abrir la cámara de la computadora o del teléfono.
    const take = target.closest(".btn_evidence_take");

    if (take) {

        const row = take.closest(".evidence_row");

        open_camera(
            file => add_evidence_photos(row.dataset.item, [file]),
            row.querySelector(".evidence_input_take")
        );
        return;
    }

    // Galería: abrir los archivos del renglón.
    const upload = target.closest(".btn_evidence_upload");

    if (upload) {
        upload.closest(".evidence_row").querySelector(".evidence_input_upload").click();
        return;
    }

    // Quitar una foto.
    const remove = target.closest(".btn_evidence_remove");

    if (remove) {
        remove_evidence_photo(remove.dataset.item, Number(remove.dataset.position));
        return;
    }

    // Otros sin PO: no abrir los archivos.
    if (target.closest(".evidence_dropzone.disabled")) {
        event.preventDefault();
        return;
    }

    // Guardar evidencias.
    if (target.closest("#btn_save_evidence")) {
        save_evidence();
        return;
    }

    // Cancelar: regresar a las fotos guardadas.
    if (target.closest("#btn_cancel_evidence")) {
        load_evidence_po(document.getElementById("evidence_po")?.value);
    }
});


/* ==========================================
   ARRASTRAR FOTOS A "OTROS"
========================================== */

document.addEventListener("dragover", function (event) {

    const zone = event.target.closest(".evidence_dropzone");

    if (zone && evidence_po_id) {
        event.preventDefault();
        zone.classList.add("dragging");
    }
});

document.addEventListener("dragleave", function (event) {
    event.target.closest(".evidence_dropzone")?.classList.remove("dragging");
});

document.addEventListener("drop", function (event) {

    const zone = event.target.closest(".evidence_dropzone");
    if (!zone) return;

    event.preventDefault();
    zone.classList.remove("dragging");

    if (evidence_po_id) {
        add_evidence_photos("others", event.dataTransfer.files);
    }
});