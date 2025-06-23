<?php
require_once 'config/database.php';
require_once 'db/migrations/migrationManager.php';

try {
    $migrationManager = new MigrationManager();
    $migrationManager->runMigrations();
    echo "Database setup completed successfully!\n";
} catch (Exception $e) {
    echo "Error setting up database: " . $e->getMessage() . "\n";
    exit(1);
}
