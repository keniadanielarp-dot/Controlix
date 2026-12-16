<?php
session_start();

// Conexión a base de datos
require_once 'connection_bdd.php';

// VERIFICAR QUE LA SOLICITUD SEA POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit("Metodo no permitido");
}

// -------------------------------------------------------------------------------------------------------
// Recuperar contraseña: avisar al administrador por correo
// Verificar si JavaScript solicita la recuperación (login.php?action=recover)
if (($_GET['action'] ?? '') === 'recover') {

    header('Content-Type: application/json; charset=utf-8');

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    // Correo del administrador que recibe las solicitudes
    $admin_email = 'lis21111311@irapuato.tecnm.mx';

    // Correo que envía (el mismo que se configura en sendmail.ini de XAMPP)
    $sender_email = 'tu_correo@gmail.com';

    // Segundos de espera entre una solicitud y otra
    $wait_seconds = 60;

    // Recibir el usuario enviado desde JavaScript
    $data_js = json_decode(file_get_contents("php://input"), true);
    $user = trim((string) ($data_js['user'] ?? ''));

    if ($user === '') {
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Ingrese su usuario.'
        ]);
        exit;
    }

    // Evitar que manden muchas solicitudes seguidas
    $last_request = (int) ($_SESSION['recover_at'] ?? 0);

    if (time() - $last_request < $wait_seconds) {
        http_response_code(429);

        echo json_encode([
            'success' => false,
            'message' => 'Ya se envió una solicitud. Espere un minuto para intentarlo de nuevo.'
        ]);
        exit;
    }

    try {

        // Buscar el usuario activo
        $query = $connection->prepare(
            "SELECT name_user FROM myr_users WHERE user = ? AND status_user = 1 LIMIT 1"
        );
        $query->bind_param("s", $user);
        $query->execute();

        $row = $query->get_result()->fetch_assoc();
        $query->close();

        if (!$row) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'El usuario no existe o está inactivo.'
            ]);
            exit;
        }

        $name_user = $row['name_user'];

        // Armar el correo
        $subject = 'Solicitud de recuperación de contraseña - Controlix';

        $message = "Buen día administrador, el usuario $name_user solicita recuperación de contraseña.\r\n\r\n" .
            "Usuario: $user\r\n" .
            "Fecha de la solicitud: " . date('d/m/Y H:i') . "\r\n\r\n" .
            "Este mensaje fue enviado automáticamente por Controlix.";

        // El asunto se codifica para que se vean bien los acentos
        $encoded_subject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

        $headers = "From: Controlix <$sender_email>\r\n" .
            "MIME-Version: 1.0\r\n" .
            "Content-Type: text/plain; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: 8bit";

        // Mandar el correo
        if (!mail($admin_email, $encoded_subject, $message, $headers)) {
            throw new RuntimeException('mail() no pudo enviar el correo.');
        }

        // Guardar la hora de la solicitud
        $_SESSION['recover_at'] = time();

        echo json_encode([
            'success' => true,
            'message' => 'Se envió su solicitud al administrador. Él le asignará una nueva contraseña.'
        ]);

    } catch (Throwable $error) {

        error_log($error->getMessage());
        http_response_code(500);

        echo json_encode([
            'success' => false,
            'message' => 'No se pudo enviar la solicitud. Intente más tarde o comuníquese con el administrador.'
        ]);
    }

    exit;
}

//Recibir datos del formulario 
$user = trim($_POST["user_login"] ?? "");
$pass = $_POST["pass_login"] ?? "";

// Campos vacíos
if ($user === "" || $pass === "") {
    header("Location: ../html/login.html?error=credentials");
    exit;
}

//Búsqueda del usuario en la BD 
$sql = "SELECT id_user, user, passwd_user, name_user, id_rol, status_user
       FROM myr_users 
       WHERE user = ?
       LIMIT 1";

$query = $connection -> prepare($sql);
$query -> bind_param("s", $user); 
$query -> execute();
$res = $query -> get_result();


// Comprueba que se encontro exactamente un usuario.
if ($res->num_rows === 1) {
    //Si lo encontró...

    // Recupera los datos del usuario.
    $row = $res->fetch_assoc();
    $query->close();

    //Comparación de contraseña.
    if ($pass === $row["passwd_user"]) {
        //Si es correcta...

        // Comparación de status activo
        if ((int)$row["status_user"] === 1) {

            // Generar un nuevo ID de sesión al iniciar sesión
            session_regenerate_id(true);

            $_SESSION["auth"] = true;
            $_SESSION["id_user"] = (int)$row["id_user"];

            // Guardar el rol para saber qué módulos puede ver (1 = Administrador)
            $_SESSION["id_rol"] = (int)$row["id_rol"];

            // El inspector (id_rol = 3) tiene su propia interfaz
            if ($_SESSION["id_rol"] === 3) {
                header("Location: ../html/dashboard_users.html");
                exit;
            }

            header("Location: ../html/dashboard_admin.html");
            exit;

        // Comparación de status inactivo
        } else{  
            header("Location: ../html/login.html?error=inac_user");
            exit;
        }

    } else {
        
        // La contraseña es incorrecta
        header("Location: ../html/login.html?error=credentials2");
        exit;
    }

} else {
    // El usuario es incorrecto. 
    header("Location: ../html/login.html?error=credentials");
    exit;
}