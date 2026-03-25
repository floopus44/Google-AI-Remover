const STORAGE_KEY = 'google_ai_remover_enabled';

let enabled = false;

async function loadState() {
    const { [STORAGE_KEY]: value = false } =
        await browser.storage.local.get(STORAGE_KEY);

    enabled = value;
}

browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
        enabled = changes[STORAGE_KEY].newValue;
    }
});

function modifySearchQuery(urlString) {
    if (!enabled) return null;

    const url = new URL(urlString);
    const query = url.searchParams.get('q');

    if (!query) return null;
    if (query.includes('-ai')) return null;

    url.searchParams.set('q', `${query} -ai`);

    return url.toString();
}

async function init() {
    await loadState();

    browser.webRequest.onBeforeRequest.addListener(
        (details) => {
            const modifiedUrl = modifySearchQuery(details.url);

            if (modifiedUrl) {
                return { redirectUrl: modifiedUrl };
            }

            return {};
        },
        { urls: ["*://*.google.com/search*"], types: ["main_frame"] },
        ["blocking"]
    );
}

init();