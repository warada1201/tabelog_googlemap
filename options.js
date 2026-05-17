document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('apiKey');
    const saveBtn = document.getElementById('save');
    const statusDiv = document.getElementById('status');

    // 保存されているAPIキーを読み込んで入力欄にセット
    chrome.storage.local.get(['googleMapsApiKey'], (result) => {
        if (result.googleMapsApiKey) {
            apiKeyInput.value = result.googleMapsApiKey;
        }
    });

    // 保存ボタンが押された時の処理
    saveBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        chrome.storage.local.set({ googleMapsApiKey: key }, () => {
            statusDiv.textContent = '保存しました！食べログのページを更新（リロード）してください。';
            setTimeout(() => { statusDiv.textContent = ''; }, 3000);
        });
    });
});