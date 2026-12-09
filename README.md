# Học Vui – Web (React + Vite + TypeScript)

Giao diện môn **Quản trị kho hàng và tồn kho** (Warehouse Cinematic V3) dựng trên Base Layout dùng chung cho mọi môn.
Thư mục gói tài nguyên chưa có source website nào, nên đây là một project React mới, tách lớp API để nối vào backend thật.

## Chạy
```bash
cd web
npm install
npm run dev        # tự copy ../assets -> public/assets và kiểm tra 50 path trong manifest
npm run build      # tsc + vite build -> dist/
npm test           # vitest: theme engine, validate, cửa hàng, Admin nháp/xuất bản
```
- Không có `VITE_API_BASE_URL` → chạy **mock API** trong trình duyệt (localStorage). Xoá key `hocvui.mock.v1` để reset.
- Có `VITE_API_BASE_URL=https://api.example.com` → gọi backend thật (`src/api/http.ts`).
- Gói asset nằm chỗ khác: `ASSET_PACK_DIR=/duong/dan npm run assets`.

## Kiến trúc
| Lớp | File |
|---|---|
| Base Layout (sidebar, header, drawer mobile) | `src/layout/AppShell.tsx`, `Sidebar.tsx`, `Header.tsx` |
| Theme Pack (token + asset map) | `src/theme/themePacks.ts` |
| Resolver: subject override > theme > default | `src/theme/resolveTheme.ts` |
| Validation allowlist (màu hex, asset trong manifest, không nhận HTML/JS/URL) | `src/theme/validate.ts` |
| Subject config + Feature flags | `Subject.features` trong `src/api/types.ts` |
| Renderer dashboard dùng chung (user + admin preview) | `src/dashboard/DashboardView.tsx` |
| Admin cấu hình giao diện (chọn theme, ghi đè, preview desktop/mobile, xác nhận xuất bản, lịch sử phiên bản) | `src/admin/ThemeAdminPage.tsx` – route `/admin/giao-dien` |
| Cửa hàng (xác nhận, Idempotency-Key chống trừ xu trùng) | `src/pages/ShopPage.tsx` |

Responsive dùng **container queries** trên `.shell-root`, nên khung preview mobile 390px trong Admin render đúng layout mobile bằng cùng component.

## Hợp đồng API cần backend triển khai
```
GET  /me
GET  /subjects                               -> Subject[] (kèm features, modules)
GET  /subjects/:id/dashboard                 -> Dashboard (xu, điểm, quy đổi, streak, bài học, BXH, nhiệm vụ, huy hiệu, hoạt động, shop preview)
GET  /subjects/:id/shop
POST /subjects/:id/shop/:gameId/purchase     header Idempotency-Key; server kiểm số dư, trừ xu trong transaction
GET  /subjects/:id/theme                     bản đã xuất bản, 404 nếu chưa có -> client fallback default
GET  /admin/subjects/:id/theme/versions      chỉ Admin
PUT  /admin/subjects/:id/theme               chỉ Admin; server chạy lại logic validate.ts, tăng version
```
Bảng đề xuất: `subject_theme_configs(id, subject_id, theme_id NULL, override JSONB, version INT, published_at, published_by)` – mỗi lần xuất bản thêm một dòng, bản mới nhất là bản áp dụng.

## Mapping asset
Theo `theme.example.json`; xem `WAREHOUSE_CINEMATIC_V3` trong `src/theme/themePacks.ts`.
Bài học ánh xạ qua `lesson.iconKey` (inbound, outbound, stocktake, sku, racking, safety, tracking, transport); trò chơi qua `game.iconKey`; huy hiệu qua `badge.iconKey`.
Thiếu icon → dùng icon thư viện (lucide), không vỡ layout.

## Thêm theme cho môn mới
1. Copy ảnh vào gói `assets/...` và thêm vào `assets-manifest.json` (để vào allowlist).
2. Thêm một `ThemePack` vào `THEME_PACKS` trong `src/theme/themePacks.ts` (tokens + assets, các key `lessons/games/badges` theo `iconKey` mà backend trả về).
3. Vào `/admin/giao-dien`, chọn môn → chọn theme → xem preview → **Lưu & xuất bản**.
Không cần sửa component. Môn chưa gán theme tự dùng default.

## Hạn chế / chưa có
- Chưa có backend thật: số liệu trong mock chỉ để minh hoạ. Mock user có role `admin` để mở trang cấu hình.
- Training / Testing / Thi thử / Câu sai / Lịch sử và code trò chơi không nằm trong gói: bài học và nút “Chơi ngay” dẫn tới `lesson.href` / `game.playHref` do backend trả; trong mock các route này hiện trang “Module chưa được nối”. Module có sẵn có thể khai báo qua `Subject.modules` để hiện trên sidebar.
- Các trang “Xem tất cả” nhiệm vụ/huy hiệu/hoạt động/BXH chưa có nên không hiện link.
- Kiểm quyền Admin và validation ở mock chỉ mô phỏng; backend bắt buộc làm lại ở server.

## Theme IC3 Spark Cinematic (`ic3-spark-cinematic`)
Tích hợp gói `D:\GV\Project\hoc-vui-ic3-cinematic-assets` vào cùng Base Layout, không tạo dashboard riêng.

- **Gói asset nhiều nguồn**: `scripts/asset-packs.json` khai báo các gói. Gói warehouse giữ đường dẫn cũ `assets/...` (cấu hình đã lưu không vỡ); gói IC3 copy vào `public/ic3-spark/assets/...` vì trùng tên file (coins.png, clock.png, cat-laptop.png...). Chỉ copy file có trong manifest, không copy `reference/`. Đổi vị trí gói: `set IC3_ASSET_PACK_DIR=D:\duong\dan` rồi `npm run assets`.
- **Theme pack**: `IC3_SPARK_CINEMATIC` trong `src/theme/themePacks.ts` (tokens theo `theme.example.json`; bảng ánh xạ ảnh theo PROMPT_CODEX mục 3).
- **Icon bài học** theo `lesson.iconKey`: `computer-basics`, `word-processing`, `spreadsheets`, `presentations`, `internet-safety`. Key khác -> `icons/stats/book.png`. Không theo thứ tự bài, không giới hạn số bài.
- **Trò chơi** theo `game.iconKey`: `puzzle`, `memory`, `avatar-unlock`, `wheel`. Chỉ hiện mục backend trả về. Mock **không** đưa Vòng quay vào danh mục (chờ duyệt cơ chế thưởng miễn phí).
- **Huy hiệu** theo `badge.iconKey`: `streak`, `effort`, `excellent`, `coin-collector`.
- **Level**: `Subject.levelLabel` (vd. "Level 1") hiện thành chip cạnh tên môn; không hard-code số level.
- Dashboard chỉ preview tối đa 4 vật phẩm; danh mục đầy đủ ở `/cua-hang`.

### Gán theme cho IC3 Spark Level 1/2/3
1. `/admin/giao-dien` -> chọn môn (ví dụ "Tin học quốc tế IC3 Spark – Level 1").
2. Theme pack: **IC3 Spark – 3D Realistic Cinematic** -> xem preview Desktop/Mobile -> **Lưu & xuất bản** -> xác nhận.
3. Lặp lại cho Level 2, 3. Môn Logistics giữ `warehouse-cinematic-v3`. Môn chưa gán (mock: "Toán tư duy") dùng default.
Rollback: mở "Lịch sử phiên bản" -> "Nạp vào nháp" -> xuất bản lại. Theme bị gỡ khỏi registry -> tự fallback default.

Mock đã seed sẵn IC3 Level 1/2/3 = IC3 theme, kho = Warehouse (key localStorage `hocvui.mock.v2`).

### Chưa có trong hệ thống (không giả lập)
Thông báo (chuông), các mục sidebar Bài tập / Kiểm tra / Kho xu / Trò chơi / Thống kê / Cài đặt (chỉ hiện khi backend khai báo `Subject.modules`), trang "Xem tất cả" nhiệm vụ/huy hiệu/hoạt động/BXH, code trò chơi, backend thật.

## Cửa hàng đổi xu – Shop Cinematic (`hoc-vui-shop-cinematic`)
Tích hợp gói `D:\GV\Project\hoc-vui-shop-cinematic-assets` thành module Cửa hàng dùng chung mọi môn (route `/cua-hang`, menu "Cửa hàng" tự highlight).

- **Asset**: thêm gói vào `scripts/asset-packs.json`, copy vào `public/shop-cinematic/assets/...` (chỉ file có trong manifest, không copy `reference/`). Đổi vị trí gói: `set SHOP_ASSET_PACK_DIR=D:\duong\dan`.
- **Theme Cửa hàng**: `src/shop/shopThemes.ts` (`SHOP_THEME_PACKS`). Gán theo môn bằng trường `shopThemeId` trong cấu hình theme môn. Chỉ áp dụng trong trang Cửa hàng (nền, token, mascot sidebar); theme IC3/Logistics ở các trang khác không đổi. Môn không gán -> Cửa hàng dùng theme của môn, ảnh thiếu -> icon thư viện.
- **Component** (`src/shop/`): `ShopView` (renderer dùng chung học viên + admin preview), `ShopHeader`, `WalletBanner`, `CategoryTabs`, `ProductCard`, `PromoCard`, `BundleOffer`, `RedeemDialog` (chi tiết + xác nhận), `OwnedItems`, `WalletTransactionHistory`. Trang: `src/pages/ShopPage.tsx`.
- **Admin** `/admin/giao-dien`: chọn "Giao diện Cửa hàng" theo môn, xem trước tab **Cửa hàng** Desktop/Mobile, xuất bản cùng phiên bản theme (có lịch sử + rollback).

### API mới (backend cần triển khai)
```
GET  /subjects/:id/shop/catalog          -> { categories[], items[], offers[] }  (giá, status, durationDays, owned, expiresAt, playHref)
POST /subjects/:id/shop/redeem           header Idempotency-Key; body { kind: 'item'|'offer', id, expectedPriceCoins }
                                         -> { ok, coins, message, transactionId, expiresAt }
                                         lỗi JSON { code, message }: insufficient_coins(402) price_changed(409) already_owned(409)
                                         not_available(409) shop_disabled(403) not_found(404) idempotency_conflict(422)
GET  /subjects/:id/wallet/transactions   -> WalletTransaction[] (mới nhất trước)
```
Server bắt buộc: xác thực user; lấy giá/trạng thái/phạm vi môn từ DB (không tin client, `expectedPriceCoins` chỉ để báo giá đổi);
`SELECT ... FOR UPDATE` dòng ví; trừ xu + cấp entitlement + ghi ledger trong **một transaction**; unique (user_id, idempotency_key); không cho số dư âm; kiểm entitlement khi mở game/vật phẩm.
Bảng đề xuất: `shop_items`, `shop_offers(+offer_items)`, `shop_item_subjects`, `user_entitlements(user_id, ref_type, ref_id, expires_at, source_tx)`, `wallet_ledger(id, user_id, amount, balance_after, ref, idempotency_key UNIQUE, created_at)`. Migration chỉ thêm bảng/cột (rollback = drop bảng mới), không động vào điểm/kết quả Training/Testing/Thi thử.

### Quy tắc nội dung
- Vòng quay: mock để **Sắp ra mắt**, không cho dùng xu đổi lượt quay ngẫu nhiên (chờ cơ chế nhận thưởng miễn phí/xác định).
- Thẻ tăng lực: `usageNote` ghi rõ chỉ dùng trong luyện tập, không dùng cho thi chính thức/thi thử/xếp hạng.
- Gói ưu đãi, nhãn Hot/Mới/giảm giá chỉ hiện khi dữ liệu có.

### Chưa có
Catalog Manager (Admin sửa giá/category/status/thời hạn theo môn, audit log) – cần API admin backend; code trò chơi thật (`playHref` trỏ module trò chơi của hệ thống chính, mock hiện trang "Module chưa được nối"); chuông thông báo.

## Admin – Cấu hình giao diện theo môn học (gói `hoc-vui-admin-cinematic-assets`)
Route: `/admin/giao-dien` (`?mon=<subjectId>`), `/admin/goi-chu-de`. Khu `/admin/*` có khung riêng (`src/admin/AdminLayout.tsx`, `admin.css`), skin Admin không áp lên trang học sinh.

- **Asset**: gói thứ 4 trong `scripts/asset-packs.json` -> `public/admin-cinematic/assets/...` (manifest dạng object cũng được `copy-assets.mjs` đọc). Không copy `reference/`. Đổi vị trí gói: `set ADMIN_ASSET_PACK_DIR=D:\duong\dan`. **Thêm/đổi asset xong phải chạy lại `npm run dev`** (predev mới copy).
- **Bố cục 4 vùng** (≥1280px): `AdminSidebar` (thu gọn được, mascot cat-clipboard khi đủ chiều cao) · `SubjectListPanel` (tìm kiếm, lọc ngành/trạng thái, công tắc giao diện tùy chỉnh, menu, nhân bản) · `SubjectConfigWorkspace` (6 tab: Tổng quan, Màu sắc & Chủ đề, Banner & Background, Biểu tượng & Minh họa, Bố cục & Tính năng, Xem trước học sinh) · `QuickSettingsPanel` (bảng màu, mascot, nền, module, mật độ, thiết bị). Thanh thao tác: Khôi phục mặc định, Hủy, Lưu bản nháp, Xem trước, Lưu & áp dụng. 1024–1279: sidebar icon, Thiết lập nhanh thành drawer. <1024: sidebar + danh sách môn thành drawer, thanh lưu dính đáy. <768: lưới theme 1 cột.
- **Theme engine** = Base Layout (`student-default`) + Theme Pack + Subject Override + Feature Flags. Ưu tiên: default < theme < override môn, chỉ khi `customEnabled !== false`. Tắt tùy chỉnh không xoá cấu hình.
- **4 theme pack mới** (key ổn định, đăng ký idempotent qua `registerThemePacks`): `modern-warehouse`, `smart-warehouse`, `supply-chain`, `inventory-analytics` (`LOGISTICS_CINEMATIC_PACKS` trong `themePacks.ts`). Icon bài học/trò chơi/huy hiệu dùng lại bộ Warehouse V3. Không tự gán cho môn nào (không ghi đè cấu hình đã có).
- **Feature flag** (`src/theme/features.ts`, registry): pointsToCoins, leaderboard, shop, contests, trainingTesting, practiceCalendar. Chỉ TẮT được module đã có (`Subject.features` / `Subject.modules`); module môn chưa có hiện khoá. Tắt -> menu/widget ẩn, bố cục reflow. Mock backend chặn Cửa hàng (`403 shop_disabled`) khi flag tắt.
- **Mật độ**: `comfortable | balanced | compact` -> `data-density` trên `.shell-root`.
- **Icon môn**: `src/theme/subjectIcons.ts` theo khoá (`Subject.iconKey` hoặc `subjectIcon` trong cấu hình), khoá lạ -> other.
- **Live Preview**: cùng `AppShell` + `DashboardView`/`ShopView` của học sinh, dữ liệu minh họa (`previewSample.ts`), khung `inert`, không gọi API. Desktop 1440 / Tablet 768 / Mobile 390, so sánh bản đang áp dụng, toàn màn hình.

### API Admin mới (backend cần làm; mock đã mô phỏng)
```
GET    /admin/theme/subjects                 -> [{ subjectId, published, draft }]
GET    /admin/subjects/:id/theme/state       -> { subjectId, published, draft }
PUT    /admin/subjects/:id/theme/draft       { config, expectedRevision }  409 draft_conflict
DELETE /admin/subjects/:id/theme/draft
PUT    /admin/subjects/:id/theme             header If-Match: "v<version>"  409 version_conflict; xoá nháp sau khi xuất bản
POST   /admin/subjects/:id/theme/rollback    { toVersion, expectedVersion } -> tạo version MỚI từ snapshot
POST   /admin/subjects/:id/theme/clone       { targets[] } -> chỉ ghi bản nháp môn đích, không copy dữ liệu học tập
```
Migration đề xuất (chỉ thêm bảng, không đụng dữ liệu học tập; rollback = drop bảng mới):
`ui_theme_packs(key UNIQUE, name, payload JSONB)` – seed `INSERT ... ON CONFLICT (key) DO NOTHING`;
`ui_assets(id, path UNIQUE, kind, width, height, mime, sha256, uploaded_by)`;
`subject_ui_configs(subject_id FK UNIQUE, draft JSONB, draft_revision, published JSONB, published_version, updated_by, updated_at)`;
`subject_ui_config_versions(subject_id FK, version, snapshot JSONB, actor, created_at, note, UNIQUE(subject_id, version))`; audit log chỉ thêm.
Server: kiểm quyền admin, chạy lại logic `validate.ts` (hex, allowlist asset theo vị trí, registry feature, không HTML/JS/URL ngoài, không `..`), publish trong transaction + so `published_version`, invalidate cache theme môn; học sinh chỉ đọc `published`. Upload: kiểm MIME + magic bytes (PNG/WebP/JPEG), giới hạn dung lượng, không nhận SVG nếu chưa sanitize.

### Chưa làm / giới hạn
- Không có backend thật: lưu nháp, xuất bản, rollback, nhân bản, audit chạy trên mock (localStorage `hocvui.mock.v2`).
- Upload ảnh: nút có sẵn nhưng khoá (cần API upload). Hiện chọn ảnh từ thư viện manifest.
- "Thêm môn học" khoá: hệ thống chưa có luồng tạo môn. Môn mới từ backend tự hiện với giao diện mặc định.
- Cuộc thi / Training & Testing / Lịch luyện tập: chỉ bật được khi môn có module tương ứng trong `Subject.modules` (mock chưa có).
- Cảnh báo rời trang: `beforeunload` + hộp thoại khi đổi môn; chưa chặn chuyển route nội bộ khác (BrowserRouter không có `useBlocker`).
- Các nhóm menu Admin trong ảnh tham chiếu (nội dung, người dùng, đề thi, thống kê, cài đặt) không hiện vì hệ thống chưa có.

## Trang Khóa học cấp ngành – Logistics Course Cinematic (gói `hoc-vui-logistics-course-assets`)

Quan hệ dữ liệu: **ngành → môn → bài học → lượt luyện tập/kiểm tra**. `Subject.programId` gắn môn vào ngành, `Subject.assetKey` chọn bộ ảnh (cover + icon cùng stem), không dùng tên/ID môn.

- Route học sinh: `/khoa-hoc` (chuyển tới ngành của môn đang chọn; môn chưa thuộc ngành giữ trang danh sách bài cũ), `/khoa-hoc/:programId`, tab là route thật: `/lo-trinh`, `/du-an-thuc-hanh`, `/danh-gia-chung-nhan`, `/tai-lieu`.
- Route Admin: `/admin/khoa-hoc?nganh=<programId>` (Quản lý môn học > Giao diện Khóa học).
- Code: `src/program/` (types, `programThemes.ts` registry theme ngành, `resolveProgramTheme.ts` fallback, `validateProgramTheme.ts`, `overview.ts` quy tắc tiến độ, component `ProgramCourseView`, `ProgramHero`, `ProgramStats`, `SubjectCardGrid`, `ProgramSide`), `src/pages/ProgramCoursePage.tsx`, `src/admin/program-theme/`.
- Gói ảnh copy vào `public/logistics-course/assets/...` (prefix `logistics-course`, biến môi trường `LOGISTICS_COURSE_ASSET_PACK_DIR`). Asset được copy khi `npm run dev`/`npm run build` khởi động → thêm ảnh xong phải chạy lại dev server.

### Quy tắc số liệu (server tính, mock dùng lại `buildProgramOverview`)
- Tiến độ ngành = tổng bài `done` / tổng bài của các môn học sinh được học (không lấy trung bình % môn). Mẫu số 0 → 0% + empty state.
- Môn hoàn thành = mọi bài `done`. Số môn hoàn thành hiển thị riêng với % bài.
- Tiếp tục học: môn mở đầu tiên có bài đang học dở; không có thì bài chưa học đầu tiên theo thứ tự dữ liệu.
- Thống kê thực hành / kiểm tra / dự án, thời gian học: chỉ hiện khi backend trả số (mock chưa có → ẩn).
- Nhiệm vụ: chỉ hiển thị trạng thái từ service nhiệm vụ; không có nút nhận thưởng ở client (thưởng cấp phía server, idempotent).
- Chứng nhận: `status = not_available` → hiện nhãn "Minh họa · hệ thống chưa phát hành chứng nhận". Không phát hành chứng chỉ nghề nghiệp.
- Module: backend báo `supported`; Admin chỉ tắt được. Chưa hỗ trợ → tab ghi "Chưa hỗ trợ"; Admin tắt → ẩn.

### API mới (backend cần làm; mock đã mô phỏng)
| Method | Path | Ghi chú |
|---|---|---|
| GET | `/programs` | ngành người dùng được xem |
| GET | `/programs/:id/overview` | môn + tiến độ của CHÍNH người dùng (kiểm quyền ngành/môn, 1 truy vấn gộp bài theo danh sách môn – tránh N+1) |
| GET | `/programs/:id/theme` | theme ngành đã xuất bản (404 = mặc định) |
| GET | `/admin/programs/:id/theme/state` | `{ published, draft }` |
| GET | `/admin/programs/:id/subjects` | môn của ngành |
| PUT | `/admin/programs/:id/theme/draft` | `{ config, expectedRevision }`, 409 `draft_conflict` |
| DELETE | `/admin/programs/:id/theme/draft` | |
| PUT | `/admin/programs/:id/theme` | xuất bản, `If-Match: "v<version>"`, 409 `version_conflict`, 422 `invalid_config` |
| GET | `/admin/programs/:id/theme/versions` | lịch sử |
| POST | `/admin/programs/:id/theme/rollback` | tạo phiên bản mới từ snapshot |

Bảng gợi ý (migration không phá huỷ): `programs(id, slug, name, description, status)`, thêm cột nullable `subjects.program_id`, `subjects.asset_key`; `program_ui_configs(program_id, version, config_json, published_at, published_by)`, `program_ui_drafts(program_id, revision, base_version, config_json, saved_at, saved_by)`. Server validate bằng bản port của `validateProgramThemeConfig` (chỉ màu hex, asset trong manifest, vị trí "x% y%", khoá registry).

### Thêm ngành / môn / ảnh
- Ngành mới: tạo bản ghi `programs`, gán `program_id` cho môn (qua Admin/dữ liệu). Không sửa component.
- Môn mới trong ngành Logistics: đặt `asset_key` (vd. `demand-forecasting`) hoặc chọn "Bộ ảnh" trong Admin.
- Theme ngành mới: thêm pack vào `src/program/programThemes.ts` (+ gói asset vào `scripts/asset-packs.json`), rồi chọn trong Admin.
- Thiếu file ảnh: thẻ dùng placeholder CSS, console báo `[khoa-hoc] Ảnh ...`.

## Trang chủ cấp ngành – Logistics Home Cinematic (gói `hoc-vui-logistics-home-assets`)

Trang chủ của **ngành** (khác trang Khóa học = danh sách môn, và trang môn `/` = toàn bộ bài + Training/Testing). Bố cục theo `reference/dashboard-reference.png`: banner ngành (dùng chung component `ProgramHero` với trang Khóa học: cùng ảnh, lớp xanh, nhãn, chuông + đồng hồ; không logo ngành, không ô chọn ngành), 5 KPI, cột chính (bài học → Điểm → Xu + Nhiệm vụ ngày → Cửa hàng trò chơi), cột phải (BXH tuần, Thành tích & Huy hiệu, Hoạt động gần đây).

- **Route**: `/nganh/:programId` (`/nganh` → ngành của môn đang chọn). Môn đang chọn phải thuộc ngành; nếu không, tự chọn môn mở đầu tiên theo thứ tự Admin. Đổi môn ngay trên thẻ Bài học (dùng chung `setSubjectId`). Ngành không có môn khả dụng → empty state, không mượn số liệu môn khác.
- **Menu "Trang chủ"**: khi ngành của môn đang chọn đã **bật Trang chủ ngành** (Admin), menu mở `/nganh/:programId`; nếu chưa bật, giữ `/` như cũ. Trang môn `/` vẫn vào được qua "Xem tất cả bài học" hoặc Khóa học → Vào học. "Trang chủ" sáng ở cả `/` và `/nganh/*`.
- **Asset**: gói thứ 6 trong `scripts/asset-packs.json` → `public/logistics-home/assets/...` (prefix `logistics-home`, biến `LOGISTICS_HOME_ASSET_PACK_DIR`). Chỉ copy file trong manifest, không copy `reference/`. **Thêm/đổi ảnh xong phải chạy lại `npm run dev`.**
- **Theme `logistics-home-cinematic`** (scope `program-home`): `src/program/home/homeThemes.ts`. Token theo PROMPT (primary #174C2D … background #E4F0ED → `surface`). Ánh xạ icon theo khoá backend: bài học `lesson.iconKey` (inbound, outbound, stocktake, sku, racking, safety, tracking, transport; khoá lạ → `icons/common/book.png`), KPI (coins, points, exchange, streak, clock), huy hiệu `badge.iconKey` (warehouse-expert, transport-efficient, smart-supply-chain, safety-compliance), trò chơi `game.iconKey` (puzzle, wheel, memory, avatar-unlock). Khoá không có trong pack → dùng ảnh của theme môn (Warehouse V3…), thiếu nữa → icon lucide.
- **Ưu tiên**: theme môn (mặc định) < theme pack program-home < ghi đè ảnh của Admin. Chỉ áp trong `/nganh/*` (`applyHomeTheme`), không đổi IC3 / Warehouse / Khóa học / Cửa hàng.
- **Code**: `src/program/home/` (`types.ts`, `homeThemes.ts`, `resolveHome.ts` = resolve/apply/validate/widget, `ProgramHomeView.tsx` = renderer dùng chung học sinh + Live Preview, `programHome.css`), `src/pages/ProgramHomePage.tsx`. Tái sử dụng `StatCards`, `LessonGrid`, `Missions`, `Leaderboard`, `Badges`, `ActivityFeed`, `GameCard` của dashboard môn.
- **Responsive**: lưới bài học 8 cột khi thẻ ≥ 1000px, rồi 4/3/2/1 (container query); ≤1100px cột phải xuống dưới; ≤900px sidebar drawer; ≤640px banner thành dải ảnh trên cùng, KPI 2 cột. Trang chủ hiện tối đa 8 bài (cửa sổ quanh bài đang học), đủ bài ở trang môn.

### Admin – `/admin/khoa-hoc?nganh=<id>` → mục "Trang chủ ngành"
Bật/tắt Trang chủ ngành, chọn theme (Theo giao diện môn / Logistics Home Cinematic), banner riêng tùy chọn (trống = banner trang Khóa học; có thể chọn `logistics-home-wide.webp` / `logistics-home-hero.webp`), nền (warehouse-clean / warehouse-interior / logistics-port), mascot sidebar, minh họa Điểm → Xu và Cửa hàng, vị trí ngang banner, tắt từng widget. Xem trước "Trang chủ ngành" Desktop/Tablet/Mobile bằng dữ liệu minh họa (không gọi API). Dùng chung bản nháp / xuất bản có xác nhận / lịch sử / rollback của cấu hình ngành (trường mới `home` trong `ProgramThemeConfig`, validate ở `validateHomeConfig`: chỉ khoá registry, ảnh allowlist đúng loại, vị trí "x% y%").

### Dữ liệu (không thêm endpoint mới)
- Ngành, môn, thứ tự: `GET /programs`, `GET /programs/:id/overview`, `GET /programs/:id/theme` (trường `home`).
- KPI, bài học (số câu thật), Điểm → Xu, nhiệm vụ, BXH, huy hiệu, hoạt động, cửa hàng: `GET /subjects/:id/dashboard` của môn đang chọn. Số dư (`coins`) và tổng điểm (`points`) là hai trường riêng; tỷ lệ quy đổi `exchange` từ cấu hình server. Không có số nào hard-code trong component.
- **BXH**: thêm trường tùy chọn `leaderboard.metric` (`coins_earned` | `points`), `scopeLabel`, `detailHref`. UI ghi "Xếp theo xu kiếm được trong tuần" / "điểm thành tích"; backend phải trả xu kiếm được trong kỳ (không phải số dư ví), phạm vi theo phân quyền, tie-break hiện hành, chỉ biệt danh/ảnh được phép.
- Frontend **không** tính/cấp xu, không đánh dấu nhiệm vụ, không ghi dữ liệu minh họa. Mở khóa trò chơi đi qua luồng đổi xu có xác nhận + Idempotency-Key của `/cua-hang`; "Chơi ngay" chỉ khi có `playHref` (đã sở hữu, game hoạt động); vật phẩm "Sắp ra mắt" không có trong preview.
- Mock: seed `home = { enabled: true, themeId: 'logistics-home-cinematic' }` cho ngành Logistics (chỉ khi bản xuất bản chưa có trường `home`), BXH mock gắn `metric: 'coins_earned'`.

### Chưa có trong hệ thống (không giả lập)
Trang "Xem tất cả" cho nhiệm vụ / huy hiệu / hoạt động / chi tiết BXH (link chỉ hiện khi backend trả `detailHref`); thời gian học "không tính tab không hoạt động" phụ thuộc backend (UI chỉ hiển thị `studyMinutesToday`); badge key của mock vẫn là bộ Warehouse cũ nên huy hiệu mới chỉ hiện khi backend trả đúng key; mục sidebar Bài tập / Kiểm tra / Kho xu / Trò chơi / Thống kê / Cài đặt chỉ hiện khi môn khai báo `modules`; thông báo (chuông) chưa có hệ thống.

## Bài tập & Kiểm tra cấp ngành – Logistics Assignments Cinematic (gói `hoc-vui-assignments-cinematic-assets`)

Gộp hai mục sidebar **Bài tập** và **Kiểm tra** thành **Bài tập & Kiểm tra** (route `/bai-tap/:programId`, `/bai-tap` → ngành của môn đang chọn). Bố cục theo `reference/assignments-reference.png`: banner riêng, 5 KPI, tab, bộ lọc, danh sách phân trang, cột phải (Tiến độ, Bài sắp đến hạn, Kết quả gần đây, banner khích lệ).

- **Route tương thích**: `/kiem-tra[/:programId]` → `/bai-tap…?tab=kiem-tra`, `/bai-tap-kiem-tra[/:programId]` → `/bai-tap…`; giữ nguyên các query khác. Link module cũ trong `Subject.modules` (khoá `training`, `testing`, `exercise(s)`, `test(s)`, `bai-tap`, `kiem-tra`) được ẩn khỏi sidebar khi mục gộp hiện; route của phiên làm bài (href do backend trả) không đổi.
- **Query string**: `?tab=tat-ca|bai-tap|kiem-tra|da-hoan-thanh|chua-lam|qua-han&mon=<subjectId>&trang-thai=chua-lam|dang-lam|da-hoan-thanh|qua-han|bi-khoa&sap-xep=moi-nhat|han-gan-nhat&q=&trang=`. Đổi bộ lọc → về trang 1; tìm kiếm debounce 250ms; response cũ bị bỏ qua (số thứ tự + AbortController). "Chưa làm" = chưa hoàn thành (chưa làm + đang làm dở).
- **Asset**: gói thứ 7 trong `scripts/asset-packs.json` → `public/assignments-cinematic/assets/...` (biến `ASSIGNMENTS_ASSET_PACK_DIR`). Không copy `reference/`. **Thêm/đổi ảnh xong phải chạy lại `npm run dev`.**
- **Theme `logistics-assignments-cinematic`** (scope `program-assignments`, `src/assignments/assignmentThemes.ts`): token theo `theme.example.json`; ảnh bìa theo `topicCovers[lesson.iconKey]` → `covers[subject.assetKey]` → bìa mặc định; icon chủ đề theo `topicKey`. Chỉ áp trong `/bai-tap/*`, không đổi IC3 / Warehouse / Khóa học / Trang chủ / Cửa hàng.
- **Code**: `src/assignments/` (`types.ts`, `assignmentThemes.ts`, `resolveAssignments.ts` = resolve/apply/validate/query string/định nghĩa KPI, `compute.ts` = lọc/sắp xếp/phân trang/summary phía server – mock dùng lại, `AssignmentsView.tsx` + `AssignmentSide.tsx` = renderer dùng chung học sinh + Live Preview, `useAssignmentsData.ts`, `assignments.css`), `src/pages/AssignmentsPage.tsx`.
- **Admin** `/admin/khoa-hoc?nganh=<id>` → mục "Trang Bài tập & Kiểm tra": chọn theme, banner/nền/mascot/banner khích lệ/icon/empty state, vị trí banner, màu, ảnh bìa theo khoá, tắt khu vực (Bài tập, Kiểm tra, Thi thử, Ôn câu sai, Lịch sử, Sắp đến hạn, Kết quả gần đây, Khích lệ). Xem trước tab "Bài tập & Kiểm tra" bằng dữ liệu minh họa. Dùng chung nháp/xuất bản/lịch sử/rollback (trường mới `assignments` trong `ProgramThemeConfig`, validate ở `validateAssignmentsConfig`).

### API mới (backend cần làm; mock đã mô phỏng)
```
GET /programs/:id/assignments?subject=&tab=&status=&sort=&q=&page=&pageSize=  -> { items: AssignmentItem[], total, page, pageSize }
GET /programs/:id/assignments/summary?subject=                               -> AssignmentsSummary
```
- `AssignmentItem.id` = entity thật (vd. `lessonId:training` / `lessonId:testing`) để Training/Testing dùng chung bài học không nhầm lượt làm. `actions.start/resume/review/retry` chỉ có khi server cho phép (quyền, giới hạn lượt, công bố đáp án, deadline theo giờ server).
- KPI: hoàn thành = số **mục** completed (không đếm lượt thử); tỷ lệ đạt = mục `passed=true` / mục có `passed≠null` (không mẫu số → "—"); xu = tổng ledger của lượt làm (`coinsLedger=false` → "—"); `capabilities.deadlines=false` → ẩn tab/trạng thái Quá hạn, sắp xếp theo hạn và "Bài sắp đến hạn".
- Server bắt buộc kiểm user/ngành/môn/lượt làm, lọc + phân trang ở DB (`WHERE subject_id IN (...)`, index `(user_id, subject_id, mode)`, tránh N+1). Frontend không tính/cấp xu, không đánh dấu hoàn thành.

### Chưa có / chưa kiểm được
Hạn nộp/giao bài (mock không có → khu vực ẩn), thông báo, trang Thi thử / Ôn câu sai / Lịch sử thật (mock trỏ `/thi-thu`, `/on-cau-sai`, `/lich-su-lam-bai` → "Module chưa được nối"), backend thật (start/resume/nộp/chấm/timer server/chống nộp trùng), kiểm thử tải 100 học sinh nộp đồng thời (cần staging + backend).

## Màn hình làm bài & kết quả – Attempt Cinematic (gói `hoc-vui-attempt-cinematic-assets`)

Gói ảnh khai báo trong `scripts/asset-packs.json` (env `ATTEMPT_ASSET_PACK_DIR`, prefix `attempt-cinematic/`). `copy-assets.mjs` bỏ qua các mục manifest có `usage` bắt đầu bằng `reference` (ảnh mẫu, thanh tiến độ trang trí) nên chúng không vào bundle.

### Route
- `/bai-hoc/:lessonId?che-do=training|testing&xem-lai=1&lam-lai=1` – lối vào (giữ deep link cũ). Bài tập không giới hạn giờ thì vào thẳng; Kiểm tra luôn hiện màn chọn, đồng hồ chỉ chạy khi bấm "Bắt đầu".
- `/lam-bai/:attemptId` – làm bài; `?xem-lai=1` xem lại lượt đã nộp (chỉ đọc, hiện đáp án + giải thích).
- `/lam-bai/:attemptId/ket-qua` – kết quả.

### API mới (backend cần làm; mock đã mô phỏng)
| Method | Path | Ghi chú |
|---|---|---|
| GET | `/lessons/:id/attempt-entry` | chế độ, lượt đang làm, lượt đã nộp gần nhất, có được bắt đầu không |
| POST | `/lessons/:id/attempts` | body `{mode}`, header `Idempotency-Key`; trả lượt đang làm nếu đã có |
| GET | `/attempts/:id` | câu hỏi (không kèm đáp án trước khi nộp), `deadlineAt`, `serverNow`, `version` |
| PUT | `/attempts/:id/progress` | `{answers, currentIndex, flags, baseVersion}`; sai version → 409 `version_conflict` kèm bản mới nhất trong `data` |
| POST | `/attempts/:id/submit` | header `Idempotency-Key`; chấm điểm và cộng xu đúng một lần |
| GET | `/attempts/:id/result` | điểm, đúng/sai/bỏ qua, thời gian, xu thực nhận, tiến độ môn |
| POST | `/attempts/:id/hints` | `{expectedCostCoins}`; mỗi câu chỉ trừ xu một lần; 409 `price_changed`, 402 `insufficient_coins` |

Lỗi khác: 400 `unsupported_mode`, 403 `hints_disabled`, 404 (lượt của người khác), 409 `no_questions` / `attempts_exhausted` / `attempt_closed`.
Đồng hồ tính theo `deadlineAt` của máy chủ (bù lệch giờ máy khách); hết giờ máy chủ tự nộp với đáp án đã lưu.
Tiến độ làm bài (số câu đã trả lời) tách riêng tiến độ môn học (số bài hoàn thành).

### Admin – `/admin/khoa-hoc` → mục "Màn hình làm bài & kết quả"
Chọn gói, đổi ảnh từng slot, vị trí banner, màu, bật/tắt module (gợi ý, icon chủ đề, ảnh bìa, lưu ý, chế độ tập trung). Dùng chung bản nháp / xuất bản / phiên bản của trang Khóa học ngành. Tab xem trước "Làm bài" có Bài tập / Kiểm tra / Kết quả, chỉ dùng dữ liệu minh họa.

### Chưa có / giới hạn
- Mock chỉ có ngân hàng câu hỏi cho môn Quản trị kho (`sub_wh`, 20 câu); môn khác trả 409 `no_questions`.
- Chưa có API tạm dừng (Kiểm tra không cho tạm dừng).
- Chưa kiểm thử tải 100 học sinh nộp cùng lúc; cần backend thật + môi trường staging. Test mock chỉ kiểm tra 100 lần nộp trùng cộng xu một lần.
