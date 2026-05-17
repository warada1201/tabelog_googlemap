// 食べログのページから店名と住所を取得する関数
function getRestaurantInfo() {
    let name = '';
    let address = '';

    // 1. JSON-LD (構造化データ) から正確な情報を取得を試みる
    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (let script of jsonLdScripts) {
        try {
            const data = JSON.parse(script.innerText);
            // Restaurantタイプのデータを探索
            if (data['@type'] === 'Restaurant' || (Array.isArray(data) && data.some(d => d['@type'] === 'Restaurant'))) {
                const target = Array.isArray(data) ? data.find(d => d['@type'] === 'Restaurant') : data;
                name = target.name;
                if (target.address && target.address.streetAddress) {
                    address = `${target.address.addressRegion || ''}${target.address.addressLocality || ''}${target.address.streetAddress || ''}`;
                }
                break;
            }
        } catch (e) {
            // パースエラーは無視
        }
    }

    // 2. 取得できなければHTMLのDOMから取得 (フォールバック)
    if (!name) {
        const nameEl = document.querySelector('.display-name') || document.querySelector('.rstinfo-table__name-wrap') || document.querySelector('h2');
        if (nameEl) name = nameEl.innerText.trim().split('\n')[0];
    }
    if (!address) {
        const addressEl = document.querySelector('.rstinfo-table__address');
        if (addressEl) address = addressEl.innerText.trim();
    }

    return { name, address };
}

// 取得した評価を画面に挿入する関数
function displayGoogleRating(ratingData) {
    // レーティングを表示する親要素を探す
    const ratingTarget = document.querySelector('#js-header-rating') || document.querySelector('.rdheader-rating');
    if (!ratingTarget) return;

    const { name, place_id, rating, user_ratings_total } = ratingData;
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${place_id}`;

    const html = `
    <li class="rdheader-counts__item" style="margin-left: 10px; border-left: 1px solid #ccc; padding-left: 10px;">
      <span class="rdheader-rating__review">
        <span class="rdheader-rating__review-target">
          <span class="unit">Google評価</span>
          <a property="" href="${mapUrl}" target="_blank" rel="noopener noreferrer" style="color: #4285F4; font-weight: bold; display: flex; align-items: center; text-decoration: none;">
            <svg style="width: 14px; height: 14px; fill: #FBBC04; margin-right: 2px;" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            <em class="num" style="font-size: 16px;">${rating}</em>
            <span style="font-size: 10px; color: #666; margin-left: 4px;">(${user_ratings_total})</span>
          </a>
        </span>
      </span>
    </li>
  `;

    // リスト(ul)の中に追加
    const ul = ratingTarget.querySelector('ul');
    if (ul) {
        ul.insertAdjacentHTML('beforeend', html);
    } else {
        ratingTarget.insertAdjacentHTML('afterend', `<ul style="display:flex; list-style:none; padding:0;">${html}</ul>`);
    }
}

// ページ読み込み完了時に実行
window.addEventListener('load', () => {
    const info = getRestaurantInfo();
    if (!info.name) return; // 店名が取れなければ終了

    // background.js にAPIリクエストを依頼
    chrome.runtime.sendMessage(
        { action: 'fetchGoogleMapData', data: info },
        (response) => {
            if (response && response.success) {
                displayGoogleRating(response.data);
            } else if (response && response.error) {
                console.warn('Google Map Rating Error:', response.error, response.details || '');
            }
        }
    );
});