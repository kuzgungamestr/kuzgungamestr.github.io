# Oyun ölçümü: izin satırı (30 Aralık 2026, geçerli kural)

Bu bölüm aşağıdaki ve REFLEKS-METRICS-PILOT.md içindeki eski izin penceresi anlatımının yerine geçer. Olay adları ve sayım kuralları değişmedi.

- Oyun hemen açılır. İzin penceresi yok. Ortak dosya: `portal/olcum-izni.js`; ölçüm betiğinden önce yüklenir. Sayfa: `olcum-izni.js?v=2`, sonra `game-session-metrics.js?v=3` (Refleks'te `game-metrics.js?v=6`).
- Soru, en az 4 saniye oynanmış bir tur bitince 1,2 saniye sonra küçük bir satırda gelir. Bitişi olmayan oyunlarda, en az 45 saniye oynayıp menüye dönünce gelir. Oynarken ve molada görünmez.
- Satır yalnız boş yere yerleşir: önce alt kenar, doluysa yukarıya doğru. Alt kenar doluysa ve sonuç ekranında `#bitis .ikili` (ya da `data-olcum-yeri` verilmiş) bir sıra varsa onun altına, akışın içine girer. Düğmenin ya da yazının üstüne gelmez; boş yer yoksa hiç görünmez.
- "Evet" denene kadar hiçbir şey gönderilmez. Sayım o andan sonraki turla başlar; "Evet"ten önce oynanan tur gönderilmez. "Hayır" kalıcıdır. Cevapsız bırakan izin vermemiş sayılır, en çok üç ziyarette birer kez sorulur.
- Cevap bütün oyunlar için ortaktır (`hrafel.game.measurement.v2`). Eski, oyuna özel "evet" yalnız kendi oyununda sayılır; eski "hayır" her yerde geçerlidir.
- Cevaptan sonra menüdeki küçük bağlantı satırında "Ölçüm: açık/kapalı" düğmesi olur. Yeni oyunda bu satıra `data-imza` ver.
- `?hrafel_qa=1` aynı akışı deneme verisiyle (environment=test, ayrı kayıt) çalıştırır.
- 1 Ocak 2027'den beri Satranç, Közbekçi ve online odalar da sayılır (toplam 23 oyun kimliği). Bu üç sayfanın kendi kodu değişmedi: `portal/olcum-ekran.js` açık ekrana bakar. Online turda `game_id` oyunun kendi adı, `game_mode` ise `online`. Mahalle Maçı online turunu kendi sayfası sayar (`duel`).
- Sayıları okurken: yeni oyuncunun ilk turu sayılarda yoktur, yalnız izin verenler görünür. 30 Aralık öncesiyle doğrudan karşılaştırma.
- Denemeler: `portal/tests/olcum-izni.cjs`, `all-game-metrics.cjs`, `fener-room-metrics.cjs`, `game-metrics.cjs`; gerçek tarayıcı `olcum-izni-browser.cjs` (quality işinde, 26 sayfa, sahte ağ).

---

# Kuzgun Oyun � optional analytics rollout candidate

Base main: 05dffc72dfc5b6f7142888c0ebd0f797828c196a. Existing Refleks opt-in pilot remains unchanged (TR/EN). 27 Dec 15:22-15:23 TRT real test: 3 starts, 1 completion, 1 pagehide exit, one incomplete receipt; 17.583 seconds measured as lower bound, not entire reported visit. The rollout adds 20 other primary game routes (including two archived but accessible games), plus 4 translated pages; total 21 game IDs and 26 pages including Refleks. Special archive/demo/stream/tactics pages and private online rooms are not instrumented in this candidate.

Each game exposes its actual UI/engine lifecycle as a closure-local read-only state adapter. Starts are gated by active play and explicit per-game consent; result is a natural round/hand/level terminal, not necessarily a win; menu/restart/pagehide exit, pause or hidden/unfocused/long timer gaps excluded. Turn-based idle gaps greater than 90 seconds excluded. Mode/stage are controlled categories and numeric stages, not arbitrary strings. Poll period 100 ms, 30-second cumulative checkpoints with best-effort pagehide delivery. Missing terminal records are explicitly unknown; observed time is a lower bound. Never deduplicate by person or interpret these as unique visitors. Per-page max 300 events; organization free quota still needs monitoring. No new provider/SDK or paid plan; no new credentials. Production and QA preferences are separate, and QA test routes bypass GoatCounter. Decline may play normally, or QA route can return to normal without sharing. Existing private online rooms and site traffic unchanged. New game opt-ins never inherit Reflex consent.

For HRAFEL OS aggregation, require verified event and property taxonomy, exact app_id=kuzgun_oyun and environment, game_id from canonical documented 21-game list (route), separate TR/EN via language. Per started run use MAX(active_ms) across cumulative checkpoints and terminal, not sum of each sample. Count completed/exited/unknown separately and label unknown duration lower bound. Use only verified aggregates in owner-private HRAFEL OS; test never counted as production, exclude unrelated Kul�be. 7�24 game-start histogram can use Europe/Istanbul timestamps; active-minute-by-hour attribution needs interval evidence rather than start/end hour. Do not send synthetic production events.

Tests: 67 pre-existing offline Node tests passing; new all-game-metrics test covers all 24 newly wired pages, source syntax, host/consent and privacy settings, mocked DOM and network, active start/pause/hidden/long gap, cumulative checkpoint, result/exit/restart/withdrawal, route QA counter isolation, and environment split. Windows isolated headless Chrome 390px tests: 24/24 new localized pages showed/dismissed consent and emitted mock start + pagehide exit; zero uncaught JS exceptions. At 1440px, four representative pages passed consent decline, accept, start and exit. Screens inspected; physical human QA on the new games is not complete (Refleks pilot real user receipt previously verified). Owner explicitly approved the measurement-only rollout after the outstanding browser test was disclosed; the browser gate now passed. No real traffic generated by automated tests. Main gameplay is unchanged; verify production delivery and use rollback if an issue is observed. PR14 presence is a separate candidate, not included here. No real events sent by test tools.

Rollback: revert specific approved merge; or disable public PostHog config (stops both pilot and rollout); retain existing GoatCounter and prior player saves. No DB/schema migration.

