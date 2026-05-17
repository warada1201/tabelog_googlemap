// 食べログページ(content.js)からの要求を受け取り、Google Maps APIを叩く
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'fetchGoogleMapData') {
        // 保存されているAPIキーを取得
        chrome.storage.local.get(['googleMapsApiKey'], (result) => {
            const apiKey = result.googleMapsApiKey;
            if (!apiKey) {
                sendResponse({ error: 'APIキーが設定されていません。拡張機能のアイコンをクリックして設定してください。' });
                return;
            }

            const { name, address } = request.data;
            // 検索クエリを作成 (例: Restaurant 店舗名 住所)
            const query = encodeURIComponent(`Restaurant ${name} ${address}`);
            // Google Places API (Find Place) のURL
            const url = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${query}&inputtype=textquery&fields=name,rating,place_id,user_ratings_total&key=${apiKey}`;

            fetch(url)
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'OK' && data.candidates && data.candidates.length > 0) {
                        sendResponse({ success: true, data: data.candidates[0] });
                    } else {
                        sendResponse({ error: '店舗情報が見つかりませんでした。', details: data });
                    }
                })
                .catch(error => {
                    sendResponse({ error: 'API通信エラーが発生しました。', details: error.toString() });
                });
        });
        return true; // sendResponseを非同期で返すために必要
    }
});