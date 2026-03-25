const STORAGE_KEY = 'google_ai_remover_enabled';
const STORAGE_KEY_TOOLTIP = 'google_ai_remover_seen_tooltip';
let tag = null;

async function isFilterEnabled() {
    const result = await browser.storage.local.get(STORAGE_KEY);
    const enabled = result[STORAGE_KEY] ?? false;
    return enabled;
}

async function setFilterEnabled(enabled) {
    await browser.storage.local.set({ [STORAGE_KEY]: enabled });
}

async function toggleFilter() {
    const v = await isFilterEnabled();
    await setFilterEnabled(!v);
    window.location.reload();
}

function getSearchBar() {
    return document.querySelector('textarea[name="q"], input[name="q"]');
}

async function cleanText(text) {
    const enabled = await isFilterEnabled();
    if (!enabled) return text;
    return text.replace('-ai', '').trim();
}

async function cleanTitle() {
    document.title = await cleanText(document.title);
}

async function createTag(searchBar) {
    if (tag) return;

    const el = document.createElement('span');
    el.textContent = '-ai';

    const enabled = await isFilterEnabled();

    if (enabled) {
        el.style.background = '#4CAF50';
        el.style.borderColor = '#388E3C';
        el.title = 'AI-related results are being filtered out';
    } else {
        el.style.background = '#f44336';
        el.style.borderColor = '#d32f2f';
        el.title = 'AI-related results are not being filtered out';
    }

    Object.assign(el.style, {
        position: 'absolute',
        right: '30px',
        top: '50%',
        transform: 'translateY(-50%)',
        borderRadius: '6px',
        padding: '2px 6px',
        fontWeight: 'bold',
        cursor: 'pointer'
    });

    const parent = searchBar.parentNode;
    parent.style.position = 'relative';
    parent.appendChild(el);

    tag = el;

    el.onclick = toggleFilter;
}

async function initWhenReady() {
    const searchBar = getSearchBar();

    if (searchBar) {
        searchBar.value = await cleanText(searchBar.value);
        await createTag(searchBar);

        searchBar.addEventListener('focus', async () => {
            searchBar.value = await cleanText(searchBar.value);
        });

        await cleanTitle();

        return;
    }

    requestAnimationFrame(initWhenReady);
}

if (!localStorage.getItem(STORAGE_KEY_TOOLTIP)) {
    alert('Click the -AI label to activate the AI filter.');
    localStorage.setItem(STORAGE_KEY_TOOLTIP, 'true');
}

initWhenReady();