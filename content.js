(() => {
  'use strict';

  const ATTR_PROCESSED = 'data-xmf-processed';
  const ATTR_HIDDEN = 'data-xmf-hidden';

  function injectStyles() {
    if (document.getElementById('xmf-style')) return;
    const style = document.createElement('style');
    style.id = 'xmf-style';
    style.textContent = `
      .xmf-toggle-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin: 8px 0 4px;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 600;
        color: rgb(29, 155, 240);
        background-color: rgba(29, 155, 240, 0.1);
        border: 1px solid rgba(29, 155, 240, 0.3);
        border-radius: 9999px;
        cursor: pointer;
        user-select: none;
        transition: background-color 0.15s ease;
        position: relative;
        z-index: 10;
      }
      .xmf-toggle-btn:hover {
        background-color: rgba(29, 155, 240, 0.2);
      }
      [${ATTR_HIDDEN}="true"] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ツイート添付のメディア要素（画像・動画）を取得
  function findMediaElements(article) {
    const mediaList = [];

    article.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (
        src.includes('pbs.twimg.com/media/') ||
        src.includes('pbs.twimg.com/tweet_video_thumb/') ||
        src.includes('pbs.twimg.com/ext_tw_video_thumb/') ||
        src.includes('pbs.twimg.com/amplify_video_thumb/')
      ) {
        mediaList.push(img);
      }
    });

    article.querySelectorAll('video').forEach((video) => {
      mediaList.push(video);
    });

    return mediaList;
  }

  // 複数メディアの共通祖先（LCA）を取得
  function getCommonAncestor(elements) {
    if (elements.length === 1) return elements[0].parentElement;
    let ancestor = elements[0].parentElement;
    while (ancestor) {
      if (elements.every((el) => ancestor.contains(el))) {
        return ancestor;
      }
      ancestor = ancestor.parentElement;
    }
    return elements[0].parentElement;
  }

  // メディア枠の最外周ラッパーを特定（本文・時刻・アクションボタンを巻き込まない上限）
  function findMediaContainer(article, mediaElements) {
    if (mediaElements.length === 0) return null;

    let current = getCommonAncestor(mediaElements);
    let best = current;

    while (current && current !== article) {
      const parent = current.parentElement;
      if (!parent || parent === article) break;

      // 親要素が「投稿時刻(<time>)」や「複数の操作ボタン(返信/RT/いいね等)」を含んでいたら、
      // current がメディアブロックの最外周なのでここで確定
      const hasTime = parent.querySelector('time') !== null;
      const buttonCount = parent.querySelectorAll('button').length;
      if (hasTime || buttonCount >= 3) {
        best = current;
        break;
      }

      best = current;
      current = parent;
    }

    return best;
  }

  function getMediaLabel(article, mediaElements) {
    const hasVideo =
      article.querySelector('video') !== null ||
      mediaElements.some((el) => (el.getAttribute('src') || '').includes('_video_thumb/'));
    const imgCount = mediaElements.filter((el) =>
      (el.getAttribute('src') || '').includes('pbs.twimg.com/media/')
    ).length;

    if (hasVideo && imgCount > 0) return `メディアを表示（画像${imgCount}枚 + 動画）`;
    if (hasVideo) return '動画 / GIFを表示';
    return `画像を表示（${imgCount}枚）`;
  }

  function processArticle(article) {
    if (article.getAttribute(ATTR_PROCESSED) === 'true') return;

    const mediaElements = findMediaElements(article);
    if (mediaElements.length === 0) return;

    const container = findMediaContainer(article, mediaElements);
    if (!container || container === article) return;

    article.setAttribute(ATTR_PROCESSED, 'true');
    container.setAttribute(ATTR_HIDDEN, 'true');

    const labelText = getMediaLabel(article, mediaElements);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'xmf-toggle-btn';
    btn.textContent = `📁 ${labelText}`;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isHidden = container.getAttribute(ATTR_HIDDEN) === 'true';
      if (isHidden) {
        container.setAttribute(ATTR_HIDDEN, 'false');
        btn.textContent = '📂 メディアを隠す';
      } else {
        container.setAttribute(ATTR_HIDDEN, 'true');
        btn.textContent = `📁 ${labelText}`;
      }
    });

    container.parentNode.insertBefore(btn, container);
  }

  function scan() {
    document.querySelectorAll('article').forEach(processArticle);
  }

  injectStyles();
  scan();

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.addedNodes.length > 0 || m.type === 'attributes') {
        scan();
        break;
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src']
  });
})();