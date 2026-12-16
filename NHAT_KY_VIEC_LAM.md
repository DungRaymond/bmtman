# NHẬT KÝ CÔNG VIỆC — BMT Badminton Dashboard

> Cập nhật: 13/12/2026  
> Mục đích: ghi lại các thao tác chỉnh dữ liệu quỹ, sửa code và hướng dẫn làm tương tự sau này.

---

## 1. KIỂM TRA LẦN GHI QUỸ GẦN NHẤT (trước khi thay đổi)

- **Ngày 20/11/2026**: lần ghi quỹ cuối cùng trong Supabase là **05/11/2026** (160.000đ: 80k quỹ thành viên Thắng + 80k nuôi lợn Việt Dũng/Thắng/Madox).
- Từ 06/11 đến 20/11 không có khoản ghi mới.

---

## 2. CÁC THAO TÁC ĐÃ LÀM (theo thứ tự thời gian)

### 2.1. Thêm quỹ tháng 11 và đút lợn tháng 11 (ngày 20/11)

| Người | Khoản | Số tiền | Ngày | Ghi chú |
|---|---|---:|---|---|
| Duy Quân | Quỹ giao lưu tháng 11 | 90.000 | 15/11 | Tạo member mới #21 |
| Tạ Hoàng Minh | Quỹ giao lưu tháng 11 | 100.000 | 15/11 | Tạo member mới #22 |
| Thắng | Quỹ giao lưu tháng 11 | 170.000 | 15/11 | member #20 |
| Duy Thanh | Đút lợn (6 lượt) | 60.000 | 17/11 | member #16 |
| Việt Dũng | Đút lợn (2 lượt) | 20.000 | 17/11 | member #15 |

**Lưu ý:** không chốt các lượt thua đang treo (Duy Thanh 2 lượt, Việt Dũng 1 lượt) — ghi đúng số tiền nộp, không đụng sổ lượt thua.

**Cách làm:** gọi trực tiếp Supabase REST (`fund_contributions` cho quỹ, `pig_ledger` cho lợn). Không dùng webapp vì webapp chưa có form thêm quỹ thủ công.

---

### 2.2. Báo cáo thu–chi tháng 11 (ngày 21/11)

| Khoản | Số tiền |
|---|---:|
| Quỹ thành viên | 5.200.000 |
| Quỹ nuôi lợn | 240.000 |
| Chi | 4.750.000 |
| Cân đối | +690.000 |

Lượt thua còn treo: 11 lượt = 110.000đ (chưa thu).

---

### 2.3. Cập nhật quỹ tháng 11 (ngày 26/11)

Thêm các khoản sau (ngày ghi 26/11):

| Người | Khoản | Số tiền |
|---|---|---:|
| Phạm Long | Đút lợn (2 lượt) | 20.000 |
| Duy Thanh | Đút lợn (2 lượt) | 20.000 |
| Minh Hoàng | Đút lợn (1 lượt) | 10.000 |
| Văn Đoàn | Đút lợn (2 lượt) | 20.000 |
| Duy Tăng | Đút lợn (1 lượt) | 10.000 |
| Anh Kim | Đút lợn (1 lượt) | 10.000 |

Chi thêm: Sân tháng 11 1.800.000 + 10 ống cầu 3.150.000 = 4.950.000đ.

**Quỹ tháng 11 sau:** thu 5.530.000, chi 9.700.000 → âm 4.170.000đ.

---

### 2.4. Thêm quỹ tháng 12 trước (ngày 26/11)

| Người | Khoản | Số tiền | Kỳ |
|---|---|---:|---|
| Duy Tăng | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Phạm Long | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Minh Hoàng | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Anh Kim | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Madox | Quỹ cố định tháng 12 | 500.000 | 12/2026 |

Thêm: Bón lợn từ lợn nhựa 850.000đ (không gắn thành viên, kỳ 11/2026).

**Lưu ý:** khoản 500k tính vào thu tháng 11 (theo paid_date 26/11) nhưng `period_month = 2026-12`.

---

### 2.5. Xoá khoản 10k đút lợn Minh Hoàng (ngày 26/11)

- Đã thêm nhầm 10k đút lợn Minh Hoàng ngày 26/11 → đã xoá dòng `pig_ledger` id=23.
- Khoản 10k ngày 01/11 của Minh Hoàng vẫn giữ nguyên.

---

### 2.6. Thêm quỹ tháng 12 (ngày 26/11, tiếp theo)

| Người | Khoản | Số tiền | Kỳ |
|---|---|---:|---|
| Tạ Hoàng Minh | Quỹ giao lưu tháng 11 | 40.000 | 11/2026 |
| Phạm Long | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Minh Hoàng | Quỹ cố định tháng 12 | 500.000 | 12/2026 |
| Anh Kim | Quỹ cố định tháng 12 | 500.000 | 12/2026 |

---

### 2.7. Chỉnh sửa code: viền cam + sắp xếp ô thành viên (ngày 26/11)

**File đã đổi:**
- `app/page.tsx`
- `app/Dashboard.tsx`
- `app/globals.css`

**Thay đổi:**
1. Thêm hằng số `HIGHLIGHT_FUND_PERIOD = "2026-12"` trong `page.tsx` để ghim viền cam cho thành viên đã đóng quỹ cố định tháng 12.
2. Truy vấn `fund_contributions` (loại trừ giao lưu) để tính số tháng quỹ cố định mỗi thành viên đã đóng.
3. Sắp xếp member tile:
   - Nhóm 1: thành viên cố định (đóng ≥1 tháng 500k) — nhiều tháng đứng trước, cùng tháng thì alphabet.
   - Nhóm 2: thành viên giao lưu — tổng tiền giao lưu nhiều hơn đứng trước, cùng số tiền thì alphabet.
   - Thành viên đã chuyển sang `former_fixed` không tính là cố định nữa.
4. Thêm class `is-highlight-paid` (viền cam `#ff9f43`) cho ô thành viên đã đóng quỹ kỳ highlight.
5. Commit 3 lần: `e875148`, `128fe05`, `6e6999c`, rồi `d0c0640` (pin kỳ highlight sang 12/2026 cứng, không tự động chuyển tháng).

**Cách chạy kiểm tra:** `npx tsc --noEmit` và `npx eslint app/page.tsx app/Dashboard.tsx`.

---

### 2.8. Chuyển Thái Sơn từ cố định sang giao lưu từ tháng 12 (ngày 26/11)

- `member_status_periods` member_id=1 (Thái Sơn):
  - Kỳ `fixed`: `start_date = 2026-07-01`, `end_date = 2026-11-30`.
  - Kỳ mới `former_fixed`: `start_date = 2026-12-01`, `end_date = null`.
- Thái Sơn không còn được tính là cố định trong sắp xếp ô thành viên.

---

### 2.8b. Cập nhật tài liệu CLAUDE.md (ngày 26/11)

- Viết lại toàn bộ `CLAUDE.md` cho khớp code hiện tại (chỉ còn dashboard `/` + 4 API read-only, không còn `/thu`, `/chi`, `/tong-hop`).
- Thêm phần luồng nghiệp vụ, cấu trúc code, quy tắc sửa code, kiểm tra trước khi bàn giao.
- Commit `ae78ff4`.

---

### 2.9. Thêm thành viên Quang Linh và quỹ tháng 12 (ngày 01/12)

| Người | Khoản | Số tiền | Ngày |
|---|---|---:|---|
| Quang Linh | Tạo member mới (#23) | — | 01/12 |
| Quang Linh | Quỹ cố định tháng 12 | 500.000 | 01/12 |
| Quang Linh | Giao lưu tháng 12 | 40.000 | 01/12 |
| Duy Tăng | Đút lợn (2 lượt) | 20.000 | 01/12 |
| Quang Linh | Đút lợn (2 lượt) | 20.000 | 01/12 |
| Việt Dũng | Giao lưu tháng 12 | 90.000 | 03/12 |
| Anh Kim | Đút lợn (1 lượt) | 10.000 | 01/12 |

---

### 2.10. Thêm nhiều khoản tháng 12 (ngày 03–07/12)

| Ngày | Người | Khoản | Số tiền |
|---|---|---|---:|
| 01/12 | Văn Đoàn | Quỹ cố định tháng 12 | 500.000 |
| 01/12 | Văn Đoàn | Đút lợn (3 lượt) | 30.000 |
| 03/12 | Duy Tăng | Đút lợn (2 lượt) | 20.000 |
| 03/12 | Anh Kim | Đút lợn (2 lượt) | 20.000 |
| 03/12 | Việt Dũng | Đút lợn (1 lượt) | 10.000 |
| 03/12 | Phạm Long | Đút lợn (2 lượt) | 20.000 |
| 04/12 | Quang Linh | Đút lợn (4 lượt) | 40.000 |
| 04/12 | Minh Hoàng | Đút lợn (2 lượt) | 20.000 |
| 04/12 | Văn Đoàn | Đút lợn (4 lượt) | 40.000 |
| 04/12 | Vãng lai | Giao lưu tháng 12 | 180.000 |
| 06/12 | Thái Sơn | Giao lưu tháng 12 | 90.000 |
| 06/12 | Thái Sơn | Đút lợn (1 lượt) | 10.000 |
| 06/12 | Vãng lai | Giao lưu tháng 12 | 90.000 |
| 06/12 | Duy Thanh | Quỹ cố định tháng 12 | 500.000 |
| 06/12 | Phạm Long | Đút lợn (5 lượt) | 50.000 |
| 06/12 | Minh Hoàng | Đút lợn (3 lượt) | 30.000 |
| 06/12 | Quang Linh | Đút lợn (3 lượt) | 30.000 |
| 06/12 | Anh Kim | Đút lợn (2 lượt) | 20.000 |
| 06/12 | Văn Đoàn | Đút lợn (1 lượt) | 10.000 |
| 07/12 | Duy Thanh | Quỹ cố định tháng 12 (sửa ngày từ 07/12 sang 06/12) | 500.000 |

**Cập nhật ngày:**
- Hai khoản Anh Kim (20k) và Văn Đoàn (10k) ban đầu ghi 07/12 đã được chuyển về **06/12/2026**.
- Khoản 500k Duy Thanh ban đầu ghi 07/12 đã được chuyển về **06/12/2026**.

---

### 2.11. Ghi thêm đút lợn ngày 10/12 (ngày nhập 13/12)

Đã ghi trực tiếp vào `pig_ledger` trên Supabase:

| Ngày | Người | Số lượt | Số tiền |
|---|---|---:|---:|
| 10/12 | Duy Tăng | 2 | 20.000 |
| 10/12 | Minh Hoàng | 2 | 20.000 |
| 10/12 | Quang Linh | 2 | 20.000 |
| 10/12 | Văn Đoàn | 1 | 10.000 |
| 10/12 | Anh Kim | 2 | 20.000 |

**Tổng ghi thêm: 9 lượt = 90.000đ.**

---

### 2.12. Đồng bộ các khoản thu ngày 07/12 (nhập ngày 13/12)

Các dòng dưới đây đã có trên Supabase; ngày ghi sổ là 07/12, nhập vào hệ thống ngày 13/12.

**Giao lưu:**

| Người | Khoản | Số tiền |
|---|---|---:|
| Thắng | Giao lưu tháng 12 | 90.000 |
| Duy Quân | Giao lưu tháng 12 | 90.000 |
| Việt Dũng | Giao lưu tháng 12 | 90.000 |

**Đút lợn:**

| Người | Số lượt | Số tiền |
|---|---:|---:|
| Thắng | 1 | 10.000 |
| Duy Tăng | 2 | 20.000 |
| Việt Dũng | 1 | 10.000 |
| Văn Đoàn | 2 | 20.000 |
| Phạm Long | 1 | 10.000 |
| Anh Kim | 2 | 20.000 |
| Quang Linh | 3 | 30.000 |
| Minh Hoàng | 2 | 20.000 |

**Tổng ngày 07/12: 410.000đ.** Cộng với 90.000đ đút lợn ngày 10/12, các khoản nhập bổ sung cho ngày 07–10/12 là **500.000đ**.

### 2.13. Audit các khoản giao lưu

- Đã rà soát 16 dòng giao lưu trong `fund_contributions`; không có bản ghi trùng hoàn toàn theo ngày, người, số tiền và mô tả.
- Việt Dũng có hai khoản giao lưu tháng 12, mỗi khoản 90.000đ: ngày 03/12 (id=33) và 07/12 (id=39). Người dùng xác nhận đây là **hai khoản riêng, không trùng**.
- Các dòng giao lưu ngày 07/12 được tạo ngày 13/12 do nhập bù; ngày tạo muộn không phải dấu hiệu khoản thu bị ghi trùng.

### 2.14. Ghi đút lợn ngày 13/12

Đã kiểm tra ngày 13/12 chưa có dòng đút lợn, sau đó ghi vào `pig_ledger`:

| Người | Số lượt | Số tiền |
|---|---:|---:|
| Duy Tăng | 4 | 40.000 |
| Phạm Long | 1 | 10.000 |
| Quang Linh | 2 | 20.000 |
| Anh Kim | 1 | 10.000 |

**Tổng ngày 13/12: 8 lượt = 80.000đ.**

### 2.15. Ghi quỹ tháng 12 và tài trợ ngày 16/12

Đã kiểm tra chưa có khoản nào trong ngày, sau đó ghi vào `fund_contributions`:

| Người | Khoản | Số tiền |
|---|---|---:|
| Thắng | Quỹ cố định tháng 12 | 500.000 |
| Duy Tăng | Tài trợ | 1.000.000 |

**Tổng ghi ngày 16/12: 1.500.000đ.**

### 2.16. Ghi chi cầu ngày 16/12

Đã kiểm tra chưa có khoản chi ngày 16/12, sau đó ghi vào `dashboard_expenses`:

| Khoản chi | Số tiền |
|---|---:|
| 10 ống cầu TC | 3.150.000 |

---

## 3. BÁO CÁO THU–CHI THÁNG 12/2026 (đối soát Supabase hiện tại)

| Khoản | Số tiền |
|---|---:|
| Thu thành viên | 6.260.000 |
| Thu nuôi lợn | 720.000 |
| Tổng thu | 6.980.000 |
| Chi | 3.150.000 |
| Cân đối tháng 12 | +3.830.000 |
| Lũy kế các kỳ có dữ liệu | +620.000 |

| Kỳ | Thu thành viên | Thu nuôi lợn | Chi | Cân đối |
|---|---:|---:|---:|---:|
| 10/2026 | 0 | 40.000 | 0 | +40.000 |
| 11/2026 | 5.240.000 | 1.210.000 | 9.700.000 | -3.250.000 |
| 12/2026 | 6.260.000 | 720.000 | 3.150.000 | +3.830.000 |
| **Lũy kế các kỳ có dữ liệu** |  |  |  | **+620.000** |

Số đối soát tháng 12 đã bao gồm các khoản nhập bù ngày 07/12, **90.000đ ngày 10/12**, **80.000đ ngày 13/12**, **1.500.000đ thu ngày 16/12** và khoản chi **3.150.000đ ngày 16/12**. Bản báo cáo cũ ghi thu tháng 12 là 2.410.000đ và lũy kế +1.700.000đ; số liệu hiện tại được lấy từ `dashboard_monthly_totals`. Lũy kế tính thu trừ chi ở các kỳ có dữ liệu, không gồm số dư đầu kỳ ngoài các bảng này.

**Danh sách thành viên đã đóng quỹ cố định tháng 12 (có viền cam trên dashboard):**
Anh Kim, Duy Tăng, Madox, Minh Hoàng, Phạm Long, Quang Linh, Văn Đoàn, Duy Thanh.

**Thành viên giao lưu tháng 12:**
Thái Sơn, Việt Dũng, Thắng, Duy Quân, vãng lai (không tên).

---

## 4. HƯỚNG DẪN LÀM TƯƠNG TỰ SAU NÀY

### 4.1. Thêm khoản quỹ thành viên (quỹ cố định / giao lưu)

Gọi Supabase REST với service-role key:

```
POST /rest/v1/fund_contributions
Headers: apikey, Authorization: Bearer <SERVICE_ROLE_KEY>, Prefer: return=representation
Body: {
  "paid_date": "YYYY-MM-DD",
  "amount": <số nguyên VND>,
  "description": "Quỹ cố định tháng 12" / "Quỹ thành viên (giao lưu) tháng 12" / ...,
  "member_id": <member_id>,   // null nếu là vãng lai
  "period_month": "YYYY-MM",  // ví dụ "2026-12"
  "contribution_type": "member_fund"
}
```

- **Quỹ cố định:** amount thường là 500.000, `period_month` = tháng quỹ áp dụng.
- **Giao lưu:** mô tả chứa "giao lưu", không tính vào số tháng quỹ cố định khi sắp xếp ô.
- **Vãng lai:** `member_id = null`, mô tả ghi rõ "vãng lai".

### 4.2. Thêm khoản đút lợn (quỹ nuôi lợn)

```
POST /rest/v1/pig_ledger
Body: {
  "paid_date": "YYYY-MM-DD",
  "member_id": <member_id>,
  "loss_count": <số lượt>,
  "amount": <loss_count × 10000>
}
```

- Quy tắc: `amount = loss_count × 10.000`.
- Không có cột mô tả trong `pig_ledger`.

### 4.3. Thêm thành viên mới

```
POST /rest/v1/members
Body: {
  "name": "Tên thành viên",
  "joined_date": "YYYY-MM-DD",
  "note": "Ghi chú"
}
```

### 4.4. Chuyển trạng thái thành viên (fixed ↔ former_fixed)

Không sửa đè dòng cũ. Thực hiện 2 bước:

1. `PATCH /rest/v1/member_status_periods?id=eq.<id>&status=eq.fixed&end_date=is.null`
   Body: `{ "end_date": "YYYY-MM-DD" }` (ngày cuối cùng còn cố định).

2. `POST /rest/v1/member_status_periods`
   Body: `{ "member_id": <id>, "status": "former_fixed", "start_date": "YYYY-MM-DD", "end_date": null, "note": "..." }`

### 4.5. Sửa ngày / số tiền khoản đã ghi

```
PATCH /rest/v1/<bảng>?<điều kiện lọc duy nhất>
Body: { "paid_date": "YYYY-MM-DD", ... }
```

Ví dụ đã làm: chuyển khoản Anh Kim 20k và Văn Đoàn 10k từ 07/12 về 06/12; chuyển Duy Thanh 500k từ 07/12 về 06/12.

### 4.6. Kiểm tra dữ liệu trước khi kết thúc

```bash
# Lấy toàn bộ quỹ tháng 12
GET /rest/v1/fund_contributions?select=*&period_month=eq.2026-12&order=paid_date.asc

# Lấy toàn bộ đút lợn tháng 12
GET /rest/v1/pig_ledger?select=*&paid_date=gte.2026-12-01&paid_date=lte.2026-12-31&order=paid_date.asc

# Kiểm tra tổng quỹ theo tháng
GET /rest/v1/dashboard_monthly_totals?select=*&order=month.asc
```

### 4.7. Sửa code dashboard (nếu cần)

- `app/page.tsx`: lấy dữ liệu, sắp xếp members, xác định `highlightPaid` (viền cam).
- `app/Dashboard.tsx`: render member tile, áp class `is-highlight-paid`.
- `app/globals.css`: style viền cam (`.member-tap.is-highlight-paid`).

Trước khi commit:
```bash
npx tsc --noEmit
npx eslint app/page.tsx app/Dashboard.tsx
git add ...
git commit -m "..."
git push origin main
```

### 4.8. Biến môi trường cần có (trong `.env.local` / Vercel)

```
SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role_jwt>
THU_ACCESS_PIN=<pin_dashboard>
APP_ADMIN_PIN=<pin_quan_ly>
```

---

## 5. CÁC VIỆC CÓ THỂ LÀM SAU NÀY (TODO)

- [ ] Thêm form thêm quỹ thủ công trực tiếp trên webapp (hiện chỉ gọi trực tiếp Supabase qua script).
- [ ] Cập nhật `CLAUDE.md` nếu thêm route mới hoặc đổi logic sắp xếp/viền cam.
- [ ] Xử lý các lượt thua còn treo tháng 11 (Thái Sơn 1 lượt, Việt Dũng 1 lượt) nếu cần thu bổ sung.
- [ ] Kiểm tra lại tên "Văn Thanh" — có thể là nhầm với Duy Thanh hoặc Văn Đoàn, chưa có thành viên này trong members.

---

## 6. COMMIT LỊCH SỬ (trong phiên này)

| Commit | Mô tả |
|---|---|
| `e875148` | feat: orange border for members who prepaid next month fund |
| `d0c0640` | fix: keep orange fund border pinned to December period |
| `128fe05` | feat: sort member tiles by fixed fund months then giao luu total |
| `6e6999c` | feat: move members who end fixed status into giao luu group |
| `ae78ff4` | docs: refresh CLAUDE.md to match current dashboard codebase |
