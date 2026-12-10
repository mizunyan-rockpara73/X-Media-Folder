const DEFAULT_SETTINGS = {
  enableFolding: true,
  minMediaCount: 1,
  includeVideos: true,
  foldLinkCards: true,
  foldQuotes: true
};

const els = {
  enableFolding: document.getElementById('enableFolding'),
  minMediaCount: document.getElementById('minMediaCount'),
  includeVideos: document.getElementById('includeVideos'),
  foldLinkCards: document.getElementById('foldLinkCards'),
  foldQuotes: document.getElementById('foldQuotes'),
  statusMsg: document.getElementById('statusMsg')
};

chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
  els.enableFolding.checked = items.enableFolding;
  els.minMediaCount.value = items.minMediaCount;
  els.includeVideos.checked = items.includeVideos;
  els.foldLinkCards.checked = items.foldLinkCards;
  els.foldQuotes.checked = items.foldQuotes;
});

let statusTimer = null;
function saveSettings() {
  const minCount = Math.max(1, Math.min(50, parseInt(els.minMediaCount.value, 10) || 1));
  els.minMediaCount.value = minCount;

  const newSettings = {
    enableFolding: els.enableFolding.checked,
    minMediaCount: minCount,
    includeVideos: els.includeVideos.checked,
    foldLinkCards: els.foldLinkCards.checked,
    foldQuotes: els.foldQuotes.checked
  };

  chrome.storage.sync.set(newSettings, () => {
    els.statusMsg.textContent = '✓ 保存しました';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.statusMsg.textContent = '';
    }, 1500);
  });
}

els.enableFolding.addEventListener('change', saveSettings);
els.minMediaCount.addEventListener('change', saveSettings);
els.includeVideos.addEventListener('change', saveSettings);
els.foldLinkCards.addEventListener('change', saveSettings);
els.foldQuotes.addEventListener('change', saveSettings);