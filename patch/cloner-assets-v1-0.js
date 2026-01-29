(function () {
    const FETCHs= [];
    const CLONER_URL= "https://gamecloner.wp235.workers.dev/";
    const GROUP= (document.currentScript.src.split("?")?.[1]?? "").split("/")?.[1]?? "";
    const GAME= (document.currentScript.src.split("?")?.[1]?? "").split("/")?.[2]?? "";
    const GAME_SLUG= GAME.split("=")[0];
    const GAME_PATH= window.location.href.split("?")[0].split("&")[0];
    console.log(`cloner-assets GROUP--${GROUP}-- GAME--${GAME}-- GAME_SLUG--${GAME_SLUG}--`);

    const AssetsFetch= async function(url) {
        const ASSET_URL= url.replace(GAME_PATH, "");
        const FULL_ASSET_URL= `${CLONER_URL}${GROUP}/${GAME}/${ASSET_URL}`;
        if (!FETCHs.includes(FULL_ASSET_URL)) {
            FETCHs.push(FULL_ASSET_URL);
            await fetch(FULL_ASSET_URL, {
                method: "GET",
                headers: {
                    "Client": "Cloner Assets",
                },
            });
        }
    }

    const oldOpen = XMLHttpRequest.prototype.open;
    const oldSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url, async, user, password) {
        this._method = method;
        this._url = url;
        return oldOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function (body) {
        this.addEventListener("loadend", function () {
            if (this.status === 404) {
                console.error("cloner-assets XHR 404", this._method, this._url);
                AssetsFetch(this._url);
            }
        });
        return oldSend.apply(this, arguments);
    };

    const oldFetch = window.fetch;

    window.fetch = async function (...args) {
        try {
            const response = await oldFetch.apply(this, args);
            if (response.status === 404) {
                console.error("cloner-assets Fetch 404", response.url);
                AssetsFetch(response.url);
            }
            return response;
        } catch (err) {
            throw err;
        }
    };
})();
