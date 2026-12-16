/* -------------------------------------  BLOQUE:  Código compartido ------------------------------------- */

// Funciones que usan varios módulos (administrador e inspector).
// Se carga ANTES que los demás archivos en dashboard_admin.html y dashboard_users.html.



/* ------------------------------------------------ FECHAS -------------------------------------------------------------- */

// Fecha de MySQL ("2026-11-26 10:05:00") a "26/11/2026 10:05".
function format_db_date_time(value) {

    const [date = "", time = ""] = String(value ?? "").split(" ");
    const [year, month, day] = date.split("-");

    return year ? `${day}/${month}/${year} ${time.slice(0, 5)}`.trim() : "—";
}


// Solo la fecha, sin la hora ("25/11/2026 14:30" → "25/11/2026").
function get_date_only(date_time) {
    return String(date_time ?? "").split(" ")[0] || "—";
}


// Fecha y hora local en formato de MySQL ("2026-12-01 15:57:00").
function get_db_now() {

    const date = new Date();
    const pad = number => String(number).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}



/* ------------------------------------------------ ENVIAR DATOS A PHP -------------------------------------------------------------- */

// Mandar datos a pos.php y regresar la respuesta (lanza un error con el mensaje del servidor si falla).
async function post_to_php(action, data) {

    const response = await fetch(`/sistema_calidad/php/pos.php?action=${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
        throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
    }

    return result;
}



/* ------------------------------------------------ CÁMARA (computadora o teléfono) -------------------------------------------------------------- */

// Datos de la cámara abierta.
let camera_stream = null;
let camera_facing = "environment";   // "environment" = trasera, "user" = frontal
let camera_on_photo = null;
let camera_file = null;
let camera_preview_url = null;


// Abrir la cámara. on_photo recibe la foto (File) cuando el usuario da "Usar foto".
// fallback_input: campo <input type="file" capture> que se usa si el navegador no deja abrir la cámara.
async function open_camera(on_photo, fallback_input = null) {

    // Sin HTTPS (por ejemplo el teléfono entrando por la IP de la computadora) el navegador
    // no deja usar la cámara desde la página: abrir la cámara del teléfono con el campo de archivo.
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        fallback_input?.click();
        return;
    }

    camera_on_photo = on_photo;

    const started = await start_camera_stream();

    if (!started) {
        fallback_input?.click();
        return;
    }

    show_camera_live();
    document.getElementById("camera_js").hidden = false;

    // Mostrar "Cambiar cámara" solo si hay más de una.
    const devices = await navigator.mediaDevices.enumerateDevices();
    document.getElementById("btn_switch_camera").hidden =
        devices.filter(device => device.kind === "videoinput").length < 2;
}


// Encender la cámara y mostrarla en el video.
async function start_camera_stream() {

    stop_camera_stream();

    try {
        camera_stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: camera_facing },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            },
            audio: false
        });

        document.getElementById("camera_video").srcObject = camera_stream;
        return true;

    } catch (error) {

        console.error("No se pudo abrir la cámara:", error);

        alert(
            error.name === "NotAllowedError"
                ? "No se dio permiso para usar la cámara. Actívalo en el navegador e inténtalo de nuevo."
                : "No se encontró una cámara disponible."
        );

        return false;
    }
}


// Apagar la cámara.
function stop_camera_stream() {

    camera_stream?.getTracks().forEach(track => track.stop());
    camera_stream = null;

    const video = document.getElementById("camera_video");
    if (video) video.srcObject = null;
}


// Mostrar la cámara en vivo (ocultar la foto tomada).
function show_camera_live() {

    if (camera_preview_url) URL.revokeObjectURL(camera_preview_url);
    camera_preview_url = null;
    camera_file = null;

    document.getElementById("camera_video").hidden = false;
    document.getElementById("camera_preview").hidden = true;
    document.getElementById("camera_live_buttons").hidden = false;
    document.getElementById("camera_photo_buttons").hidden = true;
}


// Tomar la foto del video.
function take_camera_photo() {

    const video = document.getElementById("camera_video");
    if (!video.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob(function (blob) {

        if (!blob) return;

        // Nombre con la fecha y hora: foto_20261125_091530.jpg
        const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "_");
        camera_file = new File([blob], `foto_${stamp}.jpg`, { type: "image/jpeg" });

        camera_preview_url = URL.createObjectURL(blob);

        const preview = document.getElementById("camera_preview");
        preview.src = camera_preview_url;
        preview.hidden = false;

        video.hidden = true;
        document.getElementById("camera_live_buttons").hidden = true;
        document.getElementById("camera_photo_buttons").hidden = false;

    }, "image/jpeg", 0.9);
}


// Cerrar la cámara.
function close_camera() {

    stop_camera_stream();
    show_camera_live();

    document.getElementById("camera_js").hidden = true;
    camera_on_photo = null;
}


// Botones del modal de la cámara.
document.getElementById("btn_take_photo").addEventListener("click", take_camera_photo);
document.getElementById("btn_retake_photo").addEventListener("click", show_camera_live);
document.querySelector(".btn_close_camera").addEventListener("click", close_camera);

document.getElementById("btn_use_photo").addEventListener("click", function () {

    const on_photo = camera_on_photo;
    const file = camera_file;

    close_camera();

    if (file && on_photo) on_photo(file);
});

document.getElementById("btn_switch_camera").addEventListener("click", async function () {

    camera_facing = camera_facing === "environment" ? "user" : "environment";
    await start_camera_stream();
    show_camera_live();
});

// Escape cierra la cámara.
document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !document.getElementById("camera_js").hidden) close_camera();
});



/* ------------------------------------------------ MI PERFIL: CAMBIAR CONTRASEÑA -------------------------------------------------------------- */

// Requisitos de la nueva contraseña (id del <li> y la regla que debe cumplir).
const PASSWORD_RULES = [
    { id: "req_length", test: pass => pass.length >= 8 },
    { id: "req_case", test: pass => /[a-z]/.test(pass) && /[A-Z]/.test(pass) },
    { id: "req_number", test: pass => /[0-9]/.test(pass) },
    { id: "req_special", test: pass => /[^A-Za-z0-9]/.test(pass) }
];


// Mostrar u ocultar el error debajo de un campo.
function set_profile_error(input, message) {

    const error = input.closest(".profile_group")?.querySelector(".input_error");
    if (!error) return;

    error.textContent = message;
    error.hidden = message === "";
}


// Actualizar las palomitas de los requisitos y la barra de seguridad.
function update_password_strength(pass) {

    let met = 0;

    PASSWORD_RULES.forEach(function (rule) {

        const item = document.getElementById(rule.id);
        if (!item) return;

        const ok = rule.test(pass);
        if (ok) met++;

        item.classList.toggle("met", ok);

        const icon = item.querySelector("i");
        if (icon) icon.className = ok ? "bi bi-check-circle-fill" : "bi bi-circle";
    });

    const bar = document.getElementById("profile_strength_bar");
    const text = document.getElementById("profile_strength_text");
    if (!bar || !text) return;

    // Sin texto: barra vacía.
    if (pass === "") {
        bar.style.width = "0";
        bar.className = "";
        text.textContent = "Escribe una contraseña nueva";
        return;
    }

    const level = met <= 2 ? "weak" : (met === 3 ? "medium" : "strong");
    const labels = { weak: "Débil", medium: "Media", strong: "Segura" };

    bar.style.width = `${(met / PASSWORD_RULES.length) * 100}%`;
    bar.className = level;
    text.textContent = `Seguridad: ${labels[level]}`;
}


// Ojito: mostrar u ocultar la contraseña.
document.addEventListener("click", function (ev) {

    const button = ev.target.closest(".btn_toggle_password");
    if (!button) return;

    const input = button.closest(".profile_password")?.querySelector("input");
    if (!input) return;

    const show = input.type === "password";

    input.type = show ? "text" : "password";
    button.setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña");

    const icon = button.querySelector("i");
    if (icon) icon.className = show ? "bi bi-eye-slash" : "bi bi-eye";
});


// Al escribir: revisar los requisitos y quitar el error del campo.
document.addEventListener("input", function (ev) {

    if (!ev.target.closest("#form_profile_security")) return;

    set_profile_error(ev.target, "");

    if (ev.target.id === "profile_pass_new") {
        update_password_strength(ev.target.value);
    }
});


// Guardar la nueva contraseña en la base de datos.
document.addEventListener("submit", async function (ev) {

    const form = ev.target.closest("#form_profile_security");
    if (!form) return;

    ev.preventDefault();

    const current = document.getElementById("profile_pass_current");
    const pass_new = document.getElementById("profile_pass_new");
    const confirm_pass = document.getElementById("profile_pass_confirm");

    [current, pass_new, confirm_pass].forEach(input => set_profile_error(input, ""));


    /* ==========================================
       VALIDAR ANTES DE GUARDAR
    ========================================== */

    let valid = true;

    if (current.value === "") {
        set_profile_error(current, "Escribe tu contraseña actual.");
        valid = false;
    }

    if (!PASSWORD_RULES.every(rule => rule.test(pass_new.value))) {
        set_profile_error(pass_new, "La nueva contraseña no cumple todos los requisitos.");
        valid = false;
    } else if (pass_new.value === current.value) {
        set_profile_error(pass_new, "La nueva contraseña debe ser diferente a la actual.");
        valid = false;
    }

    if (confirm_pass.value !== pass_new.value) {
        set_profile_error(confirm_pass, "Las contraseñas no coinciden.");
        valid = false;
    }

    if (!valid) return;


    /* ==========================================
       GUARDAR EN LA BASE DE DATOS
    ========================================== */

    const button = form.querySelector(".btn_profile_save");
    if (button) button.disabled = true;

    try {

        const response = await fetch("../php/dashboard_admin.php?action=change_password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                current_password: current.value,
                new_password: pass_new.value,
                confirm_password: confirm_pass.value
            })
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {

            // Contraseña actual incorrecta: marcar ese campo.
            if (result?.field === "current") {
                set_profile_error(current, result.message);
                current.focus();
                return;
            }

            throw new Error(result?.message || `El servidor respondió ${response.status} (${response.statusText})`);
        }

        alert(result.message);

        // Limpiar el formulario.
        form.reset();
        update_password_strength("");

    } catch (error) {

        console.error("Error al cambiar la contraseña:", error);
        alert(`No se pudo cambiar la contraseña: ${error.message}`);

    } finally {
        if (button) button.disabled = false;
    }
});