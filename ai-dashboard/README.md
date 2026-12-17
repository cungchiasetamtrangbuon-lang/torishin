# Torishin AI Operating System — Dashboard prototype

Giao diện quản trị riêng cho Torishin Yakitori. Ngôn ngữ chính là tiếng Việt; tiếng Nhật xuất hiện ở dòng phụ, cỡ nhỏ hơn.

## Trạng thái
- Prototype giao diện responsive cho desktop và mobile.
- Có các khu vực CEO, CFO, CMO, COO, R&D, thành viên/phân quyền và cài đặt.
- Không hiển thị số liệu giả; các chỉ số đang ở trạng thái chờ kết nối.
- Chưa có đăng nhập thật, phân quyền thật, kết nối AI hoặc API dữ liệu trong prototype này.

## Kiến trúc mục tiêu
- Frontend: Cloudflare Pages hoặc Workers Static Assets.
- Backend: Cloudflare Worker API riêng.
- Data adapter: gọi MCP Firebase read-only đang chạy ở Cloudflare Worker; không để bearer token trong trình duyệt.
- AI: lớp điều phối mô hình qua API server-side; không đặt API key trong frontend.
- Authentication: tài khoản theo vai trò, session server-side và quyền tối thiểu.

## Vai trò dự kiến
- Admin/Chủ hệ thống: toàn quyền cấu hình và phân quyền.
- CEO: xem toàn cảnh, báo cáo và chiến lược.
- CFO/Kế toán: tài chính và báo cáo chi phí.
- CMO: marketing, nội dung, chiến dịch.
- COO/Quản lý: vận hành, lịch làm, checklist.
- R&D/Bếp: menu, định lượng, giá vốn.

Không cấp quyền xem lương, thông tin cá nhân hoặc dữ liệu nhân sự nhạy cảm cho mọi vai trò mặc định. Các quyền này phải được xác nhận riêng.

## Triển khai
Prototype này chưa được deploy. Cần hoàn thiện API bảo vệ bí mật và đăng nhập trước khi công khai cho đội ngũ. Không thay đổi website hiện tại hoặc Firebase Rules.

## Google sign-in setup (owner action required)
1. Open Firebase Console for project `torishin-ace11`.
2. Go to Authentication → Sign-in method → enable Google.
3. In Authentication → Settings → Authorized domains, add the final dashboard hostname after deployment.
4. In Project settings → General → Your apps, create/register a Web App if one does not exist.
5. Copy the Web App's `apiKey`, `authDomain`, and `appId` into `firebase-config.js`. Keep `projectId` as `torishin-ace11` and the existing `databaseURL`.
6. Do not paste service-account JSON, private keys, or the Cloudflare MCP token into this file or the browser.
7. The Google sign-in UI is fail-closed: after Google authentication it calls `POST /api/session`. Until the protected backend session endpoint and server-side role registry are deployed, it will refuse access. This is intentional.

The initial admin email is documented only in the access-control design. Manager accounts can be added later through an admin-only user management feature after the backend is ready.
