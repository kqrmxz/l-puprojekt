<?php
declare(strict_types=1);

session_start();
require_once __DIR__ . '/db.php';

try {
    $action = $_GET['action'] ?? '';
    match ($action) {
        'me' => action_me(),
        'register' => action_register(),
        'login' => action_login(),
        'logout' => action_logout(),
        'dreams' => action_dreams(),
        'analyzeDream' => action_analyze_dream(),
        'expandDream' => action_expand_dream(),
        'stats' => action_stats(),
        'updateSharing' => action_update_sharing(),
        'deleteDream' => action_delete_dream(),
        'gallery' => action_gallery(),
        'react' => action_react(),
        'aiChat' => action_ai_chat(),
        'chatMessages' => action_chat_messages(),
        'sendChatMessage' => action_send_chat_message(),
        default => dreamscape_json(['ok' => false, 'error' => 'Unknown API action.'], 404),
    };
} catch (Throwable $error) {
    $payload = ['ok' => false, 'error' => 'DreamScape drifted out of phase. Try again.'];
    if (dreamscape_env('APP_DEBUG', 'false') === 'true') {
        $payload['detail'] = $error->getMessage();
    }
    dreamscape_json($payload, 500);
}

function request_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return [];
    }

    $body = json_decode($raw, true);
    return is_array($body) ? $body : [];
}

function current_user(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    $stmt = dreamscape_db()->prepare('SELECT id, name, email, created_at FROM users WHERE id = :id');
    $stmt->execute([':id' => (int) $_SESSION['user_id']]);
    $user = $stmt->fetch();
    return $user ?: null;
}

function require_user(): array
{
    $user = current_user();
    if (!$user) {
        dreamscape_json(['ok' => false, 'error' => 'Please sign in to enter DreamScape.'], 401);
    }

    return $user;
}

function action_me(): never
{
    dreamscape_json(['ok' => true, 'user' => current_user()]);
}

function action_register(): never
{
    $body = request_body();
    $name = trim((string) ($body['name'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
        dreamscape_json(['ok' => false, 'error' => 'Use a name, valid email, and an 8+ character password.'], 422);
    }

    try {
        $stmt = dreamscape_db()->prepare(
            'INSERT INTO users (name, email, password_hash, created_at) VALUES (:name, :email, :hash, :created_at)'
        );
        $stmt->execute([
            ':name' => $name,
            ':email' => $email,
            ':hash' => password_hash($password, PASSWORD_DEFAULT),
            ':created_at' => dreamscape_now(),
        ]);
    } catch (PDOException) {
        dreamscape_json(['ok' => false, 'error' => 'That email already has a DreamScape account.'], 409);
    }

    $_SESSION['user_id'] = (int) dreamscape_db()->lastInsertId();
    dreamscape_json(['ok' => true, 'user' => current_user()]);
}

function action_login(): never
{
    $body = request_body();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    $stmt = dreamscape_db()->prepare('SELECT * FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        dreamscape_json(['ok' => false, 'error' => 'Email or password is incorrect.'], 401);
    }

    $_SESSION['user_id'] = (int) $user['id'];
    dreamscape_json(['ok' => true, 'user' => current_user()]);
}

function action_logout(): never
{
    session_destroy();
    dreamscape_json(['ok' => true]);
}

function action_dreams(): never
{
    $user = require_user();
    $stmt = dreamscape_db()->prepare('SELECT * FROM dreams WHERE user_id = :user_id ORDER BY created_at DESC, id DESC');
    $stmt->execute([':user_id' => $user['id']]);
    dreamscape_json(['ok' => true, 'dreams' => array_map('format_dream', $stmt->fetchAll())]);
}

function action_analyze_dream(): never
{
    $user = require_user();
    $body = request_body();
    $content = trim((string) ($body['content'] ?? ''));
    $title = trim((string) ($body['title'] ?? ''));
    $dreamId = isset($body['id']) ? (int) $body['id'] : null;

    $contentLength = function_exists('mb_strlen') ? mb_strlen($content) : strlen($content);
    if ($contentLength < 10) {
        dreamscape_json(['ok' => false, 'error' => 'Write at least a few lines before analysis.'], 422);
    }

    $analysis = analyze_with_openai($content) ?? analyze_locally($content);
    $analysis = normalize_analysis($analysis, $content);
    $music = spotify_music($analysis) ?: fallback_music($analysis);
    $imageUrl = generate_openai_image($analysis);
    $now = dreamscape_now();
    $title = $title !== '' ? $title : auto_title($content, $analysis);

    if ($dreamId) {
        $existing = owned_dream($dreamId, (int) $user['id']);
        if (!$existing) {
            dreamscape_json(['ok' => false, 'error' => 'Dream not found.'], 404);
        }

        $stmt = dreamscape_db()->prepare(
            "UPDATE dreams
             SET title = :title,
                 content = :content,
                 dominant_mood = :dominant_mood,
                 analysis_json = :analysis_json,
                 palette_json = :palette_json,
                 music_json = :music_json,
                 image_url = :image_url,
                 image_prompt = :image_prompt,
                 updated_at = :updated_at
             WHERE id = :id AND user_id = :user_id"
        );
        $stmt->execute([
            ':title' => $title,
            ':content' => $content,
            ':dominant_mood' => $analysis['dominant_mood'],
            ':analysis_json' => json_encode($analysis, JSON_UNESCAPED_SLASHES),
            ':palette_json' => json_encode($analysis['palette'], JSON_UNESCAPED_SLASHES),
            ':music_json' => json_encode($music, JSON_UNESCAPED_SLASHES),
            ':image_url' => $imageUrl,
            ':image_prompt' => $analysis['image_prompt'],
            ':updated_at' => $now,
            ':id' => $dreamId,
            ':user_id' => $user['id'],
        ]);
    } else {
        $stmt = dreamscape_db()->prepare(
            "INSERT INTO dreams
             (user_id, title, content, dominant_mood, analysis_json, palette_json, music_json, image_url, image_prompt, created_at, updated_at)
             VALUES
             (:user_id, :title, :content, :dominant_mood, :analysis_json, :palette_json, :music_json, :image_url, :image_prompt, :created_at, :updated_at)"
        );
        $stmt->execute([
            ':user_id' => $user['id'],
            ':title' => $title,
            ':content' => $content,
            ':dominant_mood' => $analysis['dominant_mood'],
            ':analysis_json' => json_encode($analysis, JSON_UNESCAPED_SLASHES),
            ':palette_json' => json_encode($analysis['palette'], JSON_UNESCAPED_SLASHES),
            ':music_json' => json_encode($music, JSON_UNESCAPED_SLASHES),
            ':image_url' => $imageUrl,
            ':image_prompt' => $analysis['image_prompt'],
            ':created_at' => $now,
            ':updated_at' => $now,
        ]);
        $dreamId = (int) dreamscape_db()->lastInsertId();
    }

    $dream = owned_dream((int) $dreamId, (int) $user['id']);
    dreamscape_json(['ok' => true, 'dream' => format_dream($dream)]);
}

function action_expand_dream(): never
{
    $user = require_user();
    $body = request_body();
    $dreamId = isset($body['id']) ? (int) $body['id'] : 0;
    $mode = strtolower(trim((string) ($body['mode'] ?? 'story')));
    $allowed = ['story', 'poem', 'horror', 'trailer'];
    if (!in_array($mode, $allowed, true)) {
        dreamscape_json(['ok' => false, 'error' => 'Unknown expansion mode.'], 422);
    }

    $dream = $dreamId ? owned_dream($dreamId, (int) $user['id']) : null;
    $bodyContent = trim((string) ($body['content'] ?? ''));
    $content = $bodyContent !== '' ? $bodyContent : trim((string) ($dream['content'] ?? ''));
    if (strlen($content) < 10) {
        dreamscape_json(['ok' => false, 'error' => 'Write or select a dream before expanding it.'], 422);
    }

    $analysis = $dream ? (json_decode((string) $dream['analysis_json'], true) ?: []) : analyze_locally($content);
    $text = expand_with_openai($content, $analysis, $mode) ?? expand_locally($content, $analysis, $mode);

    dreamscape_json([
        'ok' => true,
        'mode' => $mode,
        'title' => expansion_title($mode),
        'text' => $text,
    ]);
}

function action_stats(): never
{
    $user = require_user();
    $stmt = dreamscape_db()->prepare('SELECT dominant_mood, analysis_json FROM dreams WHERE user_id = :user_id');
    $stmt->execute([':user_id' => $user['id']]);
    $moods = [];
    $symbols = [];
    $emotions = [];

    foreach ($stmt->fetchAll() as $row) {
        $mood = $row['dominant_mood'] ?: 'mysterious';
        $moods[$mood] = ($moods[$mood] ?? 0) + 1;
        $analysis = json_decode((string) $row['analysis_json'], true) ?: [];
        foreach (($analysis['symbols'] ?? []) as $symbol) {
            $name = strtolower((string) ($symbol['name'] ?? $symbol));
            if ($name !== '') {
                $symbols[$name] = ($symbols[$name] ?? 0) + 1;
            }
        }
        foreach (($analysis['emotions'] ?? []) as $emotion) {
            $label = strtolower((string) ($emotion['label'] ?? ''));
            if ($label !== '') {
                $emotions[$label] = ($emotions[$label] ?? 0) + 1;
            }
        }
    }

    arsort($moods);
    arsort($symbols);
    arsort($emotions);

    dreamscape_json([
        'ok' => true,
        'stats' => [
            'moods' => $moods,
            'symbols' => array_slice($symbols, 0, 8, true),
            'emotions' => array_slice($emotions, 0, 8, true),
        ],
    ]);
}

function action_update_sharing(): never
{
    $user = require_user();
    $body = request_body();
    $id = (int) ($body['id'] ?? 0);
    $isPublic = !empty($body['is_public']) ? 1 : 0;

    if (!owned_dream($id, (int) $user['id'])) {
        dreamscape_json(['ok' => false, 'error' => 'Dream not found.'], 404);
    }

    $stmt = dreamscape_db()->prepare('UPDATE dreams SET is_public = :is_public, updated_at = :updated_at WHERE id = :id AND user_id = :user_id');
    $stmt->execute([
        ':is_public' => $isPublic,
        ':updated_at' => dreamscape_now(),
        ':id' => $id,
        ':user_id' => $user['id'],
    ]);

    dreamscape_json(['ok' => true]);
}

function action_delete_dream(): never
{
    $user = require_user();
    $body = request_body();
    $id = (int) ($body['id'] ?? 0);

    if (!$id || !owned_dream($id, (int) $user['id'])) {
        dreamscape_json(['ok' => false, 'error' => 'Dream not found.'], 404);
    }

    $stmt = dreamscape_db()->prepare('DELETE FROM dreams WHERE id = :id AND user_id = :user_id');
    $stmt->execute([
        ':id' => $id,
        ':user_id' => $user['id'],
    ]);

    dreamscape_json(['ok' => true]);
}

function action_gallery(): never
{
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $limit = min(12, max(4, (int) ($_GET['limit'] ?? 8)));
    $offset = ($page - 1) * $limit;
    $user = current_user();

    $stmt = dreamscape_db()->prepare(
        "SELECT dreams.*
         FROM dreams
         WHERE is_public = 1
         ORDER BY created_at DESC, id DESC
         LIMIT :limit OFFSET :offset"
    );
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $dreams = array_map('format_gallery_dream', $stmt->fetchAll());

    if ($user && $dreams) {
        $ids = array_column($dreams, 'id');
        $marks = implode(',', array_fill(0, count($ids), '?'));
        $likedStmt = dreamscape_db()->prepare(
            "SELECT dream_id FROM dream_reactions WHERE user_id = ? AND dream_id IN ($marks)"
        );
        $likedStmt->execute(array_merge([(int) $user['id']], $ids));
        $liked = array_flip(array_map('intval', array_column($likedStmt->fetchAll(), 'dream_id')));
        foreach ($dreams as &$dream) {
            $dream['liked'] = isset($liked[$dream['id']]);
        }
    }

    dreamscape_json(['ok' => true, 'dreams' => $dreams, 'has_more' => count($dreams) === $limit]);
}

function action_react(): never
{
    $user = require_user();
    $body = request_body();
    $dreamId = (int) ($body['id'] ?? 0);

    $stmt = dreamscape_db()->prepare('SELECT id FROM dreams WHERE id = :id AND is_public = 1');
    $stmt->execute([':id' => $dreamId]);
    if (!$stmt->fetch()) {
        dreamscape_json(['ok' => false, 'error' => 'Public dream not found.'], 404);
    }

    $pdo = dreamscape_db();
    $pdo->beginTransaction();
    $existing = $pdo->prepare('SELECT dream_id FROM dream_reactions WHERE user_id = :user_id AND dream_id = :dream_id');
    $existing->execute([':user_id' => $user['id'], ':dream_id' => $dreamId]);
    $liked = false;

    if ($existing->fetch()) {
        $delete = $pdo->prepare('DELETE FROM dream_reactions WHERE user_id = :user_id AND dream_id = :dream_id');
        $delete->execute([':user_id' => $user['id'], ':dream_id' => $dreamId]);
        $pdo->prepare('UPDATE dreams SET likes_count = MAX(likes_count - 1, 0) WHERE id = :id')->execute([':id' => $dreamId]);
    } else {
        $insert = $pdo->prepare('INSERT INTO dream_reactions (user_id, dream_id, reaction, created_at) VALUES (:user_id, :dream_id, :reaction, :created_at)');
        $insert->execute([
            ':user_id' => $user['id'],
            ':dream_id' => $dreamId,
            ':reaction' => 'like',
            ':created_at' => dreamscape_now(),
        ]);
        $pdo->prepare('UPDATE dreams SET likes_count = likes_count + 1 WHERE id = :id')->execute([':id' => $dreamId]);
        $liked = true;
    }
    $pdo->commit();

    $countStmt = dreamscape_db()->prepare('SELECT likes_count FROM dreams WHERE id = :id');
    $countStmt->execute([':id' => $dreamId]);
    dreamscape_json(['ok' => true, 'liked' => $liked, 'likes_count' => (int) $countStmt->fetchColumn()]);
}

function action_ai_chat(): never
{
    $user = require_user();
    $body = request_body();
    $message = trim((string) ($body['message'] ?? ''));
    $dreamId = isset($body['dream_id']) ? (int) $body['dream_id'] : 0;

    if (strlen($message) < 2) {
        dreamscape_json(['ok' => false, 'error' => 'Write a message first.'], 422);
    }

    $message = limit_text($message, 1200);
    $dream = $dreamId ? owned_dream($dreamId, (int) $user['id']) : null;
    $reply = ai_chat_with_openai($message, $dream, $user) ?? fallback_ai_chat($message, $dream);

    dreamscape_json([
        'ok' => true,
        'reply' => [
            'author' => 'DreamScape AI',
            'message' => $reply,
            'created_at' => dreamscape_now(),
            'type' => 'ai',
        ],
    ]);
}

function action_chat_messages(): never
{
    require_user();
    $limit = min(80, max(10, (int) ($_GET['limit'] ?? 40)));
    $stmt = dreamscape_db()->prepare(
        "SELECT chat_messages.id,
                chat_messages.message,
                chat_messages.created_at,
                users.name AS author
         FROM chat_messages
         JOIN users ON users.id = chat_messages.user_id
         ORDER BY chat_messages.created_at DESC, chat_messages.id DESC
         LIMIT :limit"
    );
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $messages = array_reverse(array_map('format_chat_message', $stmt->fetchAll()));
    dreamscape_json(['ok' => true, 'messages' => $messages]);
}

function action_send_chat_message(): never
{
    $user = require_user();
    $body = request_body();
    $message = trim((string) ($body['message'] ?? ''));

    if (strlen($message) < 2) {
        dreamscape_json(['ok' => false, 'error' => 'Write a message first.'], 422);
    }

    $stmt = dreamscape_db()->prepare(
        'INSERT INTO chat_messages (user_id, message, created_at) VALUES (:user_id, :message, :created_at)'
    );
    $stmt->execute([
        ':user_id' => $user['id'],
        ':message' => limit_text($message, 800),
        ':created_at' => dreamscape_now(),
    ]);

    dreamscape_json(['ok' => true]);
}

function format_chat_message(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'author' => (string) ($row['author'] ?? 'Dreamer'),
        'message' => (string) ($row['message'] ?? ''),
        'created_at' => (string) ($row['created_at'] ?? ''),
        'type' => 'user',
    ];
}

function owned_dream(int $dreamId, int $userId): ?array
{
    $stmt = dreamscape_db()->prepare('SELECT * FROM dreams WHERE id = :id AND user_id = :user_id');
    $stmt->execute([':id' => $dreamId, ':user_id' => $userId]);
    $dream = $stmt->fetch();
    return $dream ?: null;
}

function format_dream(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'title' => $row['title'],
        'content' => $row['content'],
        'dominant_mood' => $row['dominant_mood'],
        'analysis' => json_decode((string) $row['analysis_json'], true) ?: [],
        'palette' => json_decode((string) $row['palette_json'], true) ?: [],
        'music' => json_decode((string) $row['music_json'], true) ?: [],
        'image_url' => $row['image_url'],
        'image_prompt' => $row['image_prompt'],
        'is_public' => (bool) $row['is_public'],
        'likes_count' => (int) $row['likes_count'],
        'created_at' => $row['created_at'],
        'updated_at' => $row['updated_at'],
    ];
}

function format_gallery_dream(array $row): array
{
    $dream = format_dream($row);
    $dream['content'] = function_exists('mb_substr') ? mb_substr($dream['content'], 0, 420) : substr($dream['content'], 0, 420);
    $dream['author'] = 'Anonymous dreamer';
    $dream['liked'] = false;
    return $dream;
}

function analyze_with_openai(string $dream): ?array
{
    $apiKey = (string) dreamscape_env('OPENAI_API_KEY', '');
    if ($apiKey === '') {
        return null;
    }

    $schema = [
        'type' => 'object',
        'additionalProperties' => false,
        'properties' => [
            'emotions' => [
                'type' => 'array',
                'items' => [
                    'type' => 'object',
                    'additionalProperties' => false,
                    'properties' => [
                        'label' => ['type' => 'string'],
                        'intensity' => ['type' => 'integer'],
                    ],
                    'required' => ['label', 'intensity'],
                ],
            ],
            'symbols' => [
                'type' => 'array',
                'items' => [
                    'type' => 'object',
                    'additionalProperties' => false,
                    'properties' => [
                        'name' => ['type' => 'string'],
                        'meaning' => ['type' => 'string'],
                    ],
                    'required' => ['name', 'meaning'],
                ],
            ],
            'themes' => [
                'type' => 'array',
                'items' => ['type' => 'string'],
            ],
            'visual_atmosphere' => ['type' => 'string'],
            'interpretation' => ['type' => 'string'],
            'dominant_mood' => ['type' => 'string'],
            'palette' => [
                'type' => 'array',
                'items' => ['type' => 'string'],
            ],
            'music_query' => ['type' => 'string'],
            'image_prompt' => ['type' => 'string'],
        ],
        'required' => [
            'emotions',
            'symbols',
            'themes',
            'visual_atmosphere',
            'interpretation',
            'dominant_mood',
            'palette',
            'music_query',
            'image_prompt',
        ],
    ];

    $payload = [
        'model' => (string) dreamscape_env('OPENAI_MODEL', 'gpt-5.2'),
        'input' => [
            [
                'role' => 'system',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => 'You analyze dreams for a reflective journaling app. Avoid medical diagnosis. Return emotionally rich but grounded dream analysis.',
                    ],
                ],
            ],
            [
                'role' => 'user',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => "Analyze this dream and produce a cinematic visual plan:\n\n" . $dream,
                    ],
                ],
            ],
        ],
        'text' => [
            'format' => [
                'type' => 'json_schema',
                'name' => 'dream_analysis',
                'schema' => $schema,
                'strict' => true,
            ],
        ],
        'max_output_tokens' => 1200,
    ];

    $response = http_json('https://api.openai.com/v1/responses', $payload, [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ]);

    if (!$response) {
        return null;
    }

    $text = openai_output_text($response);

    $analysis = is_string($text) ? json_decode($text, true) : null;
    return is_array($analysis) ? $analysis : null;
}

function expand_with_openai(string $dream, array $analysis, string $mode): ?string
{
    $apiKey = (string) dreamscape_env('OPENAI_API_KEY', '');
    if ($apiKey === '') {
        return null;
    }

    $style = match ($mode) {
        'poem' => 'Turn the dream into a compact free-verse poem with cinematic imagery.',
        'horror' => 'Rewrite the dream as elegant psychological horror, tense but not graphic.',
        'trailer' => 'Write a movie trailer narration with short dramatic beats and a final title card.',
        default => 'Continue the dream as a surreal story scene in second person.',
    };

    $payload = [
        'model' => (string) dreamscape_env('OPENAI_MODEL', 'gpt-5.2'),
        'input' => [
            [
                'role' => 'system',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => 'You expand dreams into immersive creative writing. Keep it evocative, safe, and portfolio-polished. Do not diagnose the user.',
                    ],
                ],
            ],
            [
                'role' => 'user',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => $style . "\n\nMood: " . ($analysis['dominant_mood'] ?? 'mysterious') . "\nThemes: " . implode(', ', $analysis['themes'] ?? []) . "\nDream:\n" . $dream,
                    ],
                ],
            ],
        ],
        'max_output_tokens' => 900,
    ];

    $response = http_json('https://api.openai.com/v1/responses', $payload, [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ]);

    $text = $response ? openai_output_text($response) : null;
    return is_string($text) && trim($text) !== '' ? trim($text) : null;
}

function ai_chat_with_openai(string $message, ?array $dream, array $user): ?string
{
    $apiKey = (string) dreamscape_env('OPENAI_API_KEY', '');
    if ($apiKey === '') {
        return null;
    }

    $dreamContext = '';
    if ($dream) {
        $analysis = json_decode((string) $dream['analysis_json'], true) ?: [];
        $dreamContext = "Current dream title: {$dream['title']}\nMood: {$dream['dominant_mood']}\nThemes: " . implode(', ', $analysis['themes'] ?? []) . "\nDream excerpt: " . limit_text((string) $dream['content'], 900);
    }

    $payload = [
        'model' => (string) dreamscape_env('OPENAI_MODEL', 'gpt-5.2'),
        'input' => [
            [
                'role' => 'system',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => 'You are DreamScape AI, a warm creative dream-journal companion. Help users reflect, write, and explore symbols. Do not claim clinical certainty or diagnose.',
                    ],
                ],
            ],
            [
                'role' => 'user',
                'content' => [
                    [
                        'type' => 'input_text',
                        'text' => "User: {$user['name']}\n{$dreamContext}\n\nMessage:\n{$message}",
                    ],
                ],
            ],
        ],
        'max_output_tokens' => 700,
    ];

    $response = http_json('https://api.openai.com/v1/responses', $payload, [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ]);

    $text = $response ? openai_output_text($response) : null;
    return is_string($text) && trim($text) !== '' ? trim($text) : null;
}

function fallback_ai_chat(string $message, ?array $dream): string
{
    $mood = $dream['dominant_mood'] ?? 'mysterious';
    $title = $dream['title'] ?? 'this dream';
    $lower = strtolower($message);

    if (str_contains($lower, 'symbol') || str_contains($lower, 'mean')) {
        return "I would read {$title} gently rather than literally. Start with the strongest symbol, then ask: what feeling did it carry, what changed around it, and what did it seem to want from you?";
    }

    if (str_contains($lower, 'write') || str_contains($lower, 'prompt')) {
        return "Try this: write the dream from the point of view of one object inside it. Let the {$mood} atmosphere color every sentence, and stop right before the dream explains itself.";
    }

    return "I am sensing a {$mood} signal around {$title}. A useful next step is to name the strongest emotion, the strangest image, and the moment where the dream shifted. Those three points usually reveal the hidden shape.";
}

function openai_output_text(array $response): ?string
{
    $text = $response['output_text'] ?? null;
    if (!$text && isset($response['output']) && is_array($response['output'])) {
        foreach ($response['output'] as $output) {
            foreach (($output['content'] ?? []) as $content) {
                if (($content['type'] ?? '') === 'output_text' && isset($content['text'])) {
                    return (string) $content['text'];
                }
            }
        }
    }

    return is_string($text) ? $text : null;
}

function generate_openai_image(array $analysis): ?string
{
    if (dreamscape_env('OPENAI_GENERATE_IMAGES', 'false') !== 'true') {
        return null;
    }

    $apiKey = (string) dreamscape_env('OPENAI_API_KEY', '');
    if ($apiKey === '') {
        return null;
    }

    $prompt = trim((string) ($analysis['image_prompt'] ?? ''));
    if ($prompt === '') {
        return null;
    }

    $payload = [
        'model' => (string) dreamscape_env('OPENAI_IMAGE_MODEL', 'gpt-image-1'),
        'prompt' => $prompt . ' Cinematic surreal dream journal artwork, no text, atmospheric neon haze.',
        'size' => '1024x1024',
        'quality' => (string) dreamscape_env('OPENAI_IMAGE_QUALITY', 'low'),
        'n' => 1,
    ];

    $response = http_json('https://api.openai.com/v1/images/generations', $payload, [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
    ]);

    $image = $response['data'][0] ?? null;
    if (isset($image['b64_json'])) {
        return 'data:image/png;base64,' . $image['b64_json'];
    }

    return $image['url'] ?? null;
}

function spotify_music(array $analysis): array
{
    $clientId = (string) dreamscape_env('SPOTIFY_CLIENT_ID', '');
    $clientSecret = (string) dreamscape_env('SPOTIFY_CLIENT_SECRET', '');
    if ($clientId === '' || $clientSecret === '') {
        return [];
    }

    $tokenResponse = http_form('https://accounts.spotify.com/api/token', ['grant_type' => 'client_credentials'], [
        'Authorization: Basic ' . base64_encode($clientId . ':' . $clientSecret),
        'Content-Type: application/x-www-form-urlencoded',
    ]);
    $token = $tokenResponse['access_token'] ?? null;
    if (!is_string($token) || $token === '') {
        return [];
    }

    $query = trim((string) ($analysis['music_query'] ?? 'ambient dreamscape'));
    $url = 'https://api.spotify.com/v1/search?q=' . rawurlencode($query) . '&type=playlist,track&limit=6&market=US';
    $response = http_get_json($url, ['Authorization: Bearer ' . $token]);
    if (!$response) {
        return [];
    }

    $items = [];
    foreach (($response['playlists']['items'] ?? []) as $playlist) {
        if (!$playlist) {
            continue;
        }
        $items[] = [
            'title' => (string) ($playlist['name'] ?? 'Ambient dream playlist'),
            'artist' => (string) ($playlist['owner']['display_name'] ?? 'Spotify'),
            'url' => (string) ($playlist['external_urls']['spotify'] ?? ''),
            'type' => 'playlist',
            'cover' => (string) ($playlist['images'][0]['url'] ?? ''),
        ];
    }

    foreach (($response['tracks']['items'] ?? []) as $track) {
        if (!$track) {
            continue;
        }
        $artists = array_map(static fn(array $artist): string => (string) ($artist['name'] ?? ''), $track['artists'] ?? []);
        $items[] = [
            'title' => (string) ($track['name'] ?? 'Ambient track'),
            'artist' => implode(', ', array_filter($artists)) ?: 'Unknown artist',
            'url' => (string) ($track['external_urls']['spotify'] ?? ''),
            'type' => 'track',
            'cover' => (string) ($track['album']['images'][0]['url'] ?? ''),
        ];
    }

    return array_slice(array_values(array_filter($items, static fn(array $item): bool => $item['url'] !== '')), 0, 5);
}

function http_json(string $url, array $payload, array $headers): ?array
{
    if (!function_exists('curl_init')) {
        return null;
    }

    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 30,
    ]);
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if (!is_string($raw) || $status < 200 || $status >= 300) {
        return null;
    }

    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

function http_form(string $url, array $payload, array $headers): ?array
{
    if (!function_exists('curl_init')) {
        return null;
    }

    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($payload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 20,
    ]);
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if (!is_string($raw) || $status < 200 || $status >= 300) {
        return null;
    }

    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

function http_get_json(string $url, array $headers): ?array
{
    if (!function_exists('curl_init')) {
        return null;
    }

    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 20,
    ]);
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);

    if (!is_string($raw) || $status < 200 || $status >= 300) {
        return null;
    }

    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

function normalize_analysis(array $analysis, string $dream): array
{
    $fallback = analyze_locally($dream);
    $analysis = array_merge($fallback, array_filter($analysis, static fn(mixed $value): bool => $value !== null && $value !== ''));
    $analysis['emotions'] = array_slice(array_values(array_filter($analysis['emotions'] ?? [])), 0, 5);
    $analysis['symbols'] = array_slice(array_values(array_filter($analysis['symbols'] ?? [])), 0, 6);
    $analysis['themes'] = array_slice(array_values(array_filter($analysis['themes'] ?? [])), 0, 6);
    $analysis['palette'] = sanitize_palette($analysis['palette'] ?? $fallback['palette']);
    $analysis['dominant_mood'] = strtolower(preg_replace('/[^a-zA-Z ]/', '', (string) ($analysis['dominant_mood'] ?? $fallback['dominant_mood'])));
    $analysis['dominant_mood'] = trim($analysis['dominant_mood']) ?: $fallback['dominant_mood'];
    return $analysis;
}

function sanitize_palette(array $palette): array
{
    $clean = [];
    foreach ($palette as $color) {
        $color = trim((string) $color);
        if (preg_match('/^#[0-9a-fA-F]{6}$/', $color)) {
            $clean[] = $color;
        }
    }

    return array_slice(array_pad($clean, 5, '#8b5cf6'), 0, 5);
}

function analyze_locally(string $dream): array
{
    $text = strtolower($dream);
    $mood = 'mysterious';
    $scores = [
        'wonder' => ['sky', 'stars', 'light', 'city', 'flying', 'glow', 'moon'],
        'unease' => ['lost', 'chase', 'dark', 'shadow', 'fall', 'running', 'door'],
        'serene' => ['water', 'ocean', 'garden', 'rain', 'forest', 'river', 'quiet'],
        'longing' => ['home', 'childhood', 'friend', 'love', 'voice', 'memory'],
        'electric' => ['machine', 'neon', 'future', 'train', 'club', 'music', 'crowd'],
    ];
    $best = 0;
    foreach ($scores as $label => $words) {
        $score = 0;
        foreach ($words as $word) {
            $score += substr_count($text, $word);
        }
        if ($score > $best) {
            $best = $score;
            $mood = $label;
        }
    }

    $palettes = [
        'wonder' => ['#07081f', '#5b2cff', '#00d4ff', '#ff4fd8', '#f8f7ff'],
        'unease' => ['#05060d', '#3f1d8a', '#0ea5e9', '#ef476f', '#c4b5fd'],
        'serene' => ['#03151c', '#0f766e', '#38bdf8', '#a7f3d0', '#f0fdfa'],
        'longing' => ['#120817', '#7c3aed', '#f472b6', '#fbbf24', '#fff7ed'],
        'electric' => ['#030712', '#2563eb', '#06b6d4', '#f43f5e', '#e0f2fe'],
        'mysterious' => ['#070713', '#6d28d9', '#22d3ee', '#ff4fd8', '#f6f7ff'],
    ];

    $symbolMap = [
        'water' => 'emotional depth and the pull of the unconscious',
        'door' => 'a threshold between known identity and hidden possibility',
        'city' => 'ambition, connection, and the pressure of many selves',
        'forest' => 'intuition, memory, and the unknown path',
        'train' => 'movement through time and a sense of destiny',
        'mirror' => 'self-recognition and altered perspective',
        'moon' => 'quiet guidance, cycles, and night logic',
        'bird' => 'escape, message, and freedom',
        'fire' => 'transformation and urgent feeling',
        'house' => 'inner life, protection, and old rooms of memory',
    ];
    $symbols = [];
    foreach ($symbolMap as $symbol => $meaning) {
        if (str_contains($text, $symbol)) {
            $symbols[] = ['name' => ucfirst($symbol), 'meaning' => $meaning];
        }
    }
    if (!$symbols) {
        $symbols = [
            ['name' => 'Threshold light', 'meaning' => 'a feeling that something unnamed is becoming visible'],
            ['name' => 'Shifting architecture', 'meaning' => 'your mind rearranging memory into a navigable landscape'],
        ];
    }

    return [
        'emotions' => [
            ['label' => $mood === 'unease' ? 'tension' : 'awe', 'intensity' => 78],
            ['label' => $mood === 'serene' ? 'calm' : 'curiosity', 'intensity' => 64],
            ['label' => 'vulnerability', 'intensity' => 47],
        ],
        'symbols' => $symbols,
        'themes' => ['transition', 'hidden memory', 'identity', 'emotional navigation'],
        'visual_atmosphere' => 'A dark cinematic world of floating light, soft fog, reflective surfaces, and impossible distance.',
        'interpretation' => 'This dream reads like a passage through a private inner landscape. Its images suggest a mind trying to connect feeling, memory, and momentum without forcing a single literal answer.',
        'dominant_mood' => $mood,
        'palette' => $palettes[$mood] ?? $palettes['mysterious'],
        'music_query' => $mood . ' ambient cinematic dream music',
        'image_prompt' => 'A surreal cinematic dreamscape with ' . $mood . ' emotion, neon mist, reflective ground, floating symbols, deep shadows, and a vast luminous horizon.',
    ];
}

function fallback_music(array $analysis): array
{
    $mood = strtolower((string) ($analysis['dominant_mood'] ?? 'mysterious'));
    $sets = [
        'serene' => [
            ['title' => 'Weightless', 'artist' => 'Marconi Union', 'query' => 'Weightless Marconi Union'],
            ['title' => 'An Ending', 'artist' => 'Brian Eno', 'query' => 'An Ending Brian Eno'],
            ['title' => 'Deep Blue Day', 'artist' => 'Brian Eno', 'query' => 'Deep Blue Day Brian Eno'],
        ],
        'unease' => [
            ['title' => 'Night Drive', 'artist' => 'Chromatics', 'query' => 'Night Drive Chromatics'],
            ['title' => 'The Alien', 'artist' => 'Ben Salisbury Geoff Barrow', 'query' => 'The Alien Annihilation soundtrack'],
            ['title' => 'Dream Is Collapsing', 'artist' => 'Hans Zimmer', 'query' => 'Dream Is Collapsing Hans Zimmer'],
        ],
        'wonder' => [
            ['title' => 'A Moment Apart', 'artist' => 'ODESZA', 'query' => 'A Moment Apart ODESZA'],
            ['title' => 'Intro', 'artist' => 'M83', 'query' => 'Intro M83'],
            ['title' => 'Says', 'artist' => 'Nils Frahm', 'query' => 'Says Nils Frahm'],
        ],
        'electric' => [
            ['title' => 'Strobe', 'artist' => 'deadmau5', 'query' => 'Strobe deadmau5'],
            ['title' => 'Genesis', 'artist' => 'Justice', 'query' => 'Genesis Justice'],
            ['title' => 'Midnight City', 'artist' => 'M83', 'query' => 'Midnight City M83'],
        ],
    ];
    $tracks = $sets[$mood] ?? $sets['wonder'];

    return array_map(static fn(array $track): array => [
        'title' => $track['title'],
        'artist' => $track['artist'],
        'url' => 'https://open.spotify.com/search/' . rawurlencode($track['query']),
        'type' => 'search',
        'cover' => '',
    ], $tracks);
}

function expand_locally(string $dream, array $analysis, string $mode): string
{
    $mood = strtolower((string) ($analysis['dominant_mood'] ?? 'mysterious'));
    $symbols = array_map(static fn(mixed $symbol): string => is_array($symbol) ? (string) ($symbol['name'] ?? '') : (string) $symbol, $analysis['symbols'] ?? []);
    $symbol = trim($symbols[0] ?? 'the hidden door') ?: 'the hidden door';
    $atmosphere = (string) ($analysis['visual_atmosphere'] ?? 'neon fog and impossible distance');

    return match ($mode) {
        'poem' => "In the hush after sleep,\n{$symbol} keeps its light under glass.\nThe room remembers your footsteps,\n{$mood} colors gather at the edge of the sky,\nand every silence opens like a map.",
        'horror' => "The dream returns, but slower. {$symbol} is waiting where it was not before, breathing in the dark architecture of the scene. The air has the texture of {$atmosphere}. When you reach for the familiar exit, it quietly becomes another entrance.",
        'trailer' => "In a world built from one forgotten dream, a single image refuses to fade. {$symbol} becomes the key. The sky changes color. Memory turns against gravity. This night, the subconscious opens back. DreamScape: {$mood} signal.",
        default => "You move deeper into the dream, following the faint pull of {$symbol}. The world bends into {$atmosphere}, and each step reveals a new layer: not an answer, but a feeling with a horizon. Somewhere ahead, the dream is still writing itself.",
    };
}

function expansion_title(string $mode): string
{
    return match ($mode) {
        'poem' => 'Dream Poem',
        'horror' => 'Shadow Version',
        'trailer' => 'Trailer Narration',
        default => 'Dream Continuation',
    };
}

function auto_title(string $content, array $analysis): string
{
    $symbols = $analysis['symbols'] ?? [];
    if (isset($symbols[0]['name'])) {
        return 'Dream of ' . $symbols[0]['name'];
    }

    $words = preg_split('/\s+/', trim(strip_tags($content))) ?: [];
    $title = implode(' ', array_slice($words, 0, 6));
    return $title !== '' ? ucfirst($title) : 'Untitled dream';
}

function limit_text(string $text, int $limit): string
{
    $text = trim($text);
    if (function_exists('mb_strlen') && function_exists('mb_substr')) {
        return mb_strlen($text) > $limit ? mb_substr($text, 0, $limit) : $text;
    }

    return strlen($text) > $limit ? substr($text, 0, $limit) : $text;
}
