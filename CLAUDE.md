@AGENTS.md

# BMT Badminton - project guide

Tài liệu này mô tả trạng thái hiện tại của project. Ưu tiên code và các file SQL hiện có nếu tài liệu khác mâu thuẫn.

## Tổng quan

Ứng dụng nội bộ cho nhóm cầu lông: dashboard thu–chi quỹ, ghi lượt thua theo thành viên, chốt số lượt và xác nhận thu tiền vào quỹ nuôi lợn.

## Stack và runtime

- Next.js `16.2.9`, App Router; React/React DOM `19.2.4`.
- TypeScript strict, alias `@/* -> ./*`.
- Tailwind CSS 4 có trong dependencies nhưng UI hiện dùng CSS thuần tại `app/globals.css`.
- Supabase JS `2.x`; không có ORM và không có API routes mutation (chỉ 4 API read-only).
- Deploy Vercel ở region `sin1`, Fluid compute bật trong `vercel.json`.
- `yarn.lock` là lockfile duy nhất đang được track. Các script chuẩn: `dev`, `lint`, `build`, `start`.

Đây là Next.js 16 có breaking changes. Trước khi sửa code liên quan Next.js, phải đọc guide tương ứng trong `node_modules/next/dist/docs/` theo chỉ dẫn của `AGENTS.md`. Không dựa vào trí nhớ về các phiên bản Next cũ. Ví dụ hiện tại `searchParams`, `cookies()` đều là API async.

## Các route hiện có

| Route | Chức năng |
| --- | --- |
| `/` | Dashboard chính: chấm độ, chốt lượt, quỹ nuôi lợn, quỹ thành viên, chi phí, bảng biểu tháng. |

Các API read-only (JSON cho client):

| Route | Chức năng |
| --- | --- |
| `/api/dashboard-losses` | Lấy lượt thua theo ngày (`daily_member_losses`) |
| `/api/dashboard-totals` | Tóm tắt thu/chi theo tháng từ `dashboard_monthly_totals` |
| `/api/dashboard-pig-totals` | Tổng tiền nuôi lợn theo thành viên (`pig_ledger`) |
| `/api/dashboard-unpaid-losses` | Tổng lượt chưa trả của từng thành viên |

Các page dữ liệu đều là Server Components động (`force-dynamic`). Client Components chỉ dùng cho phần tương tác như navigation, form ghi độ và amount stepper.

## Cấu trúc code

- `app/page.tsx`: Server Component lấy dữ liệu Supabase, chuẩn hóa tháng/hôm nay và render `Dashboard`. Thêm query `fund_contributions` để xác định thành viên đã đóng quỹ cố định kỳ highlight và sắp xếp ô thành viên.
- `app/Dashboard.tsx`: Client Component chính. Quản lý lượt thua (tap/sửa/chốt/reset), quỹ nuôi lợn (đút lợn/chốt tất cả), biểu đồ quỹ thành viên + nuôi lợn + chi, form thêm chi, xác nhận PIN.
- `app/actions.ts`: Server Actions dashboard (`loginDashboardAction`, `checkDashboardAccessAction`, `changeLossAction`, `lockLossesAction`, `deleteLockedLossAction`, `recordPigPaymentAction`, `closePigAllAction`, `addExpenseAction`).
- `app/globals.css`: toàn bộ style dùng chung (giao diện responsive/mobile-first nằm ở đây).
- `app/layout.tsx`, `app/icon.svg`: layout gốc và biểu tượng.
- `lib/finance.ts`: types, formatters (`money`, `compactMoney`), truy vấn Supabase (`getMembers`, `getSupabaseAdmin` queries, `getActiveMembers`, `getSessionByDate`…) và các phép tổng hợp tài chính.
- `lib/supabaseServer.ts`: singleton Supabase admin client, có `server-only`.
- `lib/dashboardAuth.ts`: xác thực PIN dashboard (`assertDashboardAccess`, `hasDashboardAccess`, `setDashboardAccess`).

Giữ truy vấn dữ liệu ở server. Không đưa Supabase service-role client, secret hoặc business mutation xuống Client Components.

## Luồng nghiệp vụ quan trọng

### Chấm độ và chốt lượt

- Ô thành viên hiển thị lượt thua chưa trả hôm nay (`daily_member_losses`). Bấm ô để cộng/trừ lượt (chế độ Sửa). Nhấn giữ ô để xác nhận thu `10.000đ × lượt` vào quỹ nuôi lợn (`pig_ledger`). Nhấn giữ trong chế độ "Sửa" để hoàn tác lượt đã chốt khi chưa thu.
- Badge trên ô hiển thị lượt chưa thu, lượt chưa đút và tổng tiền đã đút.
- Nút "Chốt lượt thua hôm nay" chốt toàn bộ lượt còn chưa trả thành nợ nuôi lợn.

### Quỹ thành viên và quỹ nuôi lợn

- Thành viên có hai trạng thái nghiệp vụ: `fixed` và `former_fixed`, có hiệu lực theo khoảng ngày trong `member_status_periods`. Khi chuyển trạng thái (VD: nghỉ cố định) nên set `end_date` của kỳ cũ và thêm kỳ mới thay vì sửa đè.
- `fund_contributions`: khoản quỹ thành viên (`member_fund`) và quỹ nuôi lợn (`pig`), có `paid_date`, `amount`, `description`, `member_id`, `period_month` (`YYYY-MM`).
- Quỹ cố định thường là `500.000đ/tháng`. Khoản giao lưu (mô tả chứa "giao lưu") không tính là quỹ cố định.
- `pig_ledger`: tiền đút lợn, `amount = loss_count × 10000`.
- `dashboard_expenses`: khoản chi nhóm (sân, cầu, áo, v.v.), có `expense_date`, `amount`, `description`.

### Sắp xếp ô thành viên

- Thành viên cố định (đã đóng quỹ 500k ít nhất 1 tháng) xếp trước; ai đóng nhiều tháng quỹ hơn đứng trước.
- Sau đó tới thành viên giao lưu, ai có tổng tiền giao lưu nhiều hơn đứng trước.
- Cùng nhóm/cùng số tháng/cùng mức giao lưu thì xếp alphabet (tiếng Việt).
- Thành viên đã chuyển sang `former_fixed` không còn tính là cố định nữa.

### Viền cam

- Ô thành viên có viền cam nếu đã đóng quỹ cố định kỳ highlight (hiện tại hằng số `HIGHLIGHT_FUND_PERIOD = "2026-12"` trong `app/page.tsx`). Giúp nhận biết nhanh ai đã đóng quỹ tháng tới.

### Tổng hợp tháng

- `dashboard_monthly_totals` (`month`, `member_fund`, `pig`, `expense`) được cập nhật tự động qua trigger khi thêm/sửa/xóa `fund_contributions`, `pig_ledger`, `dashboard_expenses`.
- Có RPC `refresh_dashboard_month_totals`, `update_dashboard_month_totals`, `refresh_all_dashboard_month_totals` nếu cần đồng bộ lại toàn bộ.
- Tiền được lưu dưới dạng số nguyên VND. Ngày dùng `YYYY-MM-DD`, tháng dùng `YYYY-MM`.

## Database

- `badminton finance schema.md` mô tả schema tài chính nền tảng (charges/payments/member_balance…); file này có cú pháp `AUTOINCREMENT` mang tính mô tả, không phải migration PostgreSQL có thể chạy nguyên xi.
- Các file `supabase-*.sql` ở root là các migration/patch PostgreSQL hiện tại. `supabase-dashboard.sql` tạo bảng và RPC cho dashboard (`daily_member_losses`, `pig_ledger`, `dashboard_expenses`, `fund_contributions`, `dashboard_monthly_totals`). `supabase-dashboard-monthly-totals.sql` tạo bảng cache tổng thu/chi theo tháng.
- Migration mới phải an toàn với dữ liệu đang có, ưu tiên idempotent (`if exists`/`if not exists`) và phải cập nhật cả constraint/index liên quan.
- Không sửa schema chỉ ở TypeScript: mọi thay đổi database phải có SQL patch đi kèm.
- Không dựa vào README để suy luận schema; kiểm tra `lib/finance.ts`, Server Actions và các file SQL trước.

## Xác thực và cấu hình

Biến môi trường server bắt buộc khi chạy thật:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `THU_ACCESS_PIN` (PIN truy cập dashboard)
- `APP_ADMIN_PIN` (PIN quản lý dashboard, hiện dùng chung giá trị với `THU_ACCESS_PIN`)

Không tạo biến `NEXT_PUBLIC_*` cho các giá trị này. Khi thiếu cấu hình Supabase, dashboard hiển thị cảnh báo thiếu cấu hình.

Dashboard yêu cầu PIN để thao tác chốt lượt, thêm chi, sửa dữ liệu. PIN được lưu client-side qua `lib/dashboardAuth.ts` (cookie/session-local). Các action ghi cần gọi `assertDashboardAccess()` trước mutation.

## Quy tắc khi sửa code

- Bảo toàn ranh giới Server Component/Client Component và giữ `server-only` cho code dùng service-role key.
- Với mọi Server Action mới có tác động tài chính hoặc dữ liệu quản trị, gọi `assertDashboardAccess()` trước mutation.
- Sau mutation, `revalidatePath("/")` để dashboard hiển thị dữ liệu mới.
- Validate dữ liệu ở server dù form client đã có constraint. Giữ VND là integer và giới hạn ngày/tháng đúng định dạng.
- Giữ nội dung giao diện bằng tiếng Việt và file UTF-8; không commit chuỗi mojibake.
- Không sửa schema chỉ ở TypeScript: mọi thay đổi database phải có SQL patch đi kèm.
- Không dựa vào README để suy luận schema; kiểm tra `lib/finance.ts`, Server Actions và các file SQL trước.

## Kiểm tra trước khi bàn giao

```bash
yarn lint
yarn build
```

Project hiện chưa có test runner hoặc test suite. Với thay đổi nghiệp vụ, ngoài lint/build cần kiểm tra thủ công các route và luồng Supabase liên quan.
