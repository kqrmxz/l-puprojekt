<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function dreamscape_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
    if (!is_dir($dataDir)) {
        mkdir($dataDir, 0775, true);
    }

    $pdo = new PDO('sqlite:' . $dataDir . DIRECTORY_SEPARATOR . 'dreamscape.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA foreign_keys = ON');
    dreamscape_schema($pdo);

    return $pdo;
}

function dreamscape_schema(PDO $pdo): void
{
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        )"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS dreams (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            dominant_mood TEXT NOT NULL DEFAULT 'mysterious',
            analysis_json TEXT NOT NULL DEFAULT '{}',
            palette_json TEXT NOT NULL DEFAULT '[]',
            music_json TEXT NOT NULL DEFAULT '[]',
            image_url TEXT,
            image_prompt TEXT,
            is_public INTEGER NOT NULL DEFAULT 0,
            likes_count INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS dream_reactions (
            user_id INTEGER NOT NULL,
            dream_id INTEGER NOT NULL,
            reaction TEXT NOT NULL DEFAULT 'like',
            created_at TEXT NOT NULL,
            PRIMARY KEY (user_id, dream_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (dream_id) REFERENCES dreams(id) ON DELETE CASCADE
        )"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )"
    );

    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_dreams_user_created ON dreams(user_id, created_at DESC)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_dreams_public_created ON dreams(is_public, created_at DESC)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC)');
}
