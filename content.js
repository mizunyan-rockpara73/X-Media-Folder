(() => {
  let settings = {
    enableFolding: true,
    minMediaCount: 1,
    includeVideos: true,
    foldLinkCards: true,
    foldQuotes: true
  };

  function getMediaSelector() {
    return settings.includeVideos
      ? '[data-testid="tweetPhoto"], [data-testid="videoPlayer"]'
      : '[data-testid="tweetPhoto"]';
  }

  // 対象要素群を包む「一番外側のメディア／カード枠」まで遡って取得
  function getOutermostContainer(elements, article) {
    let base = null;

    if (elements.length === 1) {
      const el = elements[0];
      if (el.getAttribute('data-testid') === 'card.wrapper') {
        base = el;
      } else {
        base =
          el.closest('a[href*="/photo/"]') ||
          el.closest('[data-testid="videoComponent"]') ||
          el.parentElement;
      }
    } else {
      const firstAncestors = [];
      let current = elements[0].parentElement;
      while (current) {
        firstAncestors.push(current);
        current = current.parentElement;
      }

      for (const ancestor of firstAncestors) {
        if (elements.every((el) => ancestor.contains(el))) {
          base = ancestor;
          break;
        }
      }
    }

    if (!base) return null;

    // ツイート本文・投稿者名・アクションバー・引用枠にぶつかる直前まで親へ登る
    let current = base;
    while (current.parentElement && current.parentElement !== article) {
      const parent = current.parentElement;

      if (
        parent.getAttribute('role') === 'link' ||
        parent.querySelector('[data-testid="tweetText"]') ||
        parent.querySelector('[data-testid="User-Name"]') ||
        parent.querySelector('[role="group"]')
      ) {
        break;
      }

      current = parent;
    }

    return current;
  }

  function isInsideQuoteTweet(el, article) {
    let current = el.parentElement;
    while (current && current !== article) {
      if (
        current.getAttribute('role') === 'link' &&
        (current.querySelector('[data-testid="User-Name"]') || current.querySelector('time'))
      ) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  function buildMediaLabelText(mediaList, isHidden) {
    let photoCount = 0;
    let videoCount = 0;

    mediaList.forEach((el) => {
      if (el.getAttribute('data-testid') === 'tweetPhoto') {
        photoCount++;
      } else {
        videoCount++;
      }
    });

    const parts = [];
    if (photoCount > 0) parts.push(`画像${photoCount}枚`);
    if (videoCount > 0) parts.push(`動画${videoCount}件`);
    const summary = parts.join('・');

    return isHidden ? `▶ ${summary}を表示` : `▼ ${summary}を折り畳む`;
  }

  function applyFoldUI(article, elements, flagAttr, getLabelFn) {
    if (elements.length === 0 || article.hasAttribute(flagAttr)) {
      return;
    }

    const targetContainer = getOutermostContainer(elements, article);
    if (!targetContainer || !targetContainer.parentElement) return;

    if (
      targetContainer.querySelector('[role="group"]') ||
      targetContainer.querySelector('[data-testid="tweetText"]')
    ) {
      return;
    }

    if (targetContainer.dataset.xmfFolded === 'true') {
      article.setAttribute(flagAttr, 'true');
      return;
    }

    article.setAttribute(flagAttr, 'true');
    targetContainer.dataset.xmfFolded = 'true';
    targetContainer.classList.add('xmf-hidden');

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'xmf-toggle-btn';
    toggleBtn.textContent = getLabelFn(true);

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const isHidden = targetContainer.classList.toggle('xmf-hidden');
      toggleBtn.textContent = getLabelFn(isHidden);
    });

    targetContainer.parentElement.insertBefore(toggleBtn, targetContainer);
  }

  function processTweet(article) {
    if (!settings.enableFolding) return;

    // 1. 外部リンクカード（OGPサムネイルカード）の処理
    if (settings.foldLinkCards) {
      const allCards = Array.from(article.querySelectorAll('[data-testid="card.wrapper"]'));
      const mainCards = [];
      const quoteCards = [];

      allCards.forEach((card) => {
        if (isInsideQuoteTweet(card, article)) {
          quoteCards.push(card);
        } else {
          mainCards.push(card);
        }
      });

      if (mainCards.length > 0) {
        applyFoldUI(article, [mainCards[0]], 'data-xmf-main-card', (isHidden) =>
          isHidden ? '▶ リンクカードを表示' : '▼ リンクカードを折り畳む'
        );
      }
      if (settings.foldQuotes && quoteCards.length > 0) {
        applyFoldUI(article, [quoteCards[0]], 'data-xmf-quote-card', (isHidden) =>
          isHidden ? '▶ リンクカードを表示' : '▼ リンクカードを折り畳む'
        );
      }
    }

    // 2. 画像・動画の処理（リンクカード内部のサムネ画像は二重検知しないよう除外）
    const allMedia = Array.from(article.querySelectorAll(getMediaSelector())).filter(
      (el) => !el.closest('[data-testid="card.wrapper"]')
    );
    if (allMedia.length === 0) return;

    const mainMedia = [];
    const quoteMedia = [];

    allMedia.forEach((el) => {
      if (isInsideQuoteTweet(el, article)) {
        quoteMedia.push(el);
      } else {
        mainMedia.push(el);
      }
    });

    if (mainMedia.length >= settings.minMediaCount) {
      applyFoldUI(article, mainMedia, 'data-xmf-main', (isHidden) =>
        buildMediaLabelText(mainMedia, isHidden)
      );
    }
    if (settings.foldQuotes && quoteMedia.length >= settings.minMediaCount) {
      applyFoldUI(article, quoteMedia, 'data-xmf-quote', (isHidden) =>
        buildMediaLabelText(quoteMedia, isHidden)
      );
    }
  }

  function resetAndRescan() {
    document.querySelectorAll('.xmf-toggle-btn').forEach((btn) => btn.remove());
    document.querySelectorAll('[data-xmf-folded="true"]').forEach((el) => {
      el.classList.remove('xmf-hidden');
      delete el.dataset.xmfFolded;
    });
    document.querySelectorAll('article[data-testid="tweet"]').forEach((article) => {
      article.removeAttribute('data-xmf-main');
      article.removeAttribute('data-xmf-quote');
      article.removeAttribute('data-xmf-main-card');
      article.removeAttribute('data-xmf-quote-card');
    });
    scanTimeline();
  }

  function scanTimeline() {
    if (!settings.enableFolding) return;
    const articles = document.querySelectorAll('article[data-testid="tweet"]');
    articles.forEach(processTweet);
  }

  chrome.storage.sync.get(settings, (loaded) => {
    settings = { ...settings, ...loaded };
    scanTimeline();

    let timer = null;
    const observer = new MutationObserver(() => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        scanTimeline();
      }, 120);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [key, { newValue }] of Object.entries(changes)) {
      settings[key] = newValue;
    }
    resetAndRescan();
  });
})();