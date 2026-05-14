<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#070713">
    <title>DreamScape</title>
    <link rel="manifest" href="manifest.webmanifest">
    <link rel="icon" href="assets/icons/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body data-route="title">
    <canvas id="starfield" aria-hidden="true"></canvas>
    <div class="aurora" aria-hidden="true"></div>

    <header class="topbar">
        <button class="brand-button" type="button" data-route="landing" aria-label="DreamScape home">
            <span class="brand-mark"></span>
            <span>DreamScape</span>
        </button>
        <div class="topbar-actions">
            <button class="ghost-button" type="button" data-route="gallery">Gallery</button>
            <button class="ghost-button theme-toggle" type="button" data-theme-toggle>Light Mode</button>
            <button class="ghost-button" type="button" data-route="chat" data-auth-only="signed-in">Chat</button>
            <button class="primary-button small" type="button" data-route="auth" data-auth-only="signed-out">Sign in</button>
            <button class="ghost-button" type="button" id="logoutButton" data-auth-only="signed-in">Log out</button>
        </div>
    </header>

    <aside class="sidebar" data-auth-only="signed-in">
        <button class="brand-button sidebar-brand" type="button" data-route="dashboard" aria-label="DreamScape dashboard">
            <span class="brand-mark"></span>
            <span>DreamScape</span>
        </button>
        <nav class="nav-stack" aria-label="Primary navigation">
            <button type="button" data-route="dashboard" class="nav-link active"><span class="nav-icon">D</span><span>Dashboard</span></button>
            <button type="button" data-route="editor" class="nav-link"><span class="nav-icon">E</span><span>Editor</span></button>
            <button type="button" data-route="visualization" class="nav-link"><span class="nav-icon">V</span><span>Visualization</span></button>
            <button type="button" data-route="map" class="nav-link"><span class="nav-icon">M</span><span>Dream Map</span></button>
            <button type="button" data-route="chat" class="nav-link"><span class="nav-icon">C</span><span>Chat</span></button>
            <button type="button" data-route="gallery" class="nav-link"><span class="nav-icon">G</span><span>Gallery</span></button>
        </nav>
        <button class="ghost-button small sidebar-theme" type="button" data-theme-toggle>Light Mode</button>
        <div class="sidebar-status">
            <span class="pulse-dot"></span>
            <span id="sidebarUser">Nocturnal mode</span>
            <strong id="sidebarStreak">0 day streak</strong>
        </div>
    </aside>

    <main class="app-shell" id="appShell">
        <section class="view title-view active" data-view="title">
            <div class="title-screen">
                <div class="title-orbit" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <div class="title-card">
                    <div class="title-card-mark" aria-hidden="true">
                        <span class="brand-mark"></span>
                        <span>DreamScape</span>
                    </div>
                    <div class="title-copy">
                        <p class="eyebrow">enter the night archive</p>
                        <h1>DreamScape</h1>
                        <p>Turn your dreams into living worlds.</p>
                        <div class="hero-actions">
                            <button class="primary-button" type="button" data-route="landing">Enter DreamScape</button>
                            <button class="ghost-button" type="button" data-route="auth">Sign In</button>
                            <button class="ghost-button" type="button" data-theme-toggle>Light Mode</button>
                        </div>
                        <div class="title-card-signals" aria-label="DreamScape features">
                            <span>AI analysis</span>
                            <span>Living scenes</span>
                            <span>Dream map</span>
                        </div>
                        <span class="press-hint">Press Enter to begin</span>
                    </div>
                </div>
            </div>
        </section>

        <section class="view landing-view" data-view="landing">
            <div class="hero-shell">
                <div class="hero-copy">
                    <p class="eyebrow">AI dream atlas</p>
                    <h1>DreamScape</h1>
                    <p class="tagline">Turn your dreams into living worlds.</p>
                    <div class="hero-actions">
                        <button class="primary-button" type="button" data-route="editor">Start Dreaming</button>
                        <button class="ghost-button" type="button" data-route="gallery">Enter Gallery</button>
                    </div>
                </div>
                <div class="hero-visual" aria-label="Abstract neon dream scene">
                    <div class="orb orb-one"></div>
                    <div class="orb orb-two"></div>
                    <div class="dream-plane"></div>
                    <div class="floating-card card-one">
                        <span>emotion</span>
                        <strong>awe</strong>
                    </div>
                    <div class="floating-card card-two">
                        <span>symbol</span>
                        <strong>moon door</strong>
                    </div>
                    <div class="waveform" aria-hidden="true">
                        <i></i><i></i><i></i><i></i><i></i><i></i>
                    </div>
                </div>
            </div>
        </section>

        <section class="view auth-view" data-view="auth">
            <div class="section-head centered">
                <p class="eyebrow">private journal access</p>
                <h2>Open the night archive</h2>
            </div>
            <div class="auth-grid">
                <form class="glass-panel auth-panel" id="loginForm">
                    <h3>Login</h3>
                    <label>Email<input name="email" type="email" autocomplete="email" required></label>
                    <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
                    <button class="primary-button" type="submit">Enter DreamScape</button>
                </form>
                <form class="glass-panel auth-panel" id="registerForm">
                    <h3>Register</h3>
                    <label>Name<input name="name" type="text" autocomplete="name" required></label>
                    <label>Email<input name="email" type="email" autocomplete="email" required></label>
                    <label>Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
                    <button class="ghost-button strong" type="submit">Create Account</button>
                </form>
            </div>
        </section>

        <section class="view dashboard-view" data-view="dashboard">
            <div class="section-head">
                <div>
                    <p class="eyebrow">dream dashboard</p>
                    <h2>Your saved worlds</h2>
                </div>
                <div class="section-actions">
                    <button class="ghost-button small" type="button" data-random-dream>Surprise Me</button>
                    <button class="primary-button small" type="button" data-route="editor">New Dream</button>
                </div>
            </div>

            <div class="glass-panel onboarding-card" id="onboardingCard">
                <div>
                    <p class="eyebrow">first night here</p>
                    <h3>Start with one strange image.</h3>
                    <p>Write whatever survived waking up. A hallway, a color, a sentence, a suspiciously dramatic elevator. DreamScape will handle the cosmic paperwork.</p>
                </div>
                <button class="primary-button" type="button" data-route="editor">Write First Dream</button>
            </div>

            <div class="dashboard-grid">
                <div class="glass-panel stats-panel">
                    <div class="panel-title">
                        <h3>Mood constellation</h3>
                        <span id="dreamCount">0 dreams</span>
                    </div>
                    <canvas id="moodChart" width="360" height="260" aria-label="Mood statistics chart"></canvas>
                    <div class="stat-chips" id="statChips"></div>
                </div>

                <div class="glass-panel search-panel">
                    <div class="panel-title">
                        <h3>Recent dreams</h3>
                    </div>
                    <label class="search-box">
                        <span>Search</span>
                        <input id="dreamSearch" type="search" placeholder="Search symbols, moods, titles">
                    </label>
                    <div class="filter-row" id="moodFilters">
                        <button class="filter-chip active" type="button" data-mood="all">All</button>
                        <button class="filter-chip" type="button" data-mood="wonder">Wonder</button>
                        <button class="filter-chip" type="button" data-mood="unease">Unease</button>
                        <button class="filter-chip" type="button" data-mood="serene">Serene</button>
                        <button class="filter-chip" type="button" data-mood="electric">Electric</button>
                    </div>
                    <div class="dream-list" id="dreamList"></div>
                </div>
            </div>

            <div class="intelligence-grid">
                <div class="glass-panel pattern-panel">
                    <div class="panel-title">
                        <h3>Recurring patterns</h3>
                        <span id="patternSignal">no signal</span>
                    </div>
                    <p class="pattern-summary" id="patternSummary">Write a few dreams and DreamScape will find the images that keep returning.</p>
                    <div class="pattern-columns">
                        <div>
                            <h4>Symbols</h4>
                            <div class="tag-cloud" id="patternSymbols"></div>
                        </div>
                        <div>
                            <h4>Themes</h4>
                            <div class="tag-cloud" id="patternThemes"></div>
                        </div>
                        <div>
                            <h4>Moods</h4>
                            <div class="tag-cloud" id="patternMoods"></div>
                        </div>
                    </div>
                </div>

                <div class="glass-panel timeline-panel">
                    <div class="panel-title">
                        <h3>Mood timeline</h3>
                        <span id="timelineRange">waiting</span>
                    </div>
                    <canvas id="moodTimeline" width="680" height="260" aria-label="Mood timeline chart"></canvas>
                </div>
            </div>

            <div class="insight-grid">
                <div class="glass-panel avatar-panel">
                    <div class="avatar-core" id="avatarCore">
                        <span></span>
                    </div>
                    <div>
                        <p class="eyebrow">dream avatar</p>
                        <h3 id="avatarName">Subconscious Wanderer</h3>
                        <span class="personality-pill" id="personalityPill">Dream personality: calibrating</span>
                        <p id="avatarCopy">Your avatar evolves as your dream archive grows.</p>
                    </div>
                </div>
                <div class="glass-panel badges-panel">
                    <div class="panel-title">
                        <h3>Lucid mode</h3>
                        <span id="streakCount">0 day streak</span>
                    </div>
                    <div class="badge-row" id="badgeRow"></div>
                </div>
            </div>
        </section>

        <section class="view editor-view" data-view="editor">
            <div class="section-head">
                <div>
                    <p class="eyebrow">dream editor</p>
                    <h2>Capture the signal</h2>
                </div>
                <button class="ghost-button small" type="button" id="clearEditor">Clear</button>
            </div>

            <div class="editor-grid">
                <form class="glass-panel editor-panel" id="dreamForm">
                    <div class="daily-prompt">
                        <div>
                            <p class="eyebrow">daily prompt</p>
                            <p id="dailyPromptText">What image from last night still feels charged?</p>
                        </div>
                        <button class="ghost-button small" type="button" id="insertPrompt">Insert Prompt</button>
                    </div>
                    <label>Title<input id="dreamTitle" name="title" type="text" placeholder="Dream of the neon river"></label>
                    <label class="dream-text-label">Dream
                        <textarea id="dreamText" name="content" placeholder="Write the fragments before they fade..." required></textarea>
                    </label>
                    <div class="editor-actions">
                        <button class="primary-button" type="submit" id="analyzeButton">Analyze & Create Scene</button>
                        <label class="toggle-line"><input id="shareToggle" type="checkbox"> Share anonymously</label>
                        <button class="ghost-button" type="button" id="jumpToScene">View Scene</button>
                        <button class="ghost-button" type="button" id="copyCurrentDream">Copy Dream</button>
                        <button class="ghost-button" type="button" id="dreamSparkButton">Dream Spark</button>
                        <button class="ghost-button danger-button" type="button" id="deleteCurrentDream">Delete Dream</button>
                    </div>
                </form>

                <div class="glass-panel results-panel" id="resultsPanel">
                    <div class="panel-title">
                        <h3>AI interpretation</h3>
                        <span id="resultMood">waiting</span>
                    </div>
                    <div class="weirdness-panel" id="weirdnessPanel">
                        <div class="weirdness-copy">
                            <span>Weirdness meter</span>
                            <strong id="weirdnessLabel">calibrating</strong>
                        </div>
                        <div class="weirdness-track"><span id="weirdnessFill"></span></div>
                        <p id="weirdnessNote">The dream blender is currently unplugged.</p>
                    </div>
                    <div class="emotion-bars" id="emotionBars"></div>
                    <div class="mini-section">
                        <h4>Symbols</h4>
                        <div class="tag-cloud" id="symbolTags"></div>
                    </div>
                    <div class="mini-section">
                        <h4>Themes</h4>
                        <div class="tag-cloud" id="themeTags"></div>
                    </div>
                    <p class="interpretation" id="interpretationText">Write a dream and let the platform map its emotional weather.</p>
                    <div class="mini-section expansion-section">
                        <h4>Dream expansion</h4>
                        <div class="expansion-controls" id="expansionModes">
                            <button class="filter-chip active" type="button" data-expand="story">Story</button>
                            <button class="filter-chip" type="button" data-expand="poem">Poem</button>
                            <button class="filter-chip" type="button" data-expand="horror">Horror</button>
                            <button class="filter-chip" type="button" data-expand="trailer">Trailer</button>
                        </div>
                        <div class="expansion-output" id="expansionOutput">Select a mode after writing or opening a dream.</div>
                    </div>
                </div>
            </div>
        </section>

        <section class="view visualization-view" data-view="visualization">
            <div class="section-head">
                <div>
                    <p class="eyebrow">dream visualization</p>
                    <h2>Living scene</h2>
                </div>
                <div class="visual-actions">
                    <select id="dreamSelect" class="dream-select" aria-label="Select dream"></select>
                    <button class="ghost-button small" type="button" data-random-dream>Surprise Me</button>
                    <button class="ghost-button small" type="button" id="ambientToggle">Ambient</button>
                    <button class="primary-button small" type="button" id="replayButton">Night Replay</button>
                    <button class="ghost-button small danger-button" type="button" id="deleteSceneDream">Delete</button>
                </div>
            </div>

            <div class="visual-grid">
                <div class="scene-frame" id="sceneFrame">
                    <canvas id="sceneCanvas" width="900" height="620" aria-label="Generated dream scene"></canvas>
                    <img id="sceneImage" alt="AI-generated dream scene">
                    <div class="scene-caption">
                        <span id="sceneMood">mysterious</span>
                        <strong id="sceneTitle">No dream selected</strong>
                    </div>
                </div>
                <div class="side-stack">
                    <div class="glass-panel">
                        <div class="panel-title">
                            <h3>Color palette</h3>
                        </div>
                        <div class="palette-row" id="paletteRow"></div>
                    </div>
                    <div class="glass-panel">
                        <div class="panel-title">
                            <h3>Ambient matches</h3>
                        </div>
                        <div class="music-list" id="musicList"></div>
                    </div>
                    <div class="glass-panel">
                        <div class="panel-title">
                            <h3>Visual atmosphere</h3>
                        </div>
                        <p class="atmosphere-copy" id="atmosphereCopy">Select or analyze a dream to generate its atmosphere.</p>
                    </div>
                    <div class="glass-panel share-card-panel" id="shareCardPanel">
                        <div class="dream-share-card" id="dreamShareCard">
                            <span class="share-kicker">DreamScape signal</span>
                            <h3 id="shareCardTitle">No dream selected</h3>
                            <div class="share-card-meta">
                                <span id="shareCardMood">mysterious</span>
                                <span id="shareCardDate">night archive</span>
                                <span id="shareCardWeirdness">weirdness pending</span>
                            </div>
                            <p id="shareCardInterpretation">Analyze a dream to create a polished share card.</p>
                            <div class="tag-cloud" id="shareCardTags"></div>
                        </div>
                        <button class="ghost-button small" type="button" id="copyShareSummary">Copy Summary</button>
                    </div>
                </div>
            </div>
        </section>

        <section class="view map-view" data-view="map">
            <div class="section-head">
                <div>
                    <p class="eyebrow">dream map</p>
                    <h2>Subconscious universe</h2>
                </div>
                <button class="primary-button small" type="button" data-route="editor">Add Planet</button>
            </div>

            <div class="map-grid">
                <div class="dream-map-frame">
                    <canvas id="dreamMapCanvas" width="1100" height="720" aria-label="Connected dream universe map"></canvas>
                    <div class="map-tooltip" id="mapTooltip"></div>
                </div>
                <div class="side-stack">
                    <div class="glass-panel">
                        <div class="panel-title">
                            <h3>Selected planet</h3>
                            <span id="mapMood">waiting</span>
                        </div>
                        <h4 id="mapTitle">No dream selected</h4>
                        <p class="atmosphere-copy" id="mapCopy">Recurring symbols and themes become routes through your archive.</p>
                    </div>
                    <div class="glass-panel">
                        <div class="panel-title">
                            <h3>Recurring signals</h3>
                        </div>
                        <div class="tag-cloud" id="mapSignals"></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="view gallery-view" data-view="gallery">
            <div class="section-head">
                <div>
                    <p class="eyebrow">public dream gallery</p>
                    <h2>Anonymous transmissions</h2>
                </div>
                <button class="ghost-button small" type="button" id="refreshGallery">Refresh</button>
            </div>
            <div class="gallery-grid" id="galleryGrid"></div>
            <button class="primary-button gallery-more" type="button" id="loadMoreGallery">Load More</button>
        </section>

        <section class="view chat-view" data-view="chat">
            <div class="section-head">
                <div>
                    <p class="eyebrow">dream chat</p>
                    <h2>Talk through the signal</h2>
                </div>
                <button class="ghost-button small" type="button" id="refreshChat">Refresh Room</button>
            </div>

            <div class="chat-grid">
                <div class="glass-panel chat-panel">
                    <div class="chat-tabs" id="chatModes">
                        <button class="filter-chip active" type="button" data-chat-mode="ai">AI Guide</button>
                        <button class="filter-chip" type="button" data-chat-mode="room">Dream Lounge</button>
                    </div>
                    <div class="chat-messages" id="chatMessages" aria-live="polite"></div>
                    <form class="chat-form" id="chatForm">
                        <input id="chatInput" type="text" maxlength="800" placeholder="Ask the AI about a dream, or send a message to the lounge..." autocomplete="off">
                        <button class="primary-button" type="submit">Send</button>
                    </form>
                </div>

                <div class="side-stack">
                    <div class="glass-panel chat-context">
                        <div class="panel-title">
                            <h3>Current context</h3>
                            <span id="chatContextMood">mysterious</span>
                        </div>
                        <h4 id="chatContextTitle">No dream selected</h4>
                        <p id="chatContextCopy">Open a dream first and the AI guide can respond with that dream in mind.</p>
                    </div>
                    <div class="glass-panel chat-context">
                        <div class="panel-title">
                            <h3>Modes</h3>
                        </div>
                        <div class="chat-mode-list">
                            <span><strong>AI Guide</strong> private reflection and writing help.</span>
                            <span><strong>Dream Lounge</strong> shared messages with signed-in users.</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <nav class="bottom-nav" data-auth-only="signed-in" aria-label="Mobile navigation">
        <button type="button" data-route="dashboard" class="active"><span>D</span>Dashboard</button>
        <button type="button" data-route="editor"><span>E</span>Editor</button>
        <button type="button" data-route="visualization"><span>V</span>Scene</button>
        <button type="button" data-route="map"><span>M</span>Map</button>
        <button type="button" data-route="chat"><span>C</span>Chat</button>
        <button type="button" data-route="gallery"><span>G</span>Gallery</button>
    </nav>

    <div class="toast" id="toast" role="status" aria-live="polite"></div>
    <div class="loading-veil" id="loadingVeil" aria-hidden="true">
        <div class="dream-loader"></div>
        <p id="loadingText">weaving dream signals</p>
    </div>

    <script src="assets/js/app.js" defer></script>
</body>
</html>
