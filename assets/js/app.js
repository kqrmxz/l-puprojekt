const state = {
    user: null,
    dreams: [],
    currentDream: null,
    filterMood: 'all',
    galleryPage: 1,
    galleryHasMore: true,
    route: 'title',
    theme: 'dark',
    chatMode: 'ai',
    aiMessages: [],
    loadingMessageIndex: 0,
    mapNodes: [],
    activeExpansionMode: 'story',
    audio: {
        context: null,
        gain: null,
        oscillators: [],
        active: false,
    },
};

const els = {};
const dailyPrompts = [
    'What image from last night still feels charged?',
    'Where were you trying to go, and what kept changing around you?',
    'Which person, place, or object felt symbolic instead of ordinary?',
    'What emotion did the dream leave behind after waking?',
    'If the dream had a color palette, what colors would it use?',
    'What door, road, room, sky, or threshold appeared in the dream?',
    'What did the dream seem to protect, reveal, or hide?',
];
const loadingMessages = [
    'weaving dream signals',
    'asking the moon for a second opinion',
    'sorting fog by emotional density',
    'checking whether that hallway was symbolic',
    'politely interviewing the subconscious',
    'turning dream static into starlight',
];
const analysisReactions = [
    'Dream decoded. Very cinematic. Slightly suspicious.',
    'Analysis complete. The subconscious has entered the chat.',
    'Dream saved. Reality may now resume normal operations.',
    'Scene generated. The night archive approves.',
];
const sparkChallenges = [
    'Rewrite the next scene from the viewpoint of the strangest object.',
    'Add one impossible sound, then follow where it came from.',
    'Give the dream a secret door and write what is behind it.',
    'Turn the main symbol into a character with suspiciously good timing.',
    'Describe the scene like a movie trailer whispered at 2 AM.',
];

document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    initTheme();
    bindEvents();
    initStarfield();
    registerServiceWorker();
    boot();
});

function cacheElements() {
    Object.assign(els, {
        body: document.body,
        views: document.querySelectorAll('.view'),
        routeButtons: document.querySelectorAll('[data-route]'),
        navLinks: document.querySelectorAll('.nav-link, .bottom-nav button'),
        themeButtons: document.querySelectorAll('[data-theme-toggle]'),
        randomDreamButtons: document.querySelectorAll('[data-random-dream]'),
        loginForm: document.getElementById('loginForm'),
        registerForm: document.getElementById('registerForm'),
        logoutButton: document.getElementById('logoutButton'),
        sidebarUser: document.getElementById('sidebarUser'),
        sidebarStreak: document.getElementById('sidebarStreak'),
        dreamList: document.getElementById('dreamList'),
        dreamSearch: document.getElementById('dreamSearch'),
        moodFilters: document.getElementById('moodFilters'),
        dreamForm: document.getElementById('dreamForm'),
        dreamTitle: document.getElementById('dreamTitle'),
        dreamText: document.getElementById('dreamText'),
        analyzeButton: document.getElementById('analyzeButton'),
        clearEditor: document.getElementById('clearEditor'),
        shareToggle: document.getElementById('shareToggle'),
        onboardingCard: document.getElementById('onboardingCard'),
        dailyPromptText: document.getElementById('dailyPromptText'),
        insertPrompt: document.getElementById('insertPrompt'),
        jumpToScene: document.getElementById('jumpToScene'),
        copyCurrentDream: document.getElementById('copyCurrentDream'),
        dreamSparkButton: document.getElementById('dreamSparkButton'),
        deleteCurrentDream: document.getElementById('deleteCurrentDream'),
        resultMood: document.getElementById('resultMood'),
        weirdnessPanel: document.getElementById('weirdnessPanel'),
        weirdnessLabel: document.getElementById('weirdnessLabel'),
        weirdnessFill: document.getElementById('weirdnessFill'),
        weirdnessNote: document.getElementById('weirdnessNote'),
        emotionBars: document.getElementById('emotionBars'),
        symbolTags: document.getElementById('symbolTags'),
        themeTags: document.getElementById('themeTags'),
        interpretationText: document.getElementById('interpretationText'),
        expansionModes: document.getElementById('expansionModes'),
        expansionOutput: document.getElementById('expansionOutput'),
        dreamSelect: document.getElementById('dreamSelect'),
        sceneFrame: document.getElementById('sceneFrame'),
        sceneCanvas: document.getElementById('sceneCanvas'),
        sceneImage: document.getElementById('sceneImage'),
        sceneMood: document.getElementById('sceneMood'),
        sceneTitle: document.getElementById('sceneTitle'),
        ambientToggle: document.getElementById('ambientToggle'),
        replayButton: document.getElementById('replayButton'),
        paletteRow: document.getElementById('paletteRow'),
        musicList: document.getElementById('musicList'),
        atmosphereCopy: document.getElementById('atmosphereCopy'),
        deleteSceneDream: document.getElementById('deleteSceneDream'),
        shareCardPanel: document.getElementById('shareCardPanel'),
        shareCardTitle: document.getElementById('shareCardTitle'),
        shareCardMood: document.getElementById('shareCardMood'),
        shareCardDate: document.getElementById('shareCardDate'),
        shareCardWeirdness: document.getElementById('shareCardWeirdness'),
        shareCardInterpretation: document.getElementById('shareCardInterpretation'),
        shareCardTags: document.getElementById('shareCardTags'),
        copyShareSummary: document.getElementById('copyShareSummary'),
        dreamMapCanvas: document.getElementById('dreamMapCanvas'),
        mapTooltip: document.getElementById('mapTooltip'),
        mapMood: document.getElementById('mapMood'),
        mapTitle: document.getElementById('mapTitle'),
        mapCopy: document.getElementById('mapCopy'),
        mapSignals: document.getElementById('mapSignals'),
        avatarCore: document.getElementById('avatarCore'),
        avatarName: document.getElementById('avatarName'),
        personalityPill: document.getElementById('personalityPill'),
        avatarCopy: document.getElementById('avatarCopy'),
        badgeRow: document.getElementById('badgeRow'),
        streakCount: document.getElementById('streakCount'),
        patternSignal: document.getElementById('patternSignal'),
        patternSummary: document.getElementById('patternSummary'),
        patternSymbols: document.getElementById('patternSymbols'),
        patternThemes: document.getElementById('patternThemes'),
        patternMoods: document.getElementById('patternMoods'),
        moodTimeline: document.getElementById('moodTimeline'),
        timelineRange: document.getElementById('timelineRange'),
        galleryGrid: document.getElementById('galleryGrid'),
        loadMoreGallery: document.getElementById('loadMoreGallery'),
        refreshGallery: document.getElementById('refreshGallery'),
        dreamCount: document.getElementById('dreamCount'),
        moodChart: document.getElementById('moodChart'),
        statChips: document.getElementById('statChips'),
        toast: document.getElementById('toast'),
        loadingVeil: document.getElementById('loadingVeil'),
        loadingText: document.getElementById('loadingText'),
        chatModes: document.getElementById('chatModes'),
        chatMessages: document.getElementById('chatMessages'),
        chatForm: document.getElementById('chatForm'),
        chatInput: document.getElementById('chatInput'),
        refreshChat: document.getElementById('refreshChat'),
        chatContextMood: document.getElementById('chatContextMood'),
        chatContextTitle: document.getElementById('chatContextTitle'),
        chatContextCopy: document.getElementById('chatContextCopy'),
    });
}

function bindEvents() {
    els.routeButtons.forEach((button) => {
        button.addEventListener('click', () => routeTo(button.dataset.route));
    });
    els.themeButtons.forEach((button) => {
        button.addEventListener('click', toggleTheme);
    });
    els.loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        await authSubmit('login', new FormData(els.loginForm));
    });

    els.registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        await authSubmit('register', new FormData(els.registerForm));
    });

    els.logoutButton.addEventListener('click', async () => {
        await api('logout');
        state.user = null;
        state.dreams = [];
        state.currentDream = null;
        syncAuth();
        routeTo('title');
        toast('Logged out of DreamScape.');
    });

    els.dreamSearch.addEventListener('input', renderDreams);
    els.moodFilters.addEventListener('click', (event) => {
        const button = event.target.closest('[data-mood]');
        if (!button) return;
        state.filterMood = button.dataset.mood;
        els.moodFilters.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('active', chip === button));
        renderDreams();
    });

    els.dreamForm.addEventListener('submit', analyzeDream);
    els.clearEditor.addEventListener('click', clearEditor);
    els.shareToggle.addEventListener('change', updateSharing);
    els.insertPrompt.addEventListener('click', insertDailyPrompt);
    els.jumpToScene.addEventListener('click', () => {
        if (!state.currentDream) {
            toast('Analyze or open a dream first.');
            return;
        }
        routeTo('visualization');
    });
    els.copyCurrentDream.addEventListener('click', () => copyDreamText());
    els.dreamSparkButton.addEventListener('click', dreamSpark);
    els.deleteCurrentDream.addEventListener('click', () => deleteDream(state.currentDream));
    els.expansionModes.addEventListener('click', expandDream);
    els.ambientToggle.addEventListener('click', toggleAmbient);
    els.replayButton.addEventListener('click', nightReplay);
    els.deleteSceneDream.addEventListener('click', () => deleteDream(state.currentDream));
    els.copyShareSummary.addEventListener('click', copyShareSummary);
    els.dreamMapCanvas.addEventListener('mousemove', handleMapPointer);
    els.dreamMapCanvas.addEventListener('click', handleMapClick);
    els.dreamMapCanvas.addEventListener('mouseleave', () => els.mapTooltip.classList.remove('show'));

    els.dreamSelect.addEventListener('change', () => {
        const dream = state.dreams.find((item) => String(item.id) === els.dreamSelect.value);
        if (dream) {
            state.currentDream = dream;
            renderVisualization(dream);
        }
    });

    els.refreshGallery.addEventListener('click', () => loadGallery(true));
    els.loadMoreGallery.addEventListener('click', () => loadGallery(false));
    els.chatModes.addEventListener('click', switchChatMode);
    els.chatForm.addEventListener('submit', sendChatMessage);
    els.refreshChat.addEventListener('click', () => {
        if (state.chatMode === 'room') loadRoomMessages();
        else renderAiChat();
    });
    window.addEventListener('resize', () => {
        renderVisualization(state.currentDream);
        if (state.route === 'map') renderDreamMap();
    });
    document.addEventListener('pointermove', createCursorSpark);
    document.addEventListener('pointerdown', rippleButton);
    document.addEventListener('click', (event) => {
        if (event.target.closest('[data-random-dream]')) {
            randomDream();
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && state.route === 'title') {
            routeTo('landing');
        }
        if (event.key.toLowerCase() === 'w' && event.altKey) {
            toast('Weirdness protocol armed. Dreams remain legally nonbinding.');
        }
    });
}

async function boot() {
    renderDailyPrompt();
    const response = await api('me', {}, 'GET', false);
    if (response.ok && response.user) {
        state.user = response.user;
        syncAuth();
        await loadDreams();
        routeTo('dashboard');
    } else {
        syncAuth();
        renderVisualization(null);
        routeTo('title');
    }
    await loadGallery(true);
}

async function api(action, data = {}, method = 'POST', showErrors = true) {
    const options = {
        method,
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
    };

    if (method !== 'GET') {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`api.php?action=${encodeURIComponent(action)}`, options);
        const payload = await response.json();
        if (!payload.ok && showErrors) {
            toast(payload.error || 'Something slipped out of phase.');
        }
        return payload;
    } catch {
        if (showErrors) {
            toast('Network is offline. The app shell is still available.');
        }
        return { ok: false };
    }
}

async function authSubmit(action, formData) {
    loading(true);
    const payload = Object.fromEntries(formData.entries());
    const response = await api(action, payload);
    loading(false);

    if (!response.ok) return;
    state.user = response.user;
    syncAuth();
    await loadDreams();
    routeTo('dashboard');
    toast(action === 'login' ? 'Welcome back.' : 'Account created.');
}

function syncAuth() {
    els.body.classList.toggle('is-authenticated', Boolean(state.user));
    els.sidebarUser.textContent = state.user ? state.user.name : 'Nocturnal mode';
    if (!state.user) {
        els.sidebarStreak.textContent = '0 day streak';
    }
}

function initTheme() {
    const saved = localStorage.getItem('dreamscape-theme');
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    applyTheme(saved || (prefersLight ? 'light' : 'dark'));
}

function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
}

function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    localStorage.setItem('dreamscape-theme', state.theme);
    els.themeButtons.forEach((button) => {
        button.textContent = state.theme === 'dark' ? 'Sun Mode' : 'Moon Mode';
        button.setAttribute('aria-pressed', state.theme === 'light' ? 'true' : 'false');
    });
    renderStats();
    renderMoodTimeline();
    renderVisualization(state.currentDream);
}

function routeTo(route) {
    const protectedRoutes = ['dashboard', 'editor', 'visualization', 'map', 'chat'];
    if (protectedRoutes.includes(route) && !state.user) {
        route = 'auth';
    }

    state.route = route;
    els.body.dataset.route = route;
    els.views.forEach((view) => view.classList.toggle('active', view.dataset.view === route));
    els.navLinks.forEach((button) => button.classList.toggle('active', button.dataset.route === route));

    if (route === 'dashboard' && state.user) {
        loadDreams();
    }
    if (route === 'editor') {
        renderDailyPrompt();
    }
    if (route === 'visualization') {
        renderDreamSelect();
        renderVisualization(state.currentDream || state.dreams[0] || null);
    }
    if (route === 'map') {
        renderDreamMap();
    }
    if (route === 'gallery') {
        loadGallery(true);
    }
    if (route === 'chat') {
        renderChatContext();
        state.chatMode === 'room' ? loadRoomMessages() : renderAiChat();
    }
}

async function loadDreams() {
    if (!state.user) return;
    const response = await api('dreams', {}, 'GET');
    if (!response.ok) return;
    state.dreams = response.dreams || [];
    state.currentDream = state.currentDream
        ? state.dreams.find((dream) => dream.id === state.currentDream.id) || state.dreams[0] || null
        : state.dreams[0] || null;
    renderDreams();
    renderDreamSelect();
    renderStats();
    renderPatterns();
    renderMoodTimeline();
    renderIdentity();
    renderOnboarding();
    if (state.route === 'map') renderDreamMap();
}

function renderDreams() {
    const query = els.dreamSearch.value.trim().toLowerCase();
    const dreams = state.dreams.filter((dream) => {
        const haystack = [
            dream.title,
            dream.content,
            dream.dominant_mood,
            ...(dream.analysis?.themes || []),
            ...(dream.analysis?.symbols || []).map((symbol) => symbol.name),
        ].join(' ').toLowerCase();
        const matchesMood = state.filterMood === 'all' || dream.dominant_mood === state.filterMood;
        return matchesMood && (!query || haystack.includes(query));
    });

    els.dreamList.replaceChildren();
    if (!dreams.length) {
        els.dreamList.append(createDreamEmptyState(Boolean(state.dreams.length)));
        return;
    }

    dreams.forEach((dream) => els.dreamList.append(createDreamCard(dream)));
}

function createDreamEmptyState(hasDreams) {
    const empty = document.createElement('div');
    empty.className = 'empty-state rich-empty';
    const title = document.createElement('h4');
    title.textContent = hasDreams ? 'No matching dream signals' : 'Start with one vivid fragment';
    const copy = document.createElement('p');
    copy.textContent = hasDreams
        ? 'Try another mood filter or search for a symbol, place, or feeling. The archive is dramatic, not gone.'
        : 'Write the image you remember first. A door, a sky, a sentence, the elevator that definitely had opinions.';
    const button = document.createElement('button');
    button.className = 'primary-button small';
    button.type = 'button';
    button.textContent = hasDreams ? 'Clear Search' : 'Write First Dream';
    button.addEventListener('click', () => {
        if (hasDreams) {
            els.dreamSearch.value = '';
            state.filterMood = 'all';
            els.moodFilters.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('active', chip.dataset.mood === 'all'));
            renderDreams();
            return;
        }
        routeTo('editor');
    });
    empty.append(title, copy, button);
    return empty;
}

function createDreamCard(dream) {
    const card = document.createElement('article');
    card.className = 'dream-card';
    card.style.setProperty('--glow', (dream.palette && dream.palette[2]) || '#22d3ee');
    const weirdness = dreamWeirdness(dream);
    card.innerHTML = `
        <div class="dream-card-topline">
            <span class="weirdness-badge">${weirdness.label} ${weirdness.score}% weird</span>
        </div>
        <h4>${escapeHtml(dream.title)}</h4>
        <p>${escapeHtml(excerpt(dream.content, 150))}</p>
        <div class="dream-meta">
            <span>${escapeHtml(dream.dominant_mood || 'mysterious')}</span>
            <span>${formatDate(dream.created_at)}</span>
        </div>
        <div class="dream-card-actions">
            <button class="ghost-button small" type="button" data-card-action="copy">Copy</button>
            <button class="ghost-button small" type="button" data-card-action="edit">Edit</button>
            <button class="primary-button small" type="button" data-card-action="scene">Scene</button>
            <button class="ghost-button small danger-button" type="button" data-card-action="delete">Delete</button>
        </div>
    `;
    card.addEventListener('click', (event) => {
        const action = event.target.closest('[data-card-action]')?.dataset.cardAction || 'scene';
        if (action === 'copy') {
            copyDreamText(dream);
            return;
        }
        if (action === 'delete') {
            deleteDream(dream);
            return;
        }
        state.currentDream = dream;
        hydrateEditor(dream);
        routeTo(action === 'edit' ? 'editor' : 'visualization');
    });
    return card;
}

function randomDream() {
    if (!state.dreams.length) {
        renderRandomVisualState();
        toast('No saved dreams yet, so I improvised responsibly.');
        routeTo(state.user ? 'visualization' : 'landing');
        return;
    }

    const dream = randomItem(state.dreams);
    state.currentDream = dream;
    hydrateEditor(dream);
    renderVisualization(dream);
    routeTo('visualization');
    toast(`Surprise signal: ${dream.title}`);
}

function renderRandomVisualState() {
    const moods = ['cosmic', 'serene', 'electric', 'unease', 'mysterious'];
    const mood = randomItem(moods);
    const palettes = {
        cosmic: ['#09021f', '#7c3aed', '#22d3ee', '#ff4fd8', '#f8f7ff'],
        serene: ['#03151c', '#0f766e', '#38bdf8', '#a7f3d0', '#f0fdfa'],
        electric: ['#030712', '#2563eb', '#06b6d4', '#f43f5e', '#e0f2fe'],
        unease: ['#05060d', '#3f1d8a', '#0ea5e9', '#ef476f', '#c4b5fd'],
        mysterious: ['#070713', '#6d28d9', '#22d3ee', '#ff4fd8', '#f6f7ff'],
    };
    const dream = {
        title: `${titleCase(mood)} drift`,
        dominant_mood: mood,
        content: 'A generated mood scene waiting for a real dream.',
        palette: palettes[mood],
        analysis: {
            visual_atmosphere: 'A spontaneous dream-weather simulation. Not legally a prophecy, but it does have excellent lighting.',
            interpretation: 'This is a random visual state. Add a real dream to give it a memory.',
            symbols: [],
            themes: ['surprise', 'dream weather'],
        },
        music: [],
    };
    renderVisualization(dream);
    return dream;
}

async function analyzeDream(event) {
    event.preventDefault();
    const content = els.dreamText.value.trim();
    if (content.length < 10) {
        toast('Write a little more. The AI cannot analyze a dream crumb.');
        return;
    }

    loading(true);
    els.analyzeButton.disabled = true;
    const previousLabel = els.analyzeButton.textContent;
    els.analyzeButton.textContent = 'Analyzing...';
    const response = await api('analyzeDream', {
        id: state.currentDream?.id || null,
        title: els.dreamTitle.value.trim(),
        content,
    });
    els.analyzeButton.disabled = false;
    els.analyzeButton.textContent = previousLabel;
    loading(false);

    if (!response.ok) return;
    const dream = response.dream;
    const existingIndex = state.dreams.findIndex((item) => item.id === dream.id);
    if (existingIndex >= 0) {
        state.dreams.splice(existingIndex, 1, dream);
    } else {
        state.dreams.unshift(dream);
    }
    state.currentDream = dream;
    els.shareToggle.checked = dream.is_public;
    renderAnalysis(dream);
    renderDreams();
    renderDreamSelect();
    renderStats();
    renderPatterns();
    renderMoodTimeline();
    renderIdentity();
    renderOnboarding();
    renderVisualization(dream);
    routeTo('visualization');
    toast(randomItem(analysisReactions));
}

function hydrateEditor(dream) {
    state.currentDream = dream;
    els.dreamTitle.value = dream.title || '';
    els.dreamText.value = dream.content || '';
    els.shareToggle.checked = Boolean(dream.is_public);
    renderAnalysis(dream);
}

function clearEditor() {
    state.currentDream = null;
    els.dreamTitle.value = '';
    els.dreamText.value = '';
    els.shareToggle.checked = false;
    renderAnalysis(null);
    renderDailyPrompt();
}

function renderDailyPrompt() {
    // Stable date-based rotation keeps the same prompt for everyone throughout the day.
    const dayKey = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const index = Number(dayKey) % dailyPrompts.length;
    els.dailyPromptText.textContent = dailyPrompts[index];
}

function insertDailyPrompt() {
    const prompt = els.dailyPromptText.textContent.trim();
    const intro = `Prompt: ${prompt}\n\n`;
    const current = els.dreamText.value.trimStart();
    els.dreamText.value = current ? `${intro}${current}` : intro;
    els.dreamText.focus();
    toast('Daily prompt inserted.');
}

async function copyDreamText(dream = null) {
    const title = dream?.title || els.dreamTitle.value.trim() || state.currentDream?.title || 'Untitled dream';
    const content = dream?.content || els.dreamText.value.trim() || state.currentDream?.content || '';
    const mood = dream?.dominant_mood || state.currentDream?.dominant_mood || 'draft';
    const tags = dream ? [
        ...(dream.analysis?.symbols || []).slice(0, 3).map((symbol) => symbol.name || symbol),
        ...(dream.analysis?.themes || []).slice(0, 3),
    ].filter(Boolean) : [];

    if (!content) {
        toast('Nothing to copy yet. The dream page is still dramatically blank.');
        return;
    }

    const text = [
        title,
        `Mood: ${mood}`,
        tags.length ? `Signals: ${tags.join(', ')}` : '',
        '',
        content,
    ].filter((line, index) => line || index === 3).join('\n');

    await copyText(text, 'Dream copied. Handle with moonlit care.');
}

function dreamSpark() {
    const source = els.dreamText.value.trim() || state.currentDream?.content || els.dailyPromptText.textContent;
    const fragments = String(source)
        .split(/[\n.!?]+/)
        .map((fragment) => fragment.trim())
        .filter((fragment) => fragment.length > 8);
    const spark = fragments.length
        ? randomItem(fragments)
        : randomItem(['A hallway hums like a forgotten radio', 'The sky opens a private tab', 'A velvet staircase appears underwater']);
    const challenge = randomItem(sparkChallenges);

    if (!els.dreamText.value.trim()) {
        els.dreamText.value = `Dream spark: ${spark}\n\n`;
        els.dreamText.focus();
    }

    els.expansionOutput.textContent = `Dream spark\n\n"${spark}"\n\n${challenge}`;
    toast('Dream Spark lit. The next sentence is now officially suspicious.');
}

async function updateSharing() {
    if (!state.currentDream) {
        els.shareToggle.checked = false;
        toast('Analyze and save the dream before sharing.');
        return;
    }
    const response = await api('updateSharing', {
        id: state.currentDream.id,
        is_public: els.shareToggle.checked,
    });
    if (!response.ok) {
        els.shareToggle.checked = !els.shareToggle.checked;
        return;
    }
    state.currentDream.is_public = els.shareToggle.checked;
    const saved = state.dreams.find((dream) => dream.id === state.currentDream.id);
    if (saved) saved.is_public = els.shareToggle.checked;
    renderIdentity();
    toast(els.shareToggle.checked ? 'Shared anonymously.' : 'Dream returned to private.');
}

async function deleteDream(dream) {
    if (!dream?.id) {
        toast('This dream is not saved yet, so there is nothing to delete.');
        return;
    }

    const confirmed = window.confirm(`Delete "${dream.title || 'this dream'}"? This removes it from your archive.`);
    if (!confirmed) return;

    const response = await api('deleteDream', { id: dream.id });
    if (!response.ok) return;

    const deletedCurrent = state.currentDream?.id === dream.id;
    state.dreams = state.dreams.filter((item) => item.id !== dream.id);

    if (deletedCurrent) {
        state.currentDream = state.dreams[0] || null;
        if (state.currentDream) {
            hydrateEditor(state.currentDream);
        } else {
            clearEditor();
        }
        renderVisualization(state.currentDream);
    }

    renderDreams();
    renderDreamSelect();
    renderStats();
    renderPatterns();
    renderMoodTimeline();
    renderIdentity();
    renderOnboarding();
    renderChatContext();
    if (state.route === 'map') renderDreamMap();
    if (state.route === 'gallery') loadGallery(true);
    toast('Dream deleted. The archive has a tasteful little void now.');
}

async function expandDream(event) {
    const button = event.target.closest('[data-expand]');
    if (!button) return;

    state.activeExpansionMode = button.dataset.expand;
    els.expansionModes.querySelectorAll('[data-expand]').forEach((item) => {
        item.classList.toggle('active', item === button);
    });

    const content = state.currentDream?.content || els.dreamText.value.trim();
    if (content.length < 10) {
        toast('Write or open a dream before expanding it.');
        return;
    }

    els.expansionOutput.textContent = 'expanding dream signal...';
    const response = await api('expandDream', {
        id: state.currentDream?.id || null,
        content,
        mode: state.activeExpansionMode,
    });

    if (!response.ok) {
        els.expansionOutput.textContent = 'Expansion is waiting for a stronger signal.';
        return;
    }

    els.expansionOutput.textContent = response.text;
}

function renderAnalysis(dream) {
    const analysis = dream?.analysis;
    els.resultMood.textContent = dream?.dominant_mood || 'waiting';
    els.interpretationText.textContent = analysis?.interpretation || 'Write a dream and let the platform map its emotional weather.';
    renderWeirdness(dream);
    if (!dream) {
        els.expansionOutput.textContent = 'Select a mode after writing or opening a dream.';
    }
    renderEmotionBars(analysis?.emotions || []);
    renderTags(els.symbolTags, (analysis?.symbols || []).map((symbol) => `${symbol.name}: ${symbol.meaning}`));
    renderTags(els.themeTags, analysis?.themes || []);
}

function renderWeirdness(dream) {
    const weirdness = dreamWeirdness(dream);
    els.weirdnessLabel.textContent = `${weirdness.score}% - ${weirdness.label}`;
    els.weirdnessFill.style.width = `${weirdness.score}%`;
    els.weirdnessNote.textContent = weirdness.note;
}

function renderEmotionBars(emotions) {
    els.emotionBars.replaceChildren();
    if (!emotions.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Emotion analysis will appear here.';
        els.emotionBars.append(empty);
        return;
    }

    emotions.forEach((emotion) => {
        const value = Math.max(0, Math.min(100, Number(emotion.intensity) || 0));
        const row = document.createElement('div');
        row.className = 'emotion-row';
        row.innerHTML = `
            <header><span>${escapeHtml(emotion.label || 'emotion')}</span><span>${value}%</span></header>
            <div class="bar-track"><div class="bar-fill" style="--value:${value}%"></div></div>
        `;
        els.emotionBars.append(row);
    });
}

function renderTags(container, tags) {
    container.replaceChildren();
    if (!tags.length) {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = 'awaiting signal';
        container.append(tag);
        return;
    }
    tags.forEach((value) => {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = value;
        container.append(tag);
    });
}

function renderDreamSelect() {
    els.dreamSelect.replaceChildren();
    if (!state.dreams.length) {
        const option = document.createElement('option');
        option.textContent = 'No dreams yet';
        option.value = '';
        els.dreamSelect.append(option);
        return;
    }

    state.dreams.forEach((dream) => {
        const option = document.createElement('option');
        option.value = dream.id;
        option.textContent = dream.title;
        option.selected = state.currentDream?.id === dream.id;
        els.dreamSelect.append(option);
    });
}

function renderVisualization(dream) {
    const fallbackPalette = ['#070713', '#7c3aed', '#22d3ee', '#ff4fd8', '#f6f7ff'];
    const palette = dream?.palette?.length ? dream.palette : fallbackPalette;
    state.currentDream = dream || null;
    document.body.dataset.mood = normalizeMood(dream?.dominant_mood || 'mysterious');

    els.sceneFrame.style.setProperty('--scene-a', palette[0]);
    els.sceneFrame.style.setProperty('--scene-b', palette[1]);
    els.sceneFrame.style.setProperty('--scene-c', palette[2]);
    els.sceneMood.textContent = dream?.dominant_mood || 'mysterious';
    els.sceneTitle.textContent = dream?.title || 'No dream selected';
    els.atmosphereCopy.textContent = dream?.analysis?.visual_atmosphere || 'Select or analyze a dream to generate its atmosphere.';
    els.sceneImage.src = dream?.image_url || '';
    els.sceneFrame.classList.toggle('has-image', Boolean(dream?.image_url));
    renderPalette(palette);
    renderMusic(dream?.music || []);
    renderShareCard(dream);
    renderChatContext();
    drawScene(palette, dream?.dominant_mood || 'mysterious');
}

function renderPalette(palette) {
    els.paletteRow.replaceChildren();
    palette.forEach((color) => {
        const swatch = document.createElement('span');
        swatch.className = 'palette-swatch';
        swatch.style.setProperty('--swatch', color);
        swatch.title = color;
        els.paletteRow.append(swatch);
    });
}

function renderMusic(items) {
    els.musicList.replaceChildren();
    if (!items.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Ambient matches will appear after analysis.';
        els.musicList.append(empty);
        return;
    }

    items.forEach((item) => {
        const link = document.createElement('a');
        link.className = 'music-item';
        link.href = item.url || '#';
        link.target = '_blank';
        link.rel = 'noreferrer';
        const coverStyle = item.cover ? `style="background-image:url('${escapeAttribute(item.cover)}')"` : '';
        link.innerHTML = `
            <span class="music-cover" ${coverStyle}></span>
            <span><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.artist || item.type || 'ambient')}</span></span>
            <span>${escapeHtml(item.type || 'play')}</span>
        `;
        els.musicList.append(link);
    });
}

function renderShareCard(dream) {
    const tags = dream
        ? [
            ...(dream.analysis?.symbols || []).slice(0, 3).map((symbol) => symbol.name || symbol),
            ...(dream.analysis?.themes || []).slice(0, 3),
        ].filter(Boolean)
        : [];
    const palette = dream?.palette?.length ? dream.palette : ['#7c3aed', '#22d3ee', '#ff4fd8'];
    const weirdness = dreamWeirdness(dream);

    els.shareCardPanel.style.setProperty('--share-a', palette[1] || '#7c3aed');
    els.shareCardPanel.style.setProperty('--share-b', palette[2] || '#22d3ee');
    els.shareCardTitle.textContent = dream?.title || 'No dream selected';
    els.shareCardMood.textContent = dream?.dominant_mood || 'mysterious';
    els.shareCardDate.textContent = dream ? formatDate(dream.created_at) : 'night archive';
    els.shareCardWeirdness.textContent = `${weirdness.score}% weird`;
    els.shareCardInterpretation.textContent = dream?.analysis?.interpretation || 'Analyze a dream to create a polished share card.';
    renderTags(els.shareCardTags, tags.length ? tags : ['awaiting signal']);
}

async function copyShareSummary() {
    if (!state.currentDream) {
        toast('Select a dream before copying a share card.');
        return;
    }
    const dream = state.currentDream;
    const tags = [
        ...(dream.analysis?.symbols || []).slice(0, 3).map((symbol) => symbol.name || symbol),
        ...(dream.analysis?.themes || []).slice(0, 3),
    ].filter(Boolean);
    const text = [
        `DreamScape: ${dream.title}`,
        `Mood: ${dream.dominant_mood || 'mysterious'}`,
        tags.length ? `Signals: ${tags.join(', ')}` : '',
        dream.analysis?.interpretation || excerpt(dream.content, 220),
    ].filter(Boolean).join('\n');

    await copyText(text, 'Share summary copied.');
}

async function copyText(text, successMessage) {
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            const field = document.createElement('textarea');
            field.value = text;
            field.setAttribute('readonly', '');
            field.style.position = 'fixed';
            field.style.opacity = '0';
            document.body.append(field);
            field.select();
            const copied = document.execCommand('copy');
            field.remove();
            if (!copied) throw new Error('copy failed');
        }
        toast(successMessage);
        return true;
    } catch {
        toast('Clipboard is unavailable in this browser.');
        return false;
    }
}

function switchChatMode(event) {
    const button = event.target.closest('[data-chat-mode]');
    if (!button) return;
    state.chatMode = button.dataset.chatMode;
    els.chatModes.querySelectorAll('[data-chat-mode]').forEach((item) => {
        item.classList.toggle('active', item === button);
    });
    els.chatInput.placeholder = state.chatMode === 'ai'
        ? 'Ask the AI guide about symbols, mood, or how to continue a dream...'
        : 'Send an anonymous-feeling message to the Dream Lounge...';
    state.chatMode === 'room' ? loadRoomMessages() : renderAiChat();
}

function renderChatContext() {
    const dream = state.currentDream;
    els.chatContextMood.textContent = dream?.dominant_mood || 'mysterious';
    els.chatContextTitle.textContent = dream?.title || 'No dream selected';
    els.chatContextCopy.textContent = dream?.analysis?.interpretation || 'Open a dream first and the AI guide can respond with that dream in mind.';
}

async function sendChatMessage(event) {
    event.preventDefault();
    const message = els.chatInput.value.trim();
    if (!message) return;

    els.chatInput.value = '';
    if (state.chatMode === 'ai') {
        const userMessage = {
            author: state.user?.name || 'You',
            message,
            created_at: new Date().toISOString(),
            type: 'user',
        };
        state.aiMessages.push(userMessage);
        renderAiChat(true);
        const response = await api('aiChat', {
            message,
            dream_id: state.currentDream?.id || null,
        });
        if (response.ok && response.reply) {
            state.aiMessages.push(response.reply);
        }
        renderAiChat();
        return;
    }

    const response = await api('sendChatMessage', { message });
    if (response.ok) {
        await loadRoomMessages();
    }
}

function renderAiChat(waiting = false) {
    els.chatMessages.replaceChildren();
    const messages = state.aiMessages.length ? state.aiMessages : [{
        author: 'DreamScape AI',
        message: 'Bring me a dream, a symbol, or even one strange image. I can help you reflect on it, expand it, or turn it into a writing direction.',
        created_at: new Date().toISOString(),
        type: 'ai',
    }];
    messages.forEach((message) => els.chatMessages.append(createChatBubble(message)));
    if (waiting) {
        els.chatMessages.append(createChatBubble({
            author: 'DreamScape AI',
            message: 'listening through the static...',
            created_at: new Date().toISOString(),
            type: 'ai pending',
        }));
    }
    scrollChatToBottom();
}

async function loadRoomMessages() {
    els.chatMessages.replaceChildren(createChatEmpty('Loading shared dream signals...'));
    const response = await fetch('api.php?action=chatMessages&limit=50', { credentials: 'same-origin' })
        .then((res) => res.json())
        .catch(() => ({ ok: false }));
    els.chatMessages.replaceChildren();
    if (!response.ok) {
        els.chatMessages.append(createChatEmpty('Dream Lounge is unavailable offline.'));
        return;
    }
    if (!response.messages.length) {
        els.chatMessages.append(createChatEmpty('No one has spoken in the Dream Lounge yet.'));
        return;
    }
    response.messages.forEach((message) => els.chatMessages.append(createChatBubble(message)));
    scrollChatToBottom();
}

function createChatBubble(message) {
    const bubble = document.createElement('article');
    const isMine = message.type === 'user' && message.author === state.user?.name;
    bubble.className = `chat-bubble ${message.type || 'user'} ${isMine ? 'mine' : ''}`;
    const header = document.createElement('header');
    const author = document.createElement('strong');
    author.textContent = message.author || 'Dreamer';
    const time = document.createElement('span');
    time.textContent = formatDate(message.created_at);
    const copy = document.createElement('p');
    copy.textContent = message.message || '';
    header.append(author, time);
    bubble.append(header, copy);
    return bubble;
}

function createChatEmpty(text) {
    const empty = document.createElement('div');
    empty.className = 'empty-state rich-empty';
    const copy = document.createElement('p');
    copy.textContent = text;
    empty.append(copy);
    return empty;
}

function scrollChatToBottom() {
    requestAnimationFrame(() => {
        els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    });
}

async function toggleAmbient() {
    if (state.audio.active) {
        stopAmbient();
        els.ambientToggle.textContent = 'Ambient';
        return;
    }

    const started = await startAmbient(state.currentDream?.dominant_mood || 'mysterious');
    els.ambientToggle.textContent = started ? 'Mute' : 'Ambient';
}

async function startAmbient(mood) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
        toast('Ambient audio is not supported in this browser.');
        return false;
    }

    try {
        stopAmbient();
        const context = new AudioContext();
        if (context.state === 'suspended') {
            await context.resume();
        }
        const gain = context.createGain();
        gain.gain.value = 0.045;
        gain.connect(context.destination);

        const base = moodFrequency(normalizeMood(mood));
        const oscillators = [base, base * 1.5, base * 2.01].map((frequency, index) => {
            const oscillator = context.createOscillator();
            oscillator.type = index === 0 ? 'sine' : 'triangle';
            oscillator.frequency.value = frequency;
            const filter = context.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 420 + index * 120;
            oscillator.connect(filter);
            filter.connect(gain);
            oscillator.start();
            return oscillator;
        });

        state.audio = { context, gain, oscillators, active: true };
        return true;
    } catch {
        toast('Ambient audio was blocked, but the scene will still replay.');
        return false;
    }
}

function stopAmbient() {
    if (!state.audio.active) return;
    state.audio.oscillators.forEach((oscillator) => {
        try {
            oscillator.stop();
        } catch {}
    });
    state.audio.context?.close?.();
    state.audio = { context: null, gain: null, oscillators: [], active: false };
}

function moodFrequency(mood) {
    return {
        unease: 82,
        nightmare: 73,
        serene: 146,
        peaceful: 164,
        wonder: 196,
        cosmic: 220,
        electric: 110,
    }[mood] || 130;
}

async function nightReplay() {
    let dream = state.currentDream || state.dreams[0] || null;
    if (!dream) {
        dream = renderRandomVisualState();
        toast('No saved dreams yet, so Night Replay invented a tasteful fog situation.');
    }

    state.currentDream = dream;
    renderVisualization(dream);
    if (state.route !== 'visualization') {
        routeTo('visualization');
    }

    const audioStarted = await startAmbient(dream.dominant_mood || 'mysterious');
    els.ambientToggle.textContent = audioStarted ? 'Mute' : 'Ambient';
    els.replayButton.disabled = true;
    els.replayButton.textContent = 'Replaying...';
    els.sceneFrame.classList.add('replaying');
    toast(audioStarted ? 'Night Replay started.' : 'Night Replay started in silent cinema mode.');
    window.setTimeout(() => {
        els.sceneFrame.classList.remove('replaying');
        els.replayButton.disabled = false;
        els.replayButton.textContent = 'Night Replay';
    }, 12000);

    const text = [
        dream.title,
        dream.analysis?.interpretation,
        dream.content,
    ].filter(Boolean).join('. ');

    if ('speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(excerpt(text, 720));
            utterance.rate = 0.82;
            utterance.pitch = 0.74;
            utterance.volume = 0.86;
            window.speechSynthesis.speak(utterance);
            window.speechSynthesis.resume();
        } catch {
            toast('Voice replay was blocked, but the visual replay is running.');
        }
    } else {
        toast('Voice replay is not supported here, so enjoy the dramatic silent version.');
    }
}

function drawScene(palette, mood) {
    const canvas = els.sceneCanvas;
    const frame = els.sceneFrame.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(600, Math.floor(frame.width || 900));
    const height = Math.max(420, Math.floor(frame.height || 620));
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, palette[0] || '#070713');
    sky.addColorStop(0.48, palette[1] || '#7c3aed');
    sky.addColorStop(1, '#050511');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width * 0.55, height * 0.32, 10, width * 0.55, height * 0.32, width * 0.42);
    glow.addColorStop(0, withAlpha(palette[4] || '#ffffff', 0.9));
    glow.addColorStop(0.22, withAlpha(palette[2] || '#22d3ee', 0.32));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.rotate(-0.08);
    for (let i = 0; i < 7; i += 1) {
        ctx.strokeStyle = withAlpha(palette[i % palette.length] || '#22d3ee', 0.2);
        ctx.lineWidth = 1 + i;
        ctx.beginPath();
        ctx.ellipse(0, 0, width * (0.18 + i * 0.05), height * (0.05 + i * 0.026), 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();

    const horizon = height * 0.62;
    drawMountains(ctx, width, height, horizon, palette);
    drawReflectiveGrid(ctx, width, height, horizon, palette);
    drawParticles(ctx, width, height, palette, mood);
}

function drawMountains(ctx, width, height, horizon, palette) {
    ctx.fillStyle = withAlpha('#02030c', 0.74);
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= width; x += width / 8) {
        const y = horizon - 70 - Math.sin(x * 0.018) * 45 - (x % 3) * 11;
        ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = withAlpha(palette[2] || '#22d3ee', 0.46);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= width; x += width / 8) {
        const y = horizon - 70 - Math.sin(x * 0.018) * 45 - (x % 3) * 11;
        ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function drawReflectiveGrid(ctx, width, height, horizon, palette) {
    const ground = ctx.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, withAlpha(palette[3] || '#ff4fd8', 0.14));
    ground.addColorStop(1, withAlpha('#02030c', 0.94));
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);

    ctx.strokeStyle = withAlpha(palette[2] || '#22d3ee', 0.24);
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i += 1) {
        const y = horizon + (height - horizon) * Math.pow(i / 17, 1.8);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
    for (let i = -8; i <= 8; i += 1) {
        ctx.beginPath();
        ctx.moveTo(width * 0.5, horizon);
        ctx.lineTo(width * 0.5 + i * width * 0.1, height);
        ctx.stroke();
    }
}

function drawParticles(ctx, width, height, palette, mood) {
    const seed = mood.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    for (let i = 0; i < 130; i += 1) {
        const x = pseudo(seed + i * 17) * width;
        const y = pseudo(seed + i * 31) * height * 0.62;
        const radius = 0.8 + pseudo(seed + i * 43) * 2.2;
        ctx.fillStyle = withAlpha(palette[i % palette.length] || '#ffffff', 0.42 + pseudo(seed + i) * 0.48);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function renderDreamMap() {
    const canvas = els.dreamMapCanvas;
    if (!canvas) return;
    const frame = canvas.parentElement.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(620, Math.floor(frame.width || 1100));
    const height = Math.max(420, Math.floor(frame.height || 720));
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const space = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.45, width * 0.8);
    space.addColorStop(0, 'rgba(34,211,238,0.13)');
    space.addColorStop(0.42, 'rgba(124,58,237,0.12)');
    space.addColorStop(1, 'rgba(2,3,12,0.96)');
    ctx.fillStyle = space;
    ctx.fillRect(0, 0, width, height);

    drawMapStars(ctx, width, height);

    const dreams = state.dreams;
    if (!dreams.length) {
        ctx.fillStyle = '#aeb3d8';
        ctx.font = '800 18px Inter, system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('No dream planets yet', width / 2, height / 2);
        state.mapNodes = [];
        renderMapDetails(null);
        return;
    }

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.34;
    state.mapNodes = dreams.map((dream, index) => {
        const angle = (index / dreams.length) * Math.PI * 2 - Math.PI / 2;
        const wobble = (pseudo(dream.id * 23) - 0.5) * radius * 0.42;
        const orbit = radius + wobble;
        return {
            dream,
            x: centerX + Math.cos(angle) * orbit,
            y: centerY + Math.sin(angle) * orbit * 0.72,
            r: 18 + Math.min(22, dream.content.length / 80),
            signals: dreamSignals(dream),
        };
    });

    drawMapConnections(ctx, state.mapNodes);
    state.mapNodes.forEach((node, index) => drawPlanet(ctx, node, index));
    renderMapDetails(state.currentDream || dreams[0]);
}

function drawMapStars(ctx, width, height) {
    for (let i = 0; i < 180; i += 1) {
        const x = pseudo(i * 19) * width;
        const y = pseudo(i * 41) * height;
        const r = 0.4 + pseudo(i * 67) * 1.4;
        ctx.fillStyle = `rgba(255,255,255,${0.18 + pseudo(i * 89) * 0.42})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawMapConnections(ctx, nodes) {
    for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
            const shared = nodes[i].signals.filter((signal) => nodes[j].signals.includes(signal));
            if (!shared.length) continue;
            const strength = Math.min(shared.length, 4) / 4;
            ctx.strokeStyle = `rgba(34,211,238,${0.12 + strength * 0.28})`;
            ctx.lineWidth = 1 + strength * 2;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            const cx = (nodes[i].x + nodes[j].x) / 2;
            const cy = (nodes[i].y + nodes[j].y) / 2 - 40 * strength;
            ctx.quadraticCurveTo(cx, cy, nodes[j].x, nodes[j].y);
            ctx.stroke();
        }
    }
}

function drawPlanet(ctx, node, index) {
    const palette = node.dream.palette?.length ? node.dream.palette : ['#7c3aed', '#22d3ee', '#ff4fd8'];
    const gradient = ctx.createRadialGradient(node.x - node.r * 0.35, node.y - node.r * 0.35, 2, node.x, node.y, node.r * 1.4);
    gradient.addColorStop(0, palette[4] || '#ffffff');
    gradient.addColorStop(0.34, palette[2] || '#22d3ee');
    gradient.addColorStop(1, palette[1] || '#7c3aed');
    ctx.fillStyle = gradient;
    ctx.shadowColor = palette[2] || '#22d3ee';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = withAlpha(palette[3] || '#ff4fd8', 0.42);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(node.x, node.y, node.r * 1.7, node.r * 0.52, -0.35 + index * 0.08, 0, Math.PI * 2);
    ctx.stroke();
}

function dreamSignals(dream) {
    const symbols = (dream.analysis?.symbols || []).map((symbol) => symbol.name || symbol);
    const themes = dream.analysis?.themes || [];
    return [...symbols, ...themes, dream.dominant_mood]
        .map((signal) => String(signal || '').toLowerCase().trim())
        .filter(Boolean);
}

function handleMapPointer(event) {
    const node = mapHit(event);
    if (!node) {
        els.mapTooltip.classList.remove('show');
        return;
    }
    const rect = els.dreamMapCanvas.getBoundingClientRect();
    els.mapTooltip.style.left = `${event.clientX - rect.left}px`;
    els.mapTooltip.style.top = `${event.clientY - rect.top}px`;
    els.mapTooltip.textContent = `${node.dream.title} - ${node.dream.dominant_mood}`;
    els.mapTooltip.classList.add('show');
}

function handleMapClick(event) {
    const node = mapHit(event);
    if (!node) return;
    state.currentDream = node.dream;
    renderMapDetails(node.dream);
    renderVisualization(node.dream);
}

function mapHit(event) {
    const rect = els.dreamMapCanvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    return state.mapNodes.find((node) => Math.hypot(node.x - x, node.y - y) <= node.r + 10);
}

function renderMapDetails(dream) {
    if (!dream) {
        els.mapMood.textContent = 'waiting';
        els.mapTitle.textContent = 'No dream selected';
        els.mapCopy.textContent = 'Recurring symbols and themes become routes through your archive.';
        renderTags(els.mapSignals, []);
        return;
    }

    els.mapMood.textContent = dream.dominant_mood || 'mysterious';
    els.mapTitle.textContent = dream.title;
    els.mapCopy.textContent = dream.analysis?.interpretation || excerpt(dream.content, 220);
    renderTags(els.mapSignals, dreamSignals(dream).slice(0, 10));
}

function pseudo(value) {
    const x = Math.sin(value * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

function withAlpha(hex, alpha) {
    const color = hex.replace('#', '');
    if (color.length !== 6) return `rgba(255,255,255,${alpha})`;
    const r = parseInt(color.slice(0, 2), 16);
    const g = parseInt(color.slice(2, 4), 16);
    const b = parseInt(color.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

function renderStats() {
    els.dreamCount.textContent = `${state.dreams.length} ${state.dreams.length === 1 ? 'dream' : 'dreams'}`;
    const counts = {};
    state.dreams.forEach((dream) => {
        const mood = normalizeMood(dream.dominant_mood || 'mysterious');
        counts[mood] = (counts[mood] || 0) + 1;
    });
    drawMoodChart(counts);
    els.statChips.replaceChildren();
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (!entries.length) {
        const chip = document.createElement('span');
        chip.className = 'stat-chip';
        chip.textContent = 'no mood data yet';
        els.statChips.append(chip);
        return;
    }
    entries.forEach(([mood, count]) => {
        const chip = document.createElement('span');
        chip.className = 'stat-chip';
        chip.textContent = `${mood} ${count}`;
        els.statChips.append(chip);
    });
}

function renderPatterns() {
    const patterns = getRecurringPatterns(state.dreams);
    const topItems = [
        ...patterns.symbols.slice(0, 2).map(([name]) => name),
        ...patterns.themes.slice(0, 2).map(([name]) => name),
        ...patterns.moods.slice(0, 1).map(([name]) => name),
    ];

    els.patternSignal.textContent = topItems.length ? `${topItems.length} signals` : 'no signal';
    els.patternSummary.textContent = topItems.length
        ? `You often see ${humanList(topItems)}. These patterns may be your dream archive building a shared language.`
        : 'Write a few dreams and DreamScape will find the images, themes, and moods that keep returning.';

    renderCountTags(els.patternSymbols, patterns.symbols, 'No repeated symbols yet');
    renderCountTags(els.patternThemes, patterns.themes, 'No repeated themes yet');
    renderCountTags(els.patternMoods, patterns.moods, 'No mood pattern yet');
}

function getRecurringPatterns(dreams) {
    const symbols = {};
    const themes = {};
    const moods = {};

    dreams.forEach((dream) => {
        const dreamSymbols = new Set((dream.analysis?.symbols || [])
            .map((symbol) => normalizePatternName(symbol.name || symbol))
            .filter(Boolean));
        const dreamThemes = new Set((dream.analysis?.themes || [])
            .map(normalizePatternName)
            .filter(Boolean));
        const mood = normalizePatternName(normalizeMood(dream.dominant_mood || 'mysterious'));

        dreamSymbols.forEach((symbol) => symbols[symbol] = (symbols[symbol] || 0) + 1);
        dreamThemes.forEach((theme) => themes[theme] = (themes[theme] || 0) + 1);
        if (mood) moods[mood] = (moods[mood] || 0) + 1;
    });

    return {
        symbols: sortedPatternEntries(symbols),
        themes: sortedPatternEntries(themes),
        moods: sortedPatternEntries(moods),
    };
}

function sortedPatternEntries(counts) {
    return Object.entries(counts)
        .filter(([, count]) => count > 1)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 6);
}

function renderCountTags(container, entries, emptyText) {
    container.replaceChildren();
    if (!entries.length) {
        const tag = document.createElement('span');
        tag.className = 'tag muted-tag';
        tag.textContent = emptyText;
        container.append(tag);
        return;
    }

    entries.forEach(([name, count]) => {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = `${titleCase(name)} x${count}`;
        container.append(tag);
    });
}

function renderMoodTimeline() {
    const canvas = els.moodTimeline;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const dreams = [...state.dreams].sort((a, b) => dateValue(a.created_at) - dateValue(b.created_at));
    ctx.clearRect(0, 0, width, height);

    if (!dreams.length) {
        els.timelineRange.textContent = 'waiting';
        drawEmptyTimeline(ctx, width, height);
        return;
    }

    els.timelineRange.textContent = dreams.length === 1
        ? '1 entry'
        : `${formatDate(dreams[0].created_at)} - ${formatDate(dreams[dreams.length - 1].created_at)}`;

    const moods = ['unease', 'mysterious', 'serene', 'electric', 'cosmic'];
    const moodScore = (mood) => {
        const normalized = normalizeMood(mood);
        const index = moods.indexOf(normalized);
        return index >= 0 ? index : 1;
    };
    const padding = 34;
    const usableWidth = width - padding * 2;
    const usableHeight = height - padding * 2;
    const points = dreams.map((dream, index) => {
        const x = dreams.length === 1 ? width / 2 : padding + (index / (dreams.length - 1)) * usableWidth;
        const y = padding + usableHeight - (moodScore(dream.dominant_mood) / (moods.length - 1)) * usableHeight;
        return { x, y, dream, color: moodColor(dream.dominant_mood) };
    });

    drawTimelineGrid(ctx, width, height, padding, moods);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.62)';
    ctx.beginPath();
    points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    points.forEach((point) => {
        ctx.fillStyle = point.color;
        ctx.shadowColor = point.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

function drawEmptyTimeline(ctx, width, height) {
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(36, height * 0.58);
    ctx.lineTo(width - 36, height * 0.58);
    ctx.stroke();
    ctx.fillStyle = '#aeb3d8';
    ctx.font = '800 15px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Mood timeline appears after your first saved dream', width / 2, height / 2);
}

function drawTimelineGrid(ctx, width, height, padding, moods) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.fillStyle = '#aeb3d8';
    ctx.font = '700 11px Inter, system-ui';
    ctx.textAlign = 'left';
    moods.forEach((mood, index) => {
        const y = padding + (height - padding * 2) - (index / (moods.length - 1)) * (height - padding * 2);
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
        ctx.fillText(mood, 8, y + 4);
    });
}

function renderIdentity() {
    const dreams = state.dreams;
    const palette = dreams[0]?.palette?.length ? dreams[0].palette : ['#7c3aed', '#22d3ee', '#ff4fd8'];
    const counts = {};
    dreams.forEach((dream) => {
        const mood = normalizeMood(dream.dominant_mood || 'mysterious');
        counts[mood] = (counts[mood] || 0) + 1;
    });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'mysterious';
    const archetypes = {
        unease: ['Shadow Cartographer', 'You map tension into symbols and keep finding exits in impossible rooms.'],
        nightmare: ['Shadow Cartographer', 'You map tension into symbols and keep finding exits in impossible rooms.'],
        serene: ['Blue Spirit', 'Your archive moves like quiet water: reflective, patient, and luminous.'],
        peaceful: ['Blue Spirit', 'Your archive moves like quiet water: reflective, patient, and luminous.'],
        wonder: ['Cosmic Wanderer', 'Your dreams lean toward scale, awe, and horizons that keep unfolding.'],
        cosmic: ['Cosmic Wanderer', 'Your dreams lean toward scale, awe, and horizons that keep unfolding.'],
        electric: ['Neon Oracle', 'Your subconscious speaks in motion, rhythm, cities, and bright voltage.'],
        mysterious: ['Subconscious Wanderer', 'Your avatar evolves as your dream archive grows.'],
    };
    const [name, copy] = archetypes[dominant] || archetypes.mysterious;
    const weirdAverage = dreams.length
        ? Math.round(dreams.reduce((sum, dream) => sum + dreamWeirdness(dream).score, 0) / dreams.length)
        : 0;
    const personality = dreamPersonality(dominant, weirdAverage, dreams.length);
    els.avatarName.textContent = name;
    els.avatarCopy.textContent = copy;
    els.personalityPill.textContent = `Dream personality: ${personality}`;
    els.avatarCore.style.setProperty('--avatar-a', palette[1] || '#7c3aed');
    els.avatarCore.style.setProperty('--avatar-b', palette[2] || '#22d3ee');
    els.avatarCore.style.setProperty('--avatar-c', palette[3] || '#ff4fd8');

    const streak = calculateStreak(dreams);
    const streakLabel = `${streak} day streak`;
    els.streakCount.textContent = streakLabel;
    els.sidebarStreak.textContent = streakLabel;
    const badges = [
        ['First Dream', dreams.length >= 1],
        ['3 Days', streak >= 3],
        ['7 Days Logged', streak >= 7],
        ['14 Day Orbit', streak >= 14],
        ['30 Day Lucid', streak >= 30],
        ['First Nightmare', dreams.some((dream) => ['unease', 'nightmare'].includes(normalizeMood(dream.dominant_mood)))],
        ['Cosmic Dreamer', dreams.some((dream) => ['wonder', 'cosmic'].includes(normalizeMood(dream.dominant_mood)))],
        ['Shared Signal', dreams.some((dream) => dream.is_public)],
    ];
    els.badgeRow.replaceChildren();
    badges.forEach(([label, unlocked]) => {
        const badge = document.createElement('span');
        badge.className = `badge ${unlocked ? 'unlocked' : ''}`;
        badge.textContent = label;
        els.badgeRow.append(badge);
    });
}

function calculateStreak(dreams) {
    const days = new Set(dreams.map((dream) => String(dream.created_at || '').slice(0, 10)).filter(Boolean));
    if (!days.size) return 0;
    let streak = 0;
    const date = new Date();
    for (;;) {
        const key = date.toISOString().slice(0, 10);
        if (!days.has(key)) break;
        streak += 1;
        date.setDate(date.getDate() - 1);
    }
    return streak;
}

function renderOnboarding() {
    if (!els.onboardingCard) return;
    els.onboardingCard.hidden = Boolean(state.dreams.length);
}

function dreamWeirdness(dream) {
    if (!dream) {
        return { score: 0, label: 'calibrating', note: 'The dream blender is currently unplugged.' };
    }

    const content = String(dream.content || '');
    const analysis = dream.analysis || {};
    const symbolCount = (analysis.symbols || []).length;
    const themeCount = (analysis.themes || []).length;
    const surrealWords = ['door', 'moon', 'mirror', 'floating', 'shadow', 'neon', 'impossible', 'cosmic', 'falling', 'flying', 'maze', 'ocean', 'voice'];
    const lower = content.toLowerCase();
    const surrealScore = surrealWords.reduce((score, word) => score + (lower.includes(word) ? 5 : 0), 0);
    const moodBonus = ['unease', 'cosmic', 'electric', 'mysterious'].includes(normalizeMood(dream.dominant_mood)) ? 12 : 4;
    const score = Math.max(7, Math.min(99, 18 + symbolCount * 9 + themeCount * 4 + surrealScore + moodBonus + Math.min(16, content.length / 120)));
    const rounded = Math.round(score);
    const label = rounded > 82 ? 'magnificent nonsense'
        : rounded > 62 ? 'delightfully strange'
        : rounded > 38 ? 'dreamy odd'
        : 'mostly earth-compliant';
    const note = rounded > 82 ? 'This one brought its own fog machine.'
        : rounded > 62 ? 'The subconscious was doing jazz hands, tastefully.'
        : rounded > 38 ? 'A respectable amount of dream logic. The walls seem trustworthy-ish.'
        : 'Pretty grounded, for something produced by a sleeping brain.';

    return { score: rounded, label, note };
}

function dreamPersonality(mood, weirdAverage, dreamCount) {
    if (!dreamCount) return 'freshly initialized night scholar';
    if (weirdAverage > 78) return 'chaotic dreamer with premium fog';
    if (['cosmic', 'wonder'].includes(mood)) return 'cosmic explorer';
    if (['serene', 'peaceful'].includes(mood)) return 'soft-focus mystic';
    if (['unease', 'nightmare'].includes(mood)) return 'shadow navigator';
    if (mood === 'electric') return 'neon sleep technician';
    return 'subconscious cartographer';
}

function drawMoodChart(counts) {
    const canvas = els.moodChart;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    const textColor = chartTextColor();

    if (!total) {
        drawConstellationBackdrop(ctx, width, height);
        ctx.fillStyle = textColor.muted;
        ctx.font = '700 16px Inter, system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('No dream moods yet', width / 2, height / 2);
        return;
    }

    drawConstellationBackdrop(ctx, width, height);
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const center = { x: width / 2, y: height / 2 };
    const maxCount = Math.max(...entries.map(([, count]) => count));
    const nodes = entries.map(([mood, count], index) => {
        const angle = -Math.PI / 2 + (index / entries.length) * Math.PI * 2;
        const orbit = 62 + (index % 2) * 28 + Math.min(20, count * 4);
        return {
            mood,
            count,
            color: moodColor(mood),
            x: center.x + Math.cos(angle) * orbit,
            y: center.y + Math.sin(angle) * orbit * 0.72,
            r: 13 + (count / maxCount) * 18,
        };
    });

    nodes.forEach((node, index) => {
        const next = nodes[(index + 1) % nodes.length];
        ctx.strokeStyle = withAlpha(node.color, 0.22);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
    });

    ctx.fillStyle = withAlpha(moodColor(nodes[0]?.mood || 'mysterious'), 0.12);
    ctx.beginPath();
    ctx.arc(center.x, center.y, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = textColor.main;
    ctx.font = '900 34px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(total, center.x, center.y - 3);
    ctx.fillStyle = textColor.muted;
    ctx.font = '700 13px Inter, system-ui';
    ctx.fillText('dreams', center.x, center.y + 23);

    nodes.forEach((node) => {
        const gradient = ctx.createRadialGradient(node.x - node.r * 0.3, node.y - node.r * 0.3, 2, node.x, node.y, node.r * 1.4);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.28, node.color);
        gradient.addColorStop(1, withAlpha(node.color, 0.18));
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 18;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = textColor.main;
        ctx.font = '800 12px Inter, system-ui';
        ctx.fillText(titleCase(node.mood), node.x, node.y + node.r + 16);
        ctx.fillStyle = textColor.muted;
        ctx.font = '800 11px Inter, system-ui';
        ctx.fillText(String(node.count), node.x, node.y + 4);
    });
}

function drawConstellationBackdrop(ctx, width, height) {
    const textColor = chartTextColor();
    ctx.strokeStyle = textColor.grid;
    ctx.lineWidth = 1;
    [42, 78, 114].forEach((radius) => {
        ctx.beginPath();
        ctx.ellipse(width / 2, height / 2, radius, radius * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
    });
    for (let i = 0; i < 38; i += 1) {
        const x = pseudo(i * 41) * width;
        const y = pseudo(i * 73) * height;
        ctx.fillStyle = textColor.star;
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + pseudo(i * 13) * 1.4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function chartTextColor() {
    return state.theme === 'light'
        ? { main: '#1f1646', muted: '#6b5f92', grid: 'rgba(31, 22, 70, 0.13)', star: 'rgba(124, 58, 237, 0.28)' }
        : { main: '#f7f4ff', muted: '#aeb3d8', grid: 'rgba(255, 255, 255, 0.12)', star: 'rgba(255,255,255,0.46)' };
}

async function loadGallery(reset = false) {
    if (reset) {
        state.galleryPage = 1;
        state.galleryHasMore = true;
        els.galleryGrid.replaceChildren();
    }
    if (!state.galleryHasMore) return;

    const response = await fetch(`api.php?action=gallery&page=${state.galleryPage}&limit=9`, { credentials: 'same-origin' })
        .then((res) => res.json())
        .catch(() => ({ ok: false }));
    if (!response.ok) {
        if (reset) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.textContent = 'Gallery is unavailable offline.';
            els.galleryGrid.append(empty);
        }
        return;
    }

    if (reset && !response.dreams.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Shared dreams will appear here.';
        els.galleryGrid.append(empty);
    }

    response.dreams.forEach((dream) => els.galleryGrid.append(createGalleryCard(dream)));
    state.galleryHasMore = Boolean(response.has_more);
    state.galleryPage += 1;
    els.loadMoreGallery.style.display = state.galleryHasMore ? 'flex' : 'none';
}

function createGalleryCard(dream) {
    const card = document.createElement('article');
    card.className = 'gallery-card';
    const palette = dream.palette || [];
    card.style.background = `linear-gradient(145deg, ${withAlpha(palette[1] || '#7c3aed', 0.2)}, rgba(255,255,255,0.055))`;
    card.innerHTML = `
        <span class="tag">${escapeHtml(dream.dominant_mood || 'mysterious')}</span>
        <h3>${escapeHtml(dream.title)}</h3>
        <p>${escapeHtml(excerpt(dream.content, 210))}</p>
        <div class="gallery-actions">
            <span>${escapeHtml(dream.author || 'Anonymous dreamer')}</span>
            <button class="reaction-button ${dream.liked ? 'active' : ''}" type="button">Like ${Number(dream.likes_count) || 0}</button>
        </div>
    `;
    const button = card.querySelector('.reaction-button');
    button.addEventListener('click', async () => {
        if (!state.user) {
            toast('Sign in to react to public dreams.');
            routeTo('auth');
            return;
        }
        const response = await api('react', { id: dream.id });
        if (!response.ok) return;
        button.classList.toggle('active', response.liked);
        button.textContent = `Like ${response.likes_count}`;
    });
    return card;
}

function initStarfield() {
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');
    const stars = Array.from({ length: 130 }, (_, index) => ({
        x: pseudo(index + 1),
        y: pseudo(index + 99),
        r: 0.5 + pseudo(index + 300) * 1.8,
        s: 0.15 + pseudo(index + 800) * 0.45,
    }));

    function resize() {
        const ratio = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * ratio;
        canvas.height = window.innerHeight * ratio;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw(time) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        stars.forEach((star, index) => {
            const pulse = 0.5 + Math.sin(time * 0.001 * star.s + index) * 0.5;
            ctx.fillStyle = `rgba(255,255,255,${0.18 + pulse * 0.64})`;
            ctx.beginPath();
            ctx.arc(star.x * window.innerWidth, star.y * window.innerHeight, star.r, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
}

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js').catch(() => {});
    }
}

function loading(active) {
    if (active) {
        state.loadingMessageIndex = (state.loadingMessageIndex + 1) % loadingMessages.length;
        els.loadingText.textContent = loadingMessages[state.loadingMessageIndex];
    }
    els.loadingVeil.classList.toggle('active', active);
    els.loadingVeil.setAttribute('aria-hidden', active ? 'false' : 'true');
}

function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => els.toast.classList.remove('show'), 3200);
}

function createCursorSpark(event) {
    if (event.pointerType === 'touch') return;
    if (createCursorSpark.last && performance.now() - createCursorSpark.last < 42) return;
    createCursorSpark.last = performance.now();
    const spark = document.createElement('span');
    spark.className = 'cursor-spark';
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    document.body.append(spark);
    window.setTimeout(() => spark.remove(), 700);
}

function rippleButton(event) {
    const button = event.target.closest('button');
    if (!button) return;
    button.classList.remove('button-pop');
    void button.offsetWidth;
    button.classList.add('button-pop');
}

function normalizeMood(value) {
    const mood = String(value || 'mysterious').toLowerCase();
    if (mood.includes('nightmare') || mood.includes('fear') || mood.includes('unease') || mood.includes('anx')) return 'unease';
    if (mood.includes('peace') || mood.includes('calm') || mood.includes('serene')) return 'serene';
    if (mood.includes('cosmic') || mood.includes('awe') || mood.includes('wonder')) return 'cosmic';
    if (mood.includes('electric') || mood.includes('neon') || mood.includes('energy')) return 'electric';
    return mood || 'mysterious';
}

function normalizePatternName(value) {
    return String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function titleCase(value) {
    return String(value || '').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function humanList(items) {
    const clean = items.map(titleCase).filter(Boolean);
    if (clean.length <= 1) return clean[0] || 'recurring signals';
    if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
    return `${clean.slice(0, -1).join(', ')}, and ${clean[clean.length - 1]}`;
}

function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function moodColor(mood) {
    return {
        unease: '#fb7185',
        nightmare: '#fb7185',
        mysterious: '#7c3aed',
        serene: '#22d3ee',
        peaceful: '#22d3ee',
        electric: '#fbbf24',
        cosmic: '#ff4fd8',
        wonder: '#ff4fd8',
    }[normalizeMood(mood)] || '#a78bfa';
}

function dateValue(value) {
    const date = new Date(String(value || '').replace(' ', 'T') + 'Z');
    return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function escapeAttribute(value) {
    return String(value ?? '').replaceAll("'", '%27').replaceAll('"', '%22');
}

function excerpt(value, length) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    return text.length > length ? `${text.slice(0, length - 1)}...` : text;
}

function formatDate(value) {
    if (!value) return '';
    const normalized = String(value).replace(' ', 'T') + 'Z';
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}
