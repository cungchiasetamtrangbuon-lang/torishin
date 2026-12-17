const titles={overview:"Tổng quan điều hành",ceo:"CEO – Chiến lược kinh doanh",cfo:"CFO – Tài chính & kế toán",cmo:"CMO – Marketing & khách hàng",coo:"COO – Vận hành nhà hàng",rnd:"R&D – Món ăn & giá vốn",team:"Thành viên & phân quyền",settings:"Cài đặt hệ thống"};
const navLabels={ceo:"Giám đốc điều hành",cfo:"Giám đốc tài chính",cmo:"Giám đốc marketing",coo:"Giám đốc vận hành",rnd:"Nghiên cứu & phát triển",team:"Quản trị thành viên",settings:"Cài đặt"};
const today=document.getElementById("today");
today.textContent=new Intl.DateTimeFormat("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date());
const title=document.getElementById("pageTitle");
const content=document.querySelector(".content");
const original=content.innerHTML;
function cfoView(){return `
<div class="eyebrow gold">CFO / 財務・会計</div>
<div class="welcome-row"><div><h1>Trung tâm tài chính <em>Torishin</em></h1><p>Theo dõi doanh thu, chi phí, lợi nhuận và sức khỏe dòng tiền của nhà hàng.</p></div><div class="connection-pill"><span class="status-dot amber"></span><span>Chờ kết nối dữ liệu thật<br><small>実データ接続待ち</small></span></div></div>
<div class="cfo-toolbar"><div><label for="cfoMonth">Kỳ báo cáo / 対象期間</label><select id="cfoMonth"><option value="T12">Tháng 12 / 2026</option><option value="T11">Tháng 11 / 2026</option><option value="T10">Tháng 10 / 2026</option><option value="T9">Tháng 9 / 2026</option><option value="T8">Tháng 8 / 2026</option><option value="T7">Tháng 7 / 2026</option><option value="T6">Tháng 6 / 2026</option><option value="T5">Tháng 5 / 2026</option><option value="T4">Tháng 4 / 2026</option><option value="T3">Tháng 3 / 2026</option><option value="T2">Tháng 2 / 2026</option><option value="T1">Tháng 1 / 2026</option></select></div><span class="period-tag">CHẾ ĐỘ CHỈ ĐỌC · 読み取り専用</span></div>
<div class="metric-grid cfo-metrics">
<article class="metric-card"><div class="metric-label">Tổng doanh thu <small>売上高</small></div><div class="metric-value" id="cfoRevenue">—</div><div class="metric-note">Tổng hợp từ các kênh bán hàng</div></article>
<article class="metric-card"><div class="metric-label">Tổng chi phí đã ghi nhận <small>記録済み費用</small></div><div class="metric-value" id="cfoCosts">—</div><div class="metric-note">Thực phẩm + đồ uống + chi phí khác</div></article>
<article class="metric-card"><div class="metric-label">Lợi nhuận tạm tính <small>暫定利益</small></div><div class="metric-value" id="cfoProfit">—</div><div class="metric-note">Chỉ tính khi dữ liệu đủ và đối chiếu được</div></article>
<article class="metric-card"><div class="metric-label">Tỷ lệ chi phí / doanh thu <small>費用率</small></div><div class="metric-value" id="cfoCostRate">—</div><div class="metric-note">Không bao gồm khoản chưa có dữ liệu</div></article>
</div>
<div class="cfo-columns">
<section class="panel"><div class="panel-heading"><div><h2>Cơ cấu chi phí</h2><p>費用構成</p></div></div><div class="cost-list"><div><span>Nguyên liệu thực phẩm</span><b id="cfoFood">—</b></div><div><span>Đồ uống / rượu</span><b id="cfoDrink">—</b></div><div><span>Chi phí khác</span><b id="cfoOther">—</b></div><div class="cost-total"><span>Tổng chi phí được ghi nhận</span><b id="cfoTotal">—</b></div></div><p class="data-footnote">Lương, bảo hiểm và các khoản nhạy cảm không được lấy từ nguồn MCP hiện tại.</p></section>
<section class="panel"><div class="panel-heading"><div><h2>Phân tích của CFO AI</h2><p>AI財務分析</p></div><span class="badge-soft">Sẽ kích hoạt sau khi kết nối AI</span></div><div class="ai-empty"><div class="ai-symbol">✳</div><strong>Trợ lý tài chính đang chờ dữ liệu</strong><p>AI sẽ phân tích biến động doanh thu, tỷ trọng chi phí, ngày bán yếu, bất thường và đề xuất hành động dựa trên số liệu đã kiểm tra.</p></div></section>
</div>
<section class="panel daily-panel"><div class="panel-heading"><div><h2>Doanh thu theo ngày</h2><p>日別売上</p></div><span class="muted">Đối chiếu theo ngày và kênh thanh toán</span></div><div class="table-wrap"><table class="cfo-table"><thead><tr><th>Ngày</th><th>Doanh thu</th><th>Tiền mặt</th><th>Thẻ / Chuyển khoản</th><th>Ứng dụng</th><th>Trạng thái</th></tr></thead><tbody id="cfoDailyRows"><tr><td colspan="6" class="empty-cell">Chưa tải dữ liệu. Bảng sẽ hiển thị sau khi hoàn thiện API bảo mật.</td></tr></tbody></table></div></section>
<div class="notice-panel"><div class="notice-icon">i</div><div><strong>Nguyên tắc tính toán / 計算ルール</strong><p>Doanh thu và chi phí sẽ được lấy từ dữ liệu gốc. Lợi nhuận chỉ được tính khi xác định đủ các khoản chi phí liên quan. Không tự xem dữ liệu thiếu là 0 đồng; các khoản chưa ghi nhận sẽ được đánh dấu riêng.</p></div></div>
`;}
function openPage(page){
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===page));
 title.textContent=titles[page]||titles.overview;
 document.getElementById("sidebar").classList.remove("open");
 if(page==="overview"){content.innerHTML=original;wire();return;}\n if(page==="cfo"){content.innerHTML=cfoView();document.getElementById("cfoMonth").addEventListener("change",()=>{document.querySelector(".data-footnote").textContent="Đang chờ API tài chính bảo mật cho kỳ "+document.getElementById("cfoMonth").value+".";});return;}
 const en={ceo:"CEO / 経営戦略",cfo:"CFO / 財務・会計",cmo:"CMO / 集客・販促",coo:"COO / 店舗運営",rnd:"R&D / 商品開発",team:"TEAM / ユーザー管理",settings:"SETTINGS / 設定"};
 content.innerHTML='<div class="eyebrow gold">TORISHIN AI / '+(en[page]||"MANAGEMENT")+'</div><div class="page-placeholder"><h2>'+(navLabels[page]||titles[page])+'</h2><p>Khu vực này sẽ được triển khai ở giai đoạn tiếp theo. / この機能は次の開発段階で実装します。</p><p>Chúng tôi sẽ kết nối dữ liệu và phân quyền trước khi bật chức năng, không hiển thị số liệu minh họa như dữ liệu thật.</p><button id="backHome" class="agent-link" style="background:none;border:0;cursor:pointer">← Quay lại tổng quan</button></div>';
 document.getElementById("backHome").addEventListener("click",()=>openPage("overview"));
}
function wire(){document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>openPage(el.dataset.page)));document.getElementById("menuToggle")?.addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));}
wire();
