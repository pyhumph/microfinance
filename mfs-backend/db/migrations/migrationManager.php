<?php
class MigrationManager
{
    private $db;
    private $migrationsTable = 'migrations';

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
        $this->createMigrationsTable();
    }

    private function createMigrationsTable()
    {
        $sql = "CREATE TABLE IF NOT EXISTS {$this->migrationsTable} (
            id INT AUTO_INCREMENT PRIMARY_KEY,
            migrations_name VARCHAR(255) NOT NULL UNIQUE,
            executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )";

        $this->db->exec($sql);
    }

    public function runMigrations()
    {
        $migrationFiles = $this->getMigrationFiles();
        $executedMigrations = $this->getExecutedMigrations();

        foreach ($migrationFiles as $migrationFile) {
            $migrationName = basename($migrationFile, '.php');

            if (!in_array($migrationName, $executedMigrations)) {
                echo "Running migrations: {$migrationName} \n";
                $this->executeMigrations($migrationFile, $migrationName);
                echo "Migration {$migrationName} completed successfully\n";
            }
        }

        echo "All migrations completed!\n";
    }

    public function getMigrationFiles()
    {
        $migrationDir = __DIR__ . '/db/migrations';
        $files = glob($migrationDir . '*.php');
        sort($files);   // execute in chronological order
        return $files;
    }

    private function getExecutedMigrations()
    {
        $stmt = $this->db->query("SELECT migration_name FROM {$this->migrationsTable}");
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }

    private function executeMigrations($migrationFile, $migrationName)
    {
        try {
            $this->db->beginTransaction();


            // Include and execute migrations
            require_once $migrationFile;

            // Record the migrations as executed
            $stmt = $this->db->prepare("INSERT INTO {$this->migrationsTable} (migration_name) VALUES (?)");
            $stmt->execute([$migrationName]);

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollback();
            throw new Exception("Migrations {$migrationName} failed: " . $e->getMessage());
        }
    }
}
