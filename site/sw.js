// 自動生成。sw-plugin.ts が出力しています。編集しても次のビルドで消えます。
const CACHE = "podcast-br-4e9baf46c154";
const PRECACHE = [
  "./",
  "assets/BudgetPanel-DT709PG0.js",
  "assets/HistoryPanel-DU4grBgZ.js",
  "assets/InsightsPanel-AKdr-N03.js",
  "assets/PodcastPanel-dH_4rvqI.js",
  "assets/PublisherPanel-BQt-zjLP.js",
  "assets/ResultView-Tw2aPk4D.js",
  "assets/Selection-C65yx1Fm.js",
  "assets/ShortsPanel-3OyI8UY-.js",
  "assets/TrackPicker-iPDzDjt2.js",
  "assets/encode.worker-52GW_RGC.js",
  "assets/index-CJHUEkhs.css",
  "assets/index-Df7-jzz_.js",
  "assets/model-0h6pYEZV.js",
  "assets/store-7bYymme7.js",
  "assets/store-BIhczA9R.js",
  "assets/store-CAThoWmS.js",
  "assets/store-DB1WQO_q.js",
  "icon-192.png",
  "icon-512.png",
  "icon.svg",
  "manifest.webmanifest"
];
/**
 * 後回しにするもの。整音と切り抜きの部品で、合わせて 1.5MB ほどある。
 * 押されるまで要らないので、画面まわりを取り終えてから取る。
 * (取れていなくても、使うときに取りに行って、そのとき控える)
 */
const DEFERRED = [
  "assets/clip-CSzjPbqC.js",
  "assets/encoder.worker-BqJYAsIa.js",
  "assets/output-BGLK6xWt.js",
  "codec/lame.mjs",
  "codec/studio.wasm"
];

// ハッシュ付きのファイル名は中身が変われば名前も変わるため、
// 一度キャッシュしたら再取得の必要がない。
const IMMUTABLE = /-[A-Za-z0-9_-]{8}\.(?:js|css|wasm)$/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // 一つ失敗しても残りは入れる(addAll は全滅するため個別に扱う)
      await Promise.all(
        PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {})),
      );
      // 画面まわりが揃ってから、重いものを取る
      await Promise.all(
        DEFERRED.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {})),
      );
      // ここで skipWaiting はしない。動いているページの資材を奪わないため
    })(),
  );
});

// 画面から「更新する」を押されたときだけ、待機をやめて交代する
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "skip-waiting") void self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith("podcast-br-") && n !== CACHE).map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Gemini API など外部への通信には一切触らない
  if (url.origin !== self.location.origin) return;

  // ページ遷移は index.html を返す(SPA なのでパスに関係なく同じ)
  const target = req.mode === "navigate" ? new Request("./") : req;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(target);

      if (hit) {
        // 内容が変わりうるものだけ、裏で取り直して次回に備える
        if (!IMMUTABLE.test(url.pathname)) {
          event.waitUntil(
            fetch(target)
              .then((res) => (res.ok ? cache.put(target, res.clone()) : undefined))
              .catch(() => {}),
          );
        }
        return hit;
      }

      try {
        const res = await fetch(target);
        if (res.ok) event.waitUntil(cache.put(target, res.clone()));
        return res;
      } catch (err) {
        // オフラインで未キャッシュのものを要求された場合
        const fallback = await cache.match("./");
        if (req.mode === "navigate" && fallback) return fallback;
        throw err;
      }
    })(),
  );
});
