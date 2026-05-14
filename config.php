<?php
declare(strict_types=1);

function dreamscape_load_env(): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }

    $loaded = true;
    $path = __DIR__ . DIRECTORY_SEPARATOR . '.env';
    if (!is_file($path) || !is_readable($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }

        [$key, $value] = array_map('trim', explode('=', $line, 2));
        $value = trim($value, "\"'");
        if ($key !== '' && getenv($key) === false) {
            putenv($key . '=' . $value);
            $_ENV[$key] = $value;
        }
    }
}

function dreamscape_env(string $key, mixed $default = null): mixed
{
    dreamscape_load_env();
    $value = getenv($key);
    return $value === false || $value === '' ? $default : $value;
}

function dreamscape_json(mixed $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function dreamscape_now(): string
{
    return gmdate('Y-m-d H:i:s');
}
