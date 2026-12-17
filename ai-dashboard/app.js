const titles={overview:"Tổng quan điều hành",ceo:"CEO – Chiến lược kinh doanh",cfo:"CFO – Tài chính & kế toán",cmo:"CMO – Marketing & khách hàng",coo:"COO – Vận hành nhà hàng",rnd:"R&D – Món ăn & giá vốn",team:"Thành viên & phân quyền",settings:"Cài đặt hệ thống"};
const navLabels={ceo:"Giám đốc điều hành",cfo:"Giám đốc tài chính",cmo:"Giám đốc marketing",coo:"Giám đốc vận hành",rnd:"Nghiên cứu & phát triển",team:"Quản trị thành viên",settings:"Cài đặt"};
const today=document.getElementById("today");
today.textContent=new Intl.DateTimeFormat("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date());
const title=document.getElementById("pageTitle");
const content=document.querySelector(".content");
const original=content.innerHTML;
function openPage(page){
 document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===page));
 title.textContent=titles[page]||titles.overview;
 document.getElementById("sidebar").classList.remove("open");
 if(page==="overview"){content.innerHTML=original;wire();return;}
 const en={ceo:"CEO / 経営戦略",cfo:"CFO / 財務・会計",cmo:"CMO / 集客・販促",coo:"COO / 店舗運営",rnd:"R&D / 商品開発",team:"TEAM / ユーザー管理",settings:"SETTINGS / 設定"};
 content.innerHTML='<div class="eyebrow gold">TORISHIN AI / '+(en[page]||"MANAGEMENT")+'</div><div class="page-placeholder"><h2>'+(navLabels[page]||titles[page])+'</h2><p>Khu vực này sẽ được triển khai ở giai đoạn tiếp theo. / この機能は次の開発段階で実装します。</p><p>Chúng tôi sẽ kết nối dữ liệu và phân quyền trước khi bật chức năng, không hiển thị số liệu minh họa như dữ liệu thật.</p><button id="backHome" class="agent-link" style="background:none;border:0;cursor:pointer">← Quay lại tổng quan</button></div>';
 document.getElementById("backHome").addEventListener("click",()=>openPage("overview"));
}
function wire(){document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>openPage(el.dataset.page)));document.getElementById("menuToggle")?.addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));}
wire();
