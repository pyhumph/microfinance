<?php
// Enable CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/db_setup.php';

// Autoload classes
spl_autoload_register(function ($class) {
    // Project-specific namespace prefix
    $prefix = 'Microfinance\\';

    // Base directory for the namespace prefix
    $base_dir = __DIR__ . '/src/';

    // Does the class use the namespace prefix?
    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        // No, move to the next registered autoloader
        return;
    }

    // Get the relative class name
    $relative_class = substr($class, $len);

    // Replace the namespace prefix with the base directory, replace namespace
    // separators with directory separators in the relative class name, append
    // with .php
    $file = $base_dir . str_replace('\\', '/', $relative_class) . '.php';

    // If the file exists, require it
    if (file_exists($file)) {
        require $file;
    }
});

// Get database connection
$db = Database::getInstance()->getConnection();

// Initialize repositories and services
$memberRepository = new Microfinance\Repositories\MemberRepository($db);
$groupRepository = new Microfinance\Repositories\GroupRepository($db);
$groupMemberRepository = new Microfinance\Repositories\GroupMemberRepository($db);

$memberService = new Microfinance\Services\MemberService($memberRepository, $groupMemberRepository);
$groupService = new Microfinance\Services\GroupService($groupRepository, $memberRepository, $groupMemberRepository);

$memberController = new Microfinance\Controllers\MemberController($memberService, $groupService);
$groupController = new Microfinance\Controllers\GroupController($groupService);

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Get request data
$requestMethod = $_SERVER['REQUEST_METHOD'];
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$requestData = json_decode(file_get_contents('php://input'), true) ?? $_REQUEST;

// Route requests
try {
    switch ($requestMethod) {
        case 'GET':
            if (preg_match('/^\/api\/members$/', $requestUri)) {
                echo json_encode($memberController->getAllMembers());
            } elseif (preg_match('/^\/api\/members\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($memberController->getMember($matches[1]));
            } elseif (preg_match('/^\/api\/groups$/', $requestUri)) {
                echo json_encode($groupController->getAllGroups());
            } elseif (preg_match('/^\/api\/groups\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($groupController->getGroup($matches[1]));
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'POST':
            if (preg_match('/^\/api\/members$/', $requestUri)) {
                echo json_encode($memberController->registerMember($requestData));
            } elseif (preg_match('/^\/api\/groups$/', $requestUri)) {
                echo json_encode($groupController->createGroup($requestData));
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'PUT':
            if (preg_match('/^\/api\/members\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($memberController->updateMember($matches[1], $requestData));
            } elseif (preg_match('/^\/api\/groups\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($groupController->updateGroup($matches[1], $requestData));
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        case 'DELETE':
            if (preg_match('/^\/api\/members\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($memberController->deleteMember($matches[1]));
            } elseif (preg_match('/^\/api\/groups\/(\d+)$/', $requestUri, $matches)) {
                echo json_encode($groupController->deleteGroup($matches[1]));
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Endpoint not found']);
            }
            break;

        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
