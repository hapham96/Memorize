# Memoraise Native App — Plan (Android trước, iOS sau)

> Trạng thái: **v3 — sau review kiến trúc** · 2026-12-11
> **KMP cho logic + ViewModel · Jetpack Compose cho Android · SwiftUI cho iOS**
> Cách tracking: mỗi task có ID (`P2-05`), ước lượng theo ngày công (d), cột **Dep** là task phải xong trước. Đánh `[x]` khi task đạt **Done khi**.

---

## Thay đổi v2 → v3 (phản hồi review)

| # | Góp ý | Quyết định | Thay đổi trong plan |
|---|---|---|---|
| 1 | `shared/core` dễ thành God module | **Chấp nhận** | Tách theo tầng: `core` → `domain` → `data` → `presentation`. Domain giữ repository interface, data implement. Bắt đầu với **10 Gradle module**, tách thêm khi có lý do (mục 2) |
| 2 | Lifecycle ViewModel trên SwiftUI | **Chấp nhận** | Thêm ADR-002 + mục 4: owner rõ ràng (Router giữ `ViewModelStore` theo route entry), **không clear trong `deinit`**, collect trong `.task {}` |
| 3 | Room KMP: migration, transaction, backup, cô lập account | **Chấp nhận phần lớn, điều chỉnh** | `BundledSQLiteDriver`, export schema, migration test, transaction. **Không làm backup/restore**: server là nguồn sự thật cho SRS, DB local là cache + outbox → ngược lại phải **loại DB khỏi backup**. Cô lập account bằng **một file DB cho mỗi account** |
| 3b | `pending_reviews` → outbox tổng quát | **Chấp nhận, để P8** | Bảng `sync_outbox` tổng quát + idempotency key. Cần backend hỗ trợ (B-11). MVP giữ hành vi của web: lỗi mạng → giữ kết quả local, không xếp hàng |
| 4 | DataStore giới hạn phạm vi, token không nằm trong DataStore | **Chấp nhận** | Bảng nơi lưu dữ liệu (mục 5). Token vào `SecureStore` (Keychain / Keystore). Ghi chú nhỏ: KMP có Preferences DataStore và DataStore kiểu typed với serializer riêng, chỉ không có Proto/protobuf |
| 5 | Navigation bị share quá sâu | **Chấp nhận** | Bỏ `Destination` ở shared. Shared chỉ có `DeepLinkParser → AppRouteIntent`. ViewModel phát effect **ngữ nghĩa** (`SignedIn`, `OpenWord(id)`), app tự quyết route |
| 6 | Umbrella export quá rộng, 2 pipeline tích hợp Xcode | **Chấp nhận** | Chỉ export `presentation`, `domain` (phần model/interface cần), `core:common`, `core:model`. Koin/Ktor/Room không lộ ra Swift. Chọn **một** cách: **local Swift Package bọc XCFramework (`binaryTarget`)**. Bỏ `embedAndSign` |
| 7 | Codegen reproducible + kiểm đồng bộ | **Chấp nhận** | Codegen viết bằng Kotlin trong `build-logic`, Gradle task cacheable, output deterministic, không commit file sinh ra; CI `verifyResources` (parity key, placeholder, ICU, contrast). **UI icon để native** (Material Symbols / SF Symbols), chỉ share icon thương hiệu + illustration |
| 8 | SRS engine độc lập UI | **Đã có, làm rõ** | `domain/review`: `SrsCalculator`, `RunBuilder`, `QueueCounter`, `SrsStateNormalizer`… test bằng test vectors từ web. Lưu ý: **server mới là bên quyết định due date**, SM-2 local chỉ để hiển thị lạc quan trước khi server trả về |
| 9 | Timezone / `VnDay` | **Điều chỉnh** | Không tự đặt chính sách timezone theo người dùng: streak, heatmap, "từ học hôm nay" **do server tính theo ngày Việt Nam**. Client đổi tên thành `StudyDay` + `StudyDayPolicy` (hiện cố định UTC+7) để có chỗ thay đổi; hỏi backend có hỗ trợ timezone người dùng không (B-12). So sánh "đã đến hạn chưa" dùng `Instant` của `dueAt`, chỉ việc gom nhóm theo ngày mới dùng `StudyDay` |
| 10 | Chính sách consistency theo feature | **Chấp nhận, sửa nội dung** | Bảng ở mục 5, viết lại cho đúng Memoraise: review hiện **không** offline-first (hàng đợi do server trả về), Practice online-only, Stats/Wallet/Progress do server quyết định |
| 11 | BattleSocket dùng Ktor thay vì native | **Điều chỉnh** | Backend dùng **socket.io**: Ktor WebSocket thuần không nói được giao thức Engine.IO/Socket.IO. Spike P0-04: client **Socket.IO v4 tối giản trên Ktor WebSocket** ở shared (chỉ transport websocket). Nếu không ổn → fallback thư viện native sau interface `BattleTransport` |

---

## 1. Quyết định kiến trúc

| Hạng mục | Chọn | Ghi chú |
|---|---|---|
| Chia sẻ code | **KMP** — `shared/` theo tầng core → domain → data → presentation | Không có UI trong shared |
| UI Android | **Jetpack Compose** (Material 3), Navigation 3 | |
| UI iOS | **SwiftUI** (iOS 17+; Liquid Glass trên iOS 26), `NavigationStack` | |
| ViewModel | `androidx.lifecycle.ViewModel` ở `commonMain` | Lifecycle theo ADR-002 (mục 4) |
| Swift interop | **SKIE** chỉ bật cho module được export | Flow → `AsyncSequence`, sealed → enum, suspend → async |
| DI | Koin 4, **không lộ ra Swift**; iOS dùng `SharedFactory` (object Kotlin có hàm tạo ViewModel tường minh) | |
| Network | Ktor Client 3 + kotlinx.serialization | |
| DB | Room KMP + `BundledSQLiteDriver`, `setQueryCoroutineContext(Dispatchers.IO)` | 1 file DB / account |
| Key-value | Preferences DataStore (KMP) | Không chứa token |
| Secret | `SecureStore`: Keystore + Tink (Android), Keychain (iOS) | |
| Realtime | Socket.IO v4 tối giản trên Ktor WebSocket (shared) — chốt sau spike P0-04 | Fallback native sau `BattleTransport` |
| Tài nguyên | `resources/` một nguồn → codegen (Android XML/Kotlin, Swift/xcstrings) | UI icon native |
| Xcode | Local Swift Package `MemoraiseShared` = `binaryTarget` trỏ XCFramework do Gradle build | Một pipeline duy nhất |
| Push / Analytics / Crash | FCM (+APNs qua FCM), Firebase Analytics (cùng GA4 với web), Crashlytics | |
| Test | kotlin-test, Turbine, Ktor MockEngine, Room migration test · Roborazzi · XCTest + swift-snapshot-testing · Maestro | |
| CI/CD | GitHub Actions + Fastlane | |

### ADR cần viết ở P0

| ADR | Chủ đề |
|---|---|
| ADR-001 | KMP logic + ViewModel; Compose / SwiftUI native; module graph |
| ADR-002 | Lifecycle & ownership của ViewModel trên Android và SwiftUI |
| ADR-003 | Persistence, cô lập account, consistency theo feature |
| ADR-004 | Tích hợp Xcode (SPM `binaryTarget`) + chính sách export API sang Swift |
| ADR-005 | `StudyDay` / timezone |
| ADR-006 | Battle transport (Socket.IO trên Ktor vs native) — sau spike |

---

## 2. Cấu trúc project & module graph

```
memoraise-mobile/
├─ gradle/libs.versions.toml
├─ build-logic/
│   ├─ convention/                     # memoraise.kmp.library · memoraise.kmp.presentation
│   │                                  # memoraise.android.library.compose · memoraise.android.feature
│   │                                  # memoraise.android.application
│   └─ resources-codegen/              # JSON → Android res/Kotlin, Swift/xcstrings (Gradle task cacheable)
│
├─ resources/                          # ★ một nguồn tài nguyên dùng chung
│   ├─ i18n/vi.json  en.json           # ICU MessageFormat
│   ├─ tokens/color.json typography.json spacing.json radius.json
│   ├─ icons.json                      # semantic name → { material, sfSymbol }  (UI icon native)
│   ├─ brand/  fonts/  scenes/         # icon thương hiệu, illustration, font, backdrop
│   └─ schema/                         # JSON Schema để validate
│
├─ shared/                             # KMP — không có UI
│   ├─ core/
│   │   ├─ common/      ① AppResult, AppError, dispatchers, Clock, StudyDay(+Policy), Logger, UiText
│   │   ├─ model/       ② Word, WordMeaning, SrsData, SrsState, UserProgress, StatsSummary, AppSettings…
│   │   └─ routing/     ③ AppRouteIntent, DeepLinkParser (/app?battle=, #reset=, memoraise://)
│   ├─ domain/          ④ theo package feature:
│   │                     auth · vocabulary · review · practice · chain · battle · stats · progress
│   │                     · wallet · settings · onboarding · notifications
│   │                     mỗi package: repository interface, use case (chỉ khi có logic), rule
│   │                     + ports: Tts, AudioPlayer, Haptics, SoundFx, PushTokenProvider,
│   │                       AnalyticsTracker, SecureStore, BattleTransport, FilePicker
│   ├─ data/
│   │   ├─ network/     ⑤ Ktor, ApiError envelope, AuthPlugin, DTO Backend*, Socket.IO client
│   │   ├─ database/    ⑥ Room: AppDatabase, dao/, entity/, migration/, DatabaseFactory (expect path)
│   │   ├─ datastore/   ⑦ AppSettingsStore, SessionStore, PromptCounterStore
│   │   └─ repository/  ⑧ implement interface của domain + mapper Backend* ↔ model
│   ├─ presentation/    ⑨ ViewModel + UiState + UiEffect, package theo feature
│   └─ umbrella/        ⑩ XCFramework "MemoraiseShared": SharedFactory, startShared(), SKIE, export có chọn lọc
│
├─ androidApp/                         # Application, MainActivity, AndroidNavigator (Navigation 3),
│                                      #   Koin start, impl ports Android, FCM, App Links, WorkManager
├─ android/
│   ├─ designsystem/   # MemoraiseTheme (tokens generated), GlassSurface (Haze), components
│   ├─ ui/             # Flashcard, StatusPill, DueLabel, EmptyState, ErrorBanner, Heatmap
│   └─ feature/        # auth, onboarding, home, review, addword, library, practice, chain,
│                      #   battle, stats, profile, settings, wallet → Screen + Route
│
└─ iosApp/
    ├─ Memoraise.xcodeproj
    ├─ Memoraise/                      # @main App, AppDelegate (APNs), Router, RootView
    └─ Packages/
        ├─ MemoraiseShared/            # Package.swift: binaryTarget(path: XCFramework do Gradle build)
        ├─ SharedBridge/               # ViewModelHost, ViewModelStore theo route, UiText → L10n
        ├─ DesignSystem/               # tokens generated, GlassSurface, components, L10n generated
        ├─ PlatformServices/           # impl Swift của các port (TTS, audio, Keychain, analytics…)
        └─ Features/                   # AuthFeature, HomeFeature, ReviewFeature, LibraryFeature…
```

### Hướng phụ thuộc (module đánh số ở trên)

```
presentation ⑨ ──► domain ④ ──► core: model ② · common ① · routing ③
data ⑤⑥⑦⑧     ──► domain ④ (implement interface)  — domain KHÔNG biết data
umbrella ⑩     ──► presentation, domain, data (để wire DI)  — chỉ export ⑨ ④ ② ① ③
androidApp     ──► mọi module shared (wire DI) + android/*
android/feature ─► presentation ⑨, android/designsystem, android/ui  — không feature ↔ feature
iOS Features   ──► SharedBridge, DesignSystem   — chỉ SharedBridge + app target import MemoraiseShared
```

Quy tắc:
- Enforce bằng dependency guard + Detekt rule: `domain` không import `io.ktor`, `androidx.room`, `androidx.datastore`; `presentation` không import `android.*`, Compose.
- **Use case chỉ tồn tại khi có logic thật** (vd `SubmitReviewUseCase`: SM-2 lạc quan → gửi → server ghi đè → patch cache; `BuildRunUseCase`; `AddWordUseCase`: thêm + invalidate + re-key id; `ShouldAskNotificationUseCase`). Đọc thẳng dữ liệu thì ViewModel gọi repository interface, không viết use case chỉ để chuyển tiếp.
- Tách thêm Gradle module (vd `domain:review`) chỉ khi: build time chậm rõ rệt, hoặc cần cô lập dependency.

### Nguyên tắc nghiệp vụ giữ nguyên từ web

- Success là payload thô; failure là envelope `{ success:false, error:{statusCode,message} }`, `message` có thể là `string[]`; check `success:false` cả trên 2xx; **mảng không phải envelope** (`POST /words/bulk`).
- `status` chỉ đi vào app qua `SrsStateNormalizer`; không cast.
- XP/level/streak/accuracy/heatmap là **server-owned**. Free Practice do server chấm, xử lý 409/410/422. Chain gọi AI chỉ từ tap.
- Không bao giờ bịa userId. Vocabulary content không dịch.

---

## 3. Shared ViewModel — hợp đồng API

1. ViewModel **không** chứa chuỗi đã dịch: trả `UiText` (key generated + args) hoặc sealed error; ngoại lệ là message lỗi server.
2. Không import Android/Compose. Không biết route: phát **effect ngữ nghĩa** (`SignedIn`, `NeedsOnboarding`, `OpenWord(id)`, `RunFinished(result)`), app quyết định điều hướng.
3. `val uiState: StateFlow<XxxUiState>` (data class immutable) + `val effects: Flow<XxxEffect>` từ `Channel(BUFFERED).receiveAsFlow()` — **một consumer, không replay**. Cấm `SharedFlow(replay>0)` cho effect.
4. Input là method rõ ràng (`onRate(quality: Int)`), không lambda, không default-arg, không generic lộ ra Swift.
5. Mọi ViewModel có test Turbine ở `commonTest`, kiểm cả effect không bị phát lại khi có collector mới.

---

## 4. ADR-002 — Lifecycle ViewModel

### Android
- ViewModel scope theo **NavEntry** của Navigation 3 (decorator ViewModelStore theo entry) → tự clear khi entry bị pop.
- ViewModel cấp tab (Home, Practice, Stats, Profile) scope theo entry gốc của tab, sống khi đổi tab.
- Collect bằng `collectAsStateWithLifecycle`; effect collect trong `LaunchedEffect` + `repeatOnLifecycle(STARTED)`.

### iOS (SwiftUI)
```
Router (@Observable, sống suốt app)
 ├─ tabStores: [Tab: ViewModelStore]            # clear khi sign-out
 └─ entryStores: [RouteEntryID: ViewModelStore] # tạo khi push, clear khi entry rời NavigationPath
        │
        ▼
FeatureView ── @State var host = ViewModelHost(store, factory)   # tạo 1 lần, không theo body
        │       .task { await host.observe() }                   # tự cancel khi view biến mất
        ▼
ViewModelHost (@Observable, @MainActor)
 ├─ vm: Kotlin ViewModel (lấy từ store theo key, không tạo lại)
 ├─ state: UiState         ← for await uiState (SKIE)
 └─ effects                ← for await effects → closure của view
```
Quy tắc:
1. **Owner clear, không phải `deinit`**: Router so sánh `NavigationPath` cũ/mới, entry nào biến mất thì `entryStores[id].clear()`. Sheet/fullScreenCover: owner là feature mở nó, clear trong `onDismiss`.
2. `ViewModelHost` chỉ quan sát; huỷ quan sát = Task của `.task {}` bị cancel. Quay lại màn → quan sát lại, state lấy từ `StateFlow` hiện tại, effect chưa tiêu thụ vẫn nằm trong Channel.
3. Không tạo ViewModel trong `body`/`init` của View struct; factory chỉ chạy khi store chưa có key.
4. Sign-out: clear mọi store → đóng DB account → xoá dữ liệu scope.
5. Test: XCTest đếm `onCleared` (qua hook debug) cho push/pop, đổi tab, sheet, sign-out; Instruments không còn instance.

---

## 5. ADR-003 — Persistence & consistency

### Nơi lưu dữ liệu

| Dữ liệu | Nơi lưu | Phạm vi | Backup OS |
|---|---|---|---|
| Access token | `SecureStore` (Keystore+Tink / Keychain `AfterFirstUnlockThisDeviceOnly`) | account đang đăng nhập | **Không** |
| Session metadata (userId, name, email) | DataStore `SessionStore` | global | Không |
| Theme, accent, language, sound | DataStore `AppSettingsStore` | global (giống web) | Có |
| Prompt counters (thông báo, gợi ý) | DataStore `PromptCounterStore`, key có tiền tố `u<userId>` | per account | Không |
| Thư viện từ, meanings, user_words (state, dueAt…) | Room, file `memoraise_u<userId>.db` | per account | **Không** (cache, server là nguồn sự thật) |
| Growth snapshots | Room cùng file | per account | Không |
| Outbox (P8) | Room `sync_outbox` | per account | Không |

- **Cô lập account**: mỗi account một file DB; sign-out → đóng và xoá file + xoá counters của account. Đăng nhập account khác không bao giờ mở được dữ liệu cũ.
- Android: loại DB + DataStore phiên khỏi Auto Backup (`dataExtractionRules`). iOS: đặt `isExcludedFromBackup` cho thư mục DB.

### Room
- `exportSchema = true`, schema JSON commit vào `shared/data/database/schemas/`, review như code.
- Migration test cho mọi version (JVM/Android). Bảng cache: được phép xoá và tải lại khi migration quá phức tạp (dữ liệu có trên server). **Bảng `sync_outbox` bắt buộc migrate**, không bao giờ destructive.
- Mọi cập nhật SRS (patch `user_words` sau review, re-key `custom_…` → id backend) chạy trong `useWriterConnection { transaction }`.

### Consistency theo feature

| Feature | Chính sách (MVP) | Ghi chú |
|---|---|---|
| Kho từ (đọc) | Cache-first: đọc Room, chỉ tải lại khi miss / thêm từ / refresh | Giống `getUserWordLibrary` của web |
| Thêm / sửa / xoá từ | Online; thêm từ lỗi mạng → giữ bản local `custom_…`, báo "chưa đồng bộ" | P8: đưa vào outbox |
| Review run | Hàng đợi lấy từ server; chấm điểm optimistic + server ghi đè; lỗi mạng → giữ kết quả local | P8: outbox + idempotency key |
| Free Practice | **Online-only**, server chấm | |
| Chuỗi nhớ | Tạo/gợi ý online (AI); chuỗi đã lưu đọc từ cache | |
| Battle | **Online-only**, realtime | |
| Stats, Progress, Streak, Heatmap | **Server-authoritative**; cache chỉ để hiển thị lần mở sau | Không tự tính |
| Wallet (Xu) | **Server-authoritative**, không cache số dư làm sự thật | |
| Settings | Local-first + sync `/settings` (language theo luật của web) | |

### Outbox (P8)
`sync_outbox(id, accountId, type, payloadJson, idempotencyKey UUID, createdAt, attempts, lastError, status: PENDING|IN_FLIGHT|DONE|FAILED)`; worker (WorkManager / BGTaskScheduler) gửi theo thứ tự `createdAt`, header `Idempotency-Key`. Cần B-11. Sign-out khi outbox còn PENDING → cảnh báo người dùng.

---

## 6. ADR-004 — Tích hợp Xcode & chính sách export

- `shared/umbrella` build `MemoraiseShared.xcframework` (static). Debug local: task `:shared:umbrella:syncIosDebug` chỉ build slice simulator/thiết bị đang dùng và copy vào `iosApp/Packages/MemoraiseShared/`. Xcode scheme pre-action gọi task này. CI build release đủ slice.
- `Package.swift` của `MemoraiseShared`: `.binaryTarget(name: "MemoraiseShared", path: "MemoraiseShared.xcframework")`. Các package khác phụ thuộc package này → **một pipeline duy nhất**, không dùng `embedAndSignAppleFrameworkForXcode`.
- `export(...)` chỉ: `presentation`, `domain`, `core:common`, `core:model`, `core:routing`. **Không** export: Koin, Ktor, Room, DataStore, `data:*`, kotlinx internals.
- Bề mặt Swift chính thức:
  - `startShared(config: SharedConfig, platform: PlatformPorts)` — Swift truyền vào các implementation port.
  - `SharedFactory`: `loginViewModel()`, `reviewRunViewModel(…)`… — chỉ chỗ này tạo ViewModel.
  - `DeepLinkParser.parse(url) -> AppRouteIntent?`
- Kiểm bề mặt API: commit file dump header/API của framework (`.api`), CI fail khi đổi ngoài ý muốn.

---

## 7. Resource pipeline

- Nguồn: `resources/*.json`, validate bằng JSON Schema.
- Codegen (Kotlin, `build-logic/resources-codegen`), Gradle task có khai báo input/output → cacheable, **output deterministic** (sắp xếp key, không timestamp), **không commit** file sinh ra.
- Output:
  - Android: `values/strings.xml`, `values-vi/strings.xml` (+ `<plurals>`), `MemoraiseColors.kt`, `Spacing.kt`.
  - Shared: `UiTextKey` (enum key) để ViewModel tham chiếu.
  - iOS: `Localizable.xcstrings`, `L10n.swift`, `Tokens.swift` vào `DesignSystem` package (sinh bởi cùng pre-action Xcode).
- `verifyResources` trên CI: đủ key ở vi/en, **placeholder khớp** giữa 2 ngôn ngữ, ICU parse được, accent 600 + chữ trắng ≥ 4.5:1, chạy codegen 2 lần → diff rỗng.
- Icon: UI icon theo `icons.json` (tên ngữ nghĩa → Material Symbol / SF Symbol); chỉ icon thương hiệu, illustration, scene là asset chung.

---

## 8. Lộ trình tổng

| Phase | Nội dung | Ước lượng | Mốc |
|---|---|---|---|
| P0 | 6 ADR + 3 spike (bridge lifecycle, Socket.IO trên Ktor, Room KMP iOS) | 1.5 tuần | ADR đã review, spike chạy |
| P1 | Scaffold 10 module, build-logic, codegen khung, SPM binaryTarget, CI | 1 tuần | CI build Android + XCFramework + verifyResources |
| P2 | Shared: core, domain, data, SRS engine | 2.5 tuần | Login được, test vectors xanh, migration test xanh |
| P3 | Resources + Android design system | 1.5 tuần | Theme 5 accent, dark, vi/en |
| P4 | MVP Android (ViewModel shared + Compose) | 4 tuần | **Internal testing** |
| P5 | Luyện tập, Chuỗi nhớ, Battle, Thống kê, Push, Xu | 3 tuần | Ngang tính năng web |
| P6 | Hardening + phát hành Android | 2 tuần | **Google Play production** |
| P7 | iOS SwiftUI | 6–7 tuần | **App Store** |
| P8 | Outbox, widget… | liên tục | |
| B | Backend / web dependencies | song song | |

1 dev: ~4.5 tháng Android production, ~6 tháng cả iOS. Có dev iOS thứ hai: P7 bắt đầu sau P2 + P3-01..05.

---

## B. Phụ thuộc backend & web

| ID | Task | Cần cho | Done khi |
|---|---|---|---|
| [ ] B-01 | `POST/DELETE /notification/devices { platform, token, locale }` | P5-10, P7-16 | |
| [ ] B-02 | Gửi push qua FCM HTTP v1 (Android + iOS) song song Web Push, payload có `deeplink` | P5-10, P7-16 | |
| [ ] B-03 | `POST /auth/google` chấp nhận `aud` Android + iOS client ID | P4-03, P7-07 | |
| [ ] B-04 | **`POST /auth/apple`** (App Store Guideline 4.8) | P7-07 | **Blocker iOS** |
| [ ] B-05 | `GET /app/config` → `{ minVersion, latestVersion, maintenance }` | P6-06 | |
| [ ] B-06 | Bổ sung route thiếu vào `/api-json` (đặc biệt `GET /words`) | P2 | |
| [ ] B-07 | Web: `assetlinks.json` + `apple-app-site-association` | P5-09, P7-17 | |
| [ ] B-08 | Namespace `/battles` nhận token từ client native; xác nhận hỗ trợ transport **websocket-only** | P0-04 | |
| [ ] B-09 | Header `X-Client: android/x.y.z` / `ios/x.y.z` | P2-06 | |
| [ ] B-10 | Endpoint xoá tài khoản | P6-08, P7-20 | |
| [ ] B-11 | Hỗ trợ header `Idempotency-Key` cho submit review / add word | P8-02 | Gửi trùng không ghi 2 lần |
| [ ] B-12 | Trả lời: ngày học / streak có theo timezone người dùng không? Nếu có → trả `timezone` trong profile | P2-02 (ADR-005) | |

---

## P0 — ADR & spike (1.5 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P0-01 | ADR-001 kiến trúc + module graph | 0.5d | — | Đã review |
| [ ] P0-02 | Inventory web → bảng parity (màn, endpoint, event GA4, string namespace, consistency policy) | 1d | — | |
| [ ] P0-03 | **Spike bridge + lifecycle**: `LoginViewModel` commonMain → Compose (NavEntry scope) + SwiftUI (Router-owned store, `ViewModelHost`, `.task`); kiểm push/pop, đổi tab, sheet | 3d | — | `onCleared` đúng thời điểm, Instruments không leak, effect không phát lại |
| [ ] P0-04 | **Spike Socket.IO v4 trên Ktor WebSocket** (connect namespace + auth, emit/on, ack, ping, reconnect) với server thật; chạy Android + iOS | 2d | B-08 | Viết ADR-006: chọn shared hay fallback native |
| [ ] P0-05 | **Spike Room KMP trên iOS**: `BundledSQLiteDriver`, path qua FileManager, 1 DB/account, transaction, migration v1→v2 | 1d | — | Chạy trên thiết bị thật |
| [ ] P0-06 | ADR-002 (lifecycle), ADR-003 (persistence/consistency), ADR-004 (Xcode/export), ADR-005 (StudyDay) | 1d | P0-03, P0-05 | |
| [ ] P0-07 | Tài khoản Play Console, Apple Developer, Firebase (link GA4); chốt app id; min OS: Android 26 / iOS 17 | 0.5d | — | |
| [ ] P0-08 | Gửi B-01…B-12 cho backend có ngày cam kết | 0.25d | P0-02 | |

---

## P1 — Scaffold & CI (1 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P1-01 | Repo `memoraise-mobile`, `README`, `CLAUDE.md` (tóm tắt ADR), `.editorconfig`, `.gitignore` | 0.25d | P0-01 | |
| [ ] P1-02 | `libs.versions.toml`, configuration cache, build cache | 0.5d | P1-01 | |
| [ ] P1-03 | 5 convention plugin | 1d | P1-02 | Module mới = 1 dòng `plugins {}` |
| [ ] P1-04 | Khung 10 module shared + `android/*` + `androidApp`; dependency guard + Detekt rule cấm import sai tầng | 1d | P1-03 | Cố tình import sai → CI fail |
| [ ] P1-05 | `umbrella`: export chọn lọc, SKIE, `SharedFactory`/`startShared` rỗng, task `syncIosDebug`; `iosApp` + 5 Swift Package; scheme pre-action | 1d | P1-04 | App iOS rỗng chạy, chỉ qua binaryTarget |
| [ ] P1-06 | Khung `resources-codegen` + `verifyResources` (mỗi loại output 1 mẫu) | 1d | P1-03 | Chạy 2 lần → diff rỗng |
| [ ] P1-07 | Flavors `dev`/`prod`, secrets (`BuildConfig` / `.xcconfig`) | 0.5d | P1-05 | Không commit secret |
| [ ] P1-08 | Lint: ktlint/Spotless, Detekt, Android Lint, SwiftLint; API dump umbrella | 0.5d | P1-05 | |
| [ ] P1-09 | GitHub Actions: lint → verifyResources → shared tests (JVM + iOS sim) → `assembleDebug` → `xcodebuild` | 1d | P1-08 | Check bắt buộc trên PR |
| [ ] P1-10 | Signing Android + Fastlane `internal` | 0.5d | P0-07 | |

---

## P2 — Shared core, domain, data (2.5 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P2-01 | `core:common`: `AppResult`, `AppError`, dispatchers, `Clock`, Logger (Kermit), `UiText` | 0.5d | P1-04 | |
| [ ] P2-02 | `StudyDay` + `StudyDayPolicy` (UTC+7, đọc được timezone từ profile nếu B-12 có) | 0.5d | P2-01 | Test ranh giới 16:59/17:00 UTC |
| [ ] P2-03 | `core:model`: port type từ `src/types/index.ts` (không có `vietnamese`) | 1d | P2-01 | |
| [ ] P2-04 | `core:routing`: `AppRouteIntent`, `DeepLinkParser` | 0.5d | P2-03 | Test mọi dạng link của web |
| [ ] P2-05 | `domain`: repository interface + ports cho mọi feature | 1.5d | P2-03 | Không import Ktor/Room/DataStore |
| [ ] P2-06 | `data:network`: DTO `Backend*`, Ktor, `ApiError` đúng `client.ts`, AuthPlugin (401 → `SessionExpired`), header `X-Client` | 2.5d | P2-05 | MockEngine phủ mọi nhánh envelope |
| [ ] P2-07 | `data:datastore`: 3 store; `data` impl `SecureStore` port qua expect (Keystore+Tink) / Swift (Keychain) | 1.5d | P2-05 | |
| [ ] P2-08 | `data:database`: entity, DAO, `DatabaseFactory` (1 file/account), schema export, migration test khung | 2d | P0-05 | |
| [ ] P2-09 | `domain/review` SRS engine: `SrsCalculator` (SM-2), `RunBuilder` (20), `QueueCounter`, `SrsStateNormalizer`, `DueDay`, growth | 1.5d | P2-03 | Test vectors pass |
| [ ] P2-10 | Script trong web repo xuất test vectors JSON (SM-2, nextRun, envelope, các shape `GET /words`, deep link) | 0.5d | — | Parity web ↔ mobile tự động |
| [ ] P2-11 | Mapper: `mapBackendWordToWord`, `mapBackendDefinitionsToMeanings`, `splitListRow`, `normalizePos`/`expandPos` | 1.5d | P2-06 | |
| [ ] P2-12 | Repo Auth (login, register, google, apple, forgot/reset, verify, profile, đổi tên/mật khẩu lưu token mới) | 1d | P2-06, P2-07 | |
| [ ] P2-13 | Repo Vocabulary: cache-first, invalidate khi thêm, update/delete definition, favorites, search không cache, export paging | 2.5d | P2-08, P2-11 | Hành vi khớp mục "Kho từ" của web |
| [ ] P2-14 | Repo Review + `SubmitReviewUseCase` (optimistic → submit → overwrite → patch trong transaction) | 1d | P2-09, P2-13 | |
| [ ] P2-15 | Repo Stats, Progress, Settings, Wallet, Starter, Category, Practice, Chain | 2.5d | P2-06 | |
| [ ] P2-16 | Koin modules + `umbrella` `startShared`/`SharedFactory` thật | 0.5d | P2-12..15 | Swift khởi động được với port giả |

---

## P3 — Resources + Android design system (1.5 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P3-01 | Port `src/i18n/messages/*.ts` (20 namespace) → `resources/i18n/*.json` (ICU) | 1.5d | — | |
| [ ] P3-02 | Codegen strings đầy đủ (Android XML + plurals, `UiTextKey`, xcstrings + `L10n.swift`) | 1d | P1-06, P3-01 | verifyResources xanh |
| [ ] P3-03 | Tokens từ `tailwind.config.ts` + `globals.css` → JSON → Kotlin + Swift | 1d | P1-06 | Kiểm contrast trên CI |
| [ ] P3-04 | `icons.json` (Material ↔ SF Symbol), fonts có subset tiếng Việt, scenes, icon thương hiệu | 0.5d | — | |
| [ ] P3-05 | Locale: theo hệ thống (vi nếu có bất kỳ ngôn ngữ vi) + override trong app | 0.5d | P3-02 | |
| [ ] P3-06 | Android `MemoraiseTheme` (Material 3, accent, light/dark) | 1d | P3-03 | |
| [ ] P3-07 | Android `GlassSurface` + backdrop (Haze), fallback solid | 1d | P3-06 | |
| [ ] P3-08 | Android components (Button, Card, Chip, BottomSheet, Dialog, TextField, TopBar, BottomNav, Spinner, Toast) | 2d | P3-06 | Preview + Roborazzi |

---

## P4 — MVP Android (4 tuần)

Mỗi task = **ViewModel ở `shared/presentation`** (theo hợp đồng mục 3, có test Turbine) **+ màn Compose**.

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P4-01 | App shell: Navigation 3, `AndroidNavigator` (effect ngữ nghĩa + `AppRouteIntent` → route), auth gate, `SessionExpired`, scope ViewModel theo NavEntry | 1.5d | P2-16, P3-08 | |
| [ ] P4-02 | Ports Android: TTS, AudioPlayer (Media3), Haptics, SoundFx, Analytics (Firebase), FilePicker | 1d | P2-16 | |
| [ ] P4-03 | Auth + Google (Credential Manager) | 3d | P4-01, B-03 | |
| [ ] P4-04 | Onboarding: Study Aim → Start Learning → `addStarterTopic` | 2.5d | P4-03 | Event funnel đúng web |
| [ ] P4-05 | Home: nút học chính, split mới/ôn, counters, Suggested Words | 2d | P2-14, P2-15 | |
| [ ] P4-06 | Review run: flashcard ≤20, flip, rate 0–5, audio, first-run hints + result | 3.5d | P4-05, P4-02 | |
| [ ] P4-07 | Add word + Datamuse/dictionaryapi + fallback; `isNetworkError` vs lỗi server | 2.5d | P2-13 | |
| [ ] P4-08 | Import/Export Excel/CSV: parser + writer ở shared, picker/share native | 2.5d | P4-07 | File web ↔ app đọc được của nhau |
| [ ] P4-09 | Library: paging, search, chip, filter, refresh, offline banner | 3d | P2-13 | |
| [ ] P4-10 | Word detail + sửa/xoá nghĩa, xoá từ, chọn nhiều | 2.5d | P4-09 | |
| [ ] P4-11 | Profile + Settings (sign-out xoá DB account) | 2.5d | P3-05 | |
| [ ] P4-12 | Crashlytics + bản internal đầu tiên | 0.5d | P1-10 | 5–10 tester |

---

## P5 — Ngang tính năng web trên Android (3 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P5-01 | Practice menu + sitting (mọi mode, 409/410/422, round bonus, ẩn từ đang due) | 3.5d | P4-01 | Không chấm local |
| [ ] P5-02 | Chuỗi nhớ (tạo bằng AI từ tap, sắp xếp, điền link ẩn, `/practised`, gợi ý từ mới → addWord) | 3.5d | P5-01 | |
| [ ] P5-03 | Battle: transport theo ADR-006 + logic phòng ở `domain/battle` (reconnect giữ room cuối) + màn | 4.5d | P0-04 | |
| [ ] P5-04 | Stats (heatmap, cards, leaderboard, Growth ẩn bằng flag) + Wallet | 2.5d | P2-15 | |
| [ ] P5-05 | App Links (`DeepLinkParser` shared) | 1d | B-07 | |
| [ ] P5-06 | Push FCM: token, channel, deeplink | 1.5d | B-01, B-02 | |
| [ ] P5-07 | Notification prompt (`ShouldAskNotificationUseCase` ở shared) + `POST_NOTIFICATIONS` + dòng "Bật nhắc" | 1d | P5-06 | Event `notification_*` |
| [ ] P5-08 | Parity pass với P0-02 | 1d | tất cả trên | |

---

## P6 — Hardening & phát hành Android (2 tuần)

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P6-01 | Coverage ≥ 80% `domain`, `data`, `presentation`; migration test mọi version | 2d | P5 | |
| [ ] P6-02 | Roborazzi màn chính (light/dark, vi/en) | 1d | P5 | |
| [ ] P6-03 | Maestro E2E flow chính + sign-out → sign-in account khác không thấy dữ liệu cũ | 1d | P5 | |
| [ ] P6-04 | Baseline/Startup Profile, R8 full mode, cold start < 1.5s | 1.5d | P5 | |
| [ ] P6-05 | Accessibility (TalkBack, 48dp, font 200%) | 1d | P5 | |
| [ ] P6-06 | Force update `/app/config` + In-App Updates | 0.5d | B-05 | |
| [ ] P6-07 | Bảo mật: Auto Backup rules, network security config, không log token, R8 rules | 0.5d | — | |
| [ ] P6-08 | Data safety, privacy, xoá tài khoản | 0.5d | B-10 | |
| [ ] P6-09 | Store listing vi/en | 1d | P6-02 | |
| [ ] P6-10 | Closed testing ≥ 12 tester × 14 ngày → staged rollout | — | P6-01..09 | Crash-free ≥ 99.5% |

---

## P7 — iOS SwiftUI (6–7 tuần)

ViewModel đã có; thiếu gì → sửa ở shared kèm test, không vá bên Swift.

| ID | Task | Est | Dep | Done khi |
|---|---|---|---|---|
| [ ] P7-01 | `SharedBridge`: `ViewModelHost`, `ViewModelStore` theo route/tab, `UiText` → `L10n`, test lifecycle (ADR-002) | 2d | P0-03 | Test XCTest mục 4 xanh |
| [ ] P7-02 | `PlatformServices` Swift: TTS, AVPlayer, Haptics, SoundFx, Keychain, Analytics, Share, DocumentPicker; `startShared` | 2d | P7-01 | |
| [ ] P7-03 | `DesignSystem`: tokens, fonts, `GlassSurface` (`.glassEffect` iOS 26 / material iOS 17–25), backdrop | 2d | P3-03 | |
| [ ] P7-04 | Components SwiftUI (Button, Card, Chip, Sheet, TextField, Toast, Flashcard, StatusPill, DueLabel, EmptyState) | 2d | P7-03 | Snapshot test |
| [ ] P7-05 | Router: `TabView` + `NavigationStack(path:)`, clear store khi entry rời path, effect ngữ nghĩa + `AppRouteIntent` → destination | 1.5d | P7-01 | |
| [ ] P7-06 | Battle transport iOS (chỉ khi ADR-006 chọn fallback native) | 1d | P0-04 | |
| [ ] P7-07 | Auth + Google + **Sign in with Apple** | 3d | P7-05, B-03, B-04 | |
| [ ] P7-08 | Onboarding | 2d | P7-07 | |
| [ ] P7-09 | Home + Review run | 3.5d | P7-04 | |
| [ ] P7-10 | Add word + import/export | 3d | P7-04 | |
| [ ] P7-11 | Library + Word detail + chọn nhiều | 4d | P7-04 | |
| [ ] P7-12 | Profile + Settings | 2.5d | P7-04 | |
| [ ] P7-13 | Practice + Chuỗi nhớ | 4d | P7-04 | |
| [ ] P7-14 | Battle UI | 2.5d | P7-04 | |
| [ ] P7-15 | Stats + Wallet | 2d | P7-04 | |
| [ ] P7-16 | Push APNs qua FCM; luật prompt iOS (hỏi khi mở/đăng nhập, không ngay sau sign-up) | 1.5d | B-01, B-02 | |
| [ ] P7-17 | Universal Links + `memoraise://` | 0.5d | B-07 | |
| [ ] P7-18 | Test: snapshot màn chính, Maestro iOS, kiểm không backup DB/Keychain | 2d | P7-07..17 | |
| [ ] P7-19 | Accessibility: VoiceOver, Dynamic Type, Reduce Transparency | 1d | P7-07..15 | |
| [ ] P7-20 | App Store: Privacy Nutrition Label, xoá tài khoản, TestFlight → review → release | 2d | P7-18, B-10 | |

---

## P8 — Sau launch

- [ ] P8-01 Widget "N từ cần ôn hôm nay" (Glance / WidgetKit)
- [ ] P8-02 `sync_outbox` + worker (WorkManager / BGTaskScheduler) cho review và thêm từ khi mất mạng — cần B-11
- [ ] P8-03 Bật Growth chart khi backend có lịch sử theo ngày
- [ ] P8-04 App Shortcuts / Quick Actions
- [ ] P8-05 Tablet / iPad layout
- [ ] P8-06 Web dùng chung `resources/i18n/*.json` → một nguồn strings cho cả 3 nền tảng
- [ ] P8-07 Tách thêm Gradle module theo feature nếu build time > ngưỡng

---

## Rủi ro chính

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Lifecycle ViewModel trên SwiftUI sai | Leak, effect mất/lặp, state cũ | ADR-002, spike P0-03, test XCTest P7-01 |
| Socket.IO tự viết trên Ktor thiếu tính năng | Battle chập chờn | Spike P0-04 với server thật; fallback native sau `BattleTransport` |
| API Swift phình to, framework nặng | Build iOS chậm, coupling | Export chọn lọc, `SharedFactory`, API dump trên CI |
| Lệch logic web ↔ mobile | Dữ liệu sai giữa thiết bị | Test vectors từ web (P2-10) |
| Lệch strings/tokens Android ↔ iOS | UI 2 bên khác nhau | Một nguồn `resources/` + `verifyResources` |
| Dữ liệu account cũ lộ sang account mới | Lỗi bảo mật | 1 DB/account, xoá khi sign-out, test E2E P6-03 |
| Backend chưa có push native / Apple sign-in | Mất nhắc ôn / App Store từ chối | B-01, B-02, B-04 yêu cầu từ P0 |
| Viết UI 2 lần | iOS tốn 6–7 tuần | ViewModel test kỹ ở shared; dev iOS thứ hai chạy song song |
