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
 if(page==="overview"){content.innerHTML=original;wire();return;}
 if(page==="cfo"){content.innerHTML=cfoView();document.getElementById("cfoMonth").addEventListener("change",()=>{document.querySelector(".data-footnote").textContent="Đang chờ API tài chính bảo mật cho kỳ "+document.getElementById("cfoMonth").value+".";});return;}
 const en={ceo:"CEO / 経営戦略",cfo:"CFO / 財務・会計",cmo:"CMO / 集客・販促",coo:"COO / 店舗運営",rnd:"R&D / 商品開発",team:"TEAM / ユーザー管理",settings:"SETTINGS / 設定"};
 content.innerHTML='<div class="eyebrow gold">TORISHIN AI / '+(en[page]||"MANAGEMENT")+'</div><div class="page-placeholder"><h2>'+(navLabels[page]||titles[page])+'</h2><p>Khu vực này sẽ được triển khai ở giai đoạn tiếp theo. / この機能は次の開発段階で実装します。</p><p>Chúng tôi sẽ kết nối dữ liệu và phân quyền trước khi bật chức năng, không hiển thị số liệu minh họa như dữ liệu thật.</p><button id="backHome" class="agent-link" style="background:none;border:0;cursor:pointer">← Quay lại tổng quan</button></div>';
 document.getElementById("backHome").addEventListener("click",()=>openPage("overview"));
}
function wire(){document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>openPage(el.dataset.page)));document.getElementById("menuToggle")?.addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));}
wire();

/* ===== Dữ liệu thật từ Firebase (chỉ đọc) ===== */
const DB="https://torishin-ace11-default-rtdb.asia-southeast1.firebasedatabase.app/torishin_rev";
let live=null, liveErr="", sel=null, page="overview";
const money=n=>Math.round(n).toLocaleString("vi-VN")+" ₫";
const val=v=>{const x=v&&typeof v==="object"?(v.v??v.val??v.amount):v;return Number(x)||0};
const sumRow=r=>Object.values(r||{}).reduce((s,v)=>s+val(v),0);
function monthStats(m){
  const d=live.data[m.id]||{}, days=[];
  for(let i=0;i<m.days;i++){
    const rev=val(d.doanhThu?.[i]?.rev), food=sumRow(d.thucPham?.[i]), drink=sumRow(d.ruou?.[i]);
    if(rev||food||drink) days.push({day:i+1,rev,food,drink});
  }
  const t=k=>days.reduce((s,x)=>s+x[k],0), rev=t("rev"), food=t("food"), drink=t("drink");
  const sold=days.filter(x=>x.rev);
  return {days,rev,food,drink,cost:food+drink,gross:rev-food-drink,rate:rev?(food+drink)/rev*100:null,avg:sold.length?rev/sold.length:0,sold};
}
const months=()=>Object.values(live.months||{}).filter(m=>m&&live.data[m.id]).sort((a,b)=>a.year-b.year||a.num-b.num);
function current(){
  const all=months();
  return all.find(m=>m.id===sel)||[...all].reverse().find(m=>monthStats(m).rev)||all[all.length-1];
}
function findings(m,s){
  const out=[];
  if(!s.sold.length) return ["Kỳ này chưa có doanh thu được nhập."];
  if(s.rate>35) out.push(`Tiền mua hàng chiếm ${s.rate.toFixed(1)}% doanh thu (ngưỡng tạm 35%). Kiểm tra tồn kho, hao hụt và giá nhập.`);
  if(!s.cost) out.push("Chưa nhập chi phí mua hàng, chưa đánh giá được lãi gộp.");
  const prev=months()[months().indexOf(m)-1];
  if(prev){const p=monthStats(prev);if(p.avg){const c=(s.avg/p.avg-1)*100;out.push(`Doanh thu trung bình ngày ${c>=0?"tăng":"giảm"} ${Math.abs(c).toFixed(1)}% so với ${prev.id}.`);}}
  const low=s.sold.filter(x=>x.rev<s.avg*0.6).map(x=>x.day);
  if(low.length) out.push(`Ngày bán yếu (dưới 60% trung bình): ${low.join(", ")}.`);
  const last=s.sold[s.sold.length-1].day, miss=[];
  for(let i=1;i<last;i++) if(!s.sold.some(x=>x.day===i)) miss.push(i);
  if(miss.length) out.push(`Thiếu doanh thu ngày: ${miss.join(", ")} (ngày nghỉ hoặc chưa nhập).`);
  return out;
}
function paint(){
  if(page!=="overview"&&page!=="cfo"&&page!=="ceo") return;
  const set=(el,t)=>{if(el)el.textContent=t};
  const m=live&&current();
  if(!m){
    const msg=liveErr||(live?"Firebase chưa có dữ liệu tháng nào":"Đang tải dữ liệu…");
    document.querySelectorAll(".metric-note").forEach(e=>e.textContent=msg);
    return;
  }
  const s=monthStats(m), label=`${m.id}/${m.year}`;
  if(page==="overview"){
    const v=document.querySelectorAll(".metric-value"), n=document.querySelectorAll(".metric-note");
    [money(s.rev),money(s.cost),money(s.gross),"Đã kết nối"].forEach((t,i)=>set(v[i],t));
    [`${label} · ${s.sold.length} ngày có doanh thu`,"Thực phẩm + đồ uống","Lãi gộp, chưa trừ lương, thuê, điện nước","Đọc từ Firebase"].forEach((t,i)=>set(n[i],t));
  }
  if(page==="cfo"){
    const pick=document.getElementById("cfoMonth");
    pick.replaceChildren(...months().map(x=>new Option(`Tháng ${x.num} / ${x.year}`,x.id,false,x.id===m.id)));
    pick.onchange=()=>{sel=pick.value;paint()};
    const map={cfoRevenue:s.rev,cfoCosts:s.cost,cfoProfit:s.gross,cfoFood:s.food,cfoDrink:s.drink,cfoTotal:s.cost};
    Object.entries(map).forEach(([id,x])=>set(document.getElementById(id),money(x)));
    set(document.getElementById("cfoCostRate"),s.rate===null?"—":s.rate.toFixed(1)+"%");
    set(document.getElementById("cfoOther"),"Chưa có dữ liệu");
    set(document.querySelector(".data-footnote"),"Lợi nhuận hiển thị là lãi gộp: chưa trừ lương, thuê, điện nước.");
    document.getElementById("cfoDailyRows").replaceChildren(...s.days.map(x=>{
      const tr=document.createElement("tr");
      [`${x.day}/${m.num}`,money(x.rev),"—","—","—",x.rev?"Đã nhập":"Thiếu doanh thu"].forEach(t=>{const td=document.createElement("td");td.textContent=t;tr.append(td)});
      return tr;
    }));
    const box=document.querySelector(".ai-empty");
    box.replaceChildren(...findings(m,s).map(t=>{const p=document.createElement("p");p.textContent=t;return p}));
    set(document.querySelector(".badge-soft"),"Phân tích tự động theo quy tắc");
  }
  if(page==="ceo"){
    const box=document.querySelector(".page-placeholder");
    const h=document.createElement("h2"), ul=document.createElement("ul"), b=document.createElement("button");
    h.textContent=`Tình hình ${label}`;
    findings(m,s).forEach(t=>{const li=document.createElement("li");li.textContent=t;ul.append(li)});
    b.className="agent-link"; b.textContent="Sao chép báo cáo để hỏi AI";
    b.onclick=()=>navigator.clipboard.writeText(`Bạn là CEO điều hành nhà hàng yakitori. Đề xuất 3 việc ưu tiên, nói rõ dữ liệu còn thiếu.\nKỳ ${label}: doanh thu ${money(s.rev)}, mua hàng ${money(s.cost)}, lãi gộp ${money(s.gross)}.\n${findings(m,s).join("\n")}`).then(()=>b.textContent="Đã sao chép");
    box.replaceChildren(h,ul,b);
  }
}
const baseOpen=openPage;
openPage=p=>{page=p;baseOpen(p);paint()};
async function load(){
  try{
    const get=async k=>{const r=await fetch(`${DB}/${k}.json`);if(!r.ok)throw new Error(r.status);return r.json()};
    const [mo,data]=await Promise.all([get("months"),get("data")]);
    live={months:mo||{},data:data||{}}; liveErr="";
  }catch(e){liveErr="Không đọc được Firebase ("+e.message+")";}
  paint();
}
paint(); load(); setInterval(load,300000);

/* ===== Bộ não AI (gọi qua Cloudflare Worker) ===== */
const BRAIN_URL="https://torishin-brain.cungchiasetamtrangbuon.workers.dev/"; // dán địa chỉ Worker vào đây
const ROLES={ceo:"CEO",cfo:"CFO",cmo:"CMO",coo:"COO",rnd:"R&D"}, answers={};
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const node=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const TASK=/^[\s>•*\-\d.)]*VIỆC:.*$/gm;
let xlsxLoading;
const loadXLSX=()=>xlsxLoading||=new Promise((ok,fail)=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";t.onload=()=>ok(window.XLSX);t.onerror=()=>{xlsxLoading=null;fail(new Error("không tải được bộ đọc Excel"))};document.head.append(t)});
function brainPanel(role){
  const panel=node("section"); panel.className="panel"; panel.style.cssText="padding:18px;margin-top:16px";
  const q=node("textarea"), ask=node("button","Hỏi "+ROLES[role]), out=node("div"), list=node("div");
  q.placeholder="Câu hỏi (để trống để AI tự đánh giá)"; q.style.cssText="width:100%;min-height:70px;font:inherit;padding:8px;box-sizing:border-box";
  ask.style.cssText="font:inherit;font-weight:600;padding:8px 18px;background:#a8321f;color:#fff;border:0;border-radius:6px;cursor:pointer"; out.style.cssText="white-space:pre-wrap;margin:12px 0";
  let file=null;
  const pickBox=node("div"), pick=node("input"), info=node("p");
  pick.type="file"; pick.accept=".xlsx,.xls,.csv";
  pick.onchange=async()=>{
    file=null; sheets.hidden=true; const f=pick.files[0]; if(!f){info.textContent="";return}
    info.textContent="Đang đọc file…";
    try{
      const X=await loadXLSX(), wb=X.read(await f.arrayBuffer());
      const csv=n=>"## "+n+"\n"+X.utils.sheet_to_csv(wb.Sheets[n],{blankrows:false}).replace(/,+$/gm,"");
      const use=()=>{
        const names=sheets.value?[sheets.value]:wb.SheetNames, all=names.map(csv).join("\n");
        file={ten_file:f.name,noi_dung:all.slice(0,100000)};
        info.textContent=all.length>100000?"Phần đã chọn quá dài ("+all.length+" ký tự): hãy chọn từng sheet.":"Đã đọc "+names.length+" sheet ("+all.length+" ký tự). Bấm Hỏi R&D.";
      };
      sheets.replaceChildren(new Option("Tất cả sheet",""),...wb.SheetNames.map(n=>new Option(n,n)));
      sheets.onchange=use; sheets.hidden=false; use();
    }catch(e){info.textContent="Không đọc được file: "+e.message}
  };
  const sheets=node("select"); sheets.hidden=true; sheets.style.cssText="display:block;margin-top:8px;font:inherit;padding:4px";
  pickBox.append(node("p","File cost (Excel hoặc CSV)"),pick,sheets,info);
  function drawTasks(){
    const tasks=store.get("ts_tasks",[]);
    list.replaceChildren(node("h3","Việc đã giao"),...tasks.map((t,i)=>{const p=node("p",(t.done?"✓ ":"• ")+t.text+" "),b=node("button",t.done?"Mở lại":"Xong"),x=node("button","Xóa");
      b.onclick=()=>{t.done=!t.done;store.set("ts_tasks",tasks);drawTasks()};x.onclick=()=>{tasks.splice(i,1);store.set("ts_tasks",tasks);drawTasks()};p.append(b,x);return p}));
  }
  function show(){
    const text=answers[role]||""; out.replaceChildren(node("div",text.replace(TASK,"").trim()));
    (text.match(TASK)||[]).forEach(line=>{const t=line.replace(/^.*?VIỆC:/,"").replace(/\*\*/g,"").trim(),p=node("p",t+" "),b=node("button","Duyệt");
      b.onclick=()=>{store.set("ts_tasks",[...store.get("ts_tasks",[]),{text:t,done:false}]);b.disabled=true;drawTasks()};p.append(b);out.append(p)});
  }
  ask.onclick=async()=>{
    if(!BRAIN_URL){out.textContent="Chưa cài địa chỉ bộ não (BRAIN_URL).";return}
    if(!live&&!file){out.textContent="Chưa tải được số liệu.";return}
    let code=store.get("ts_code","")||prompt("Nhập mã quản lý"); if(!code)return;
    ask.disabled=true; out.textContent="Đang phân tích…";
    try{
      const data=file?{file_cost:file}:months().filter(m=>monthStats(m).rev).slice(-3).map(m=>{const s=monthStats(m);return{thang:`${m.num}/${m.year}`,doanh_thu:s.rev,thuc_pham:s.food,do_uong:s.drink,ngay:s.days.map(d=>[d.day,d.rev,d.food,d.drink])}});
      const r=await fetch(BRAIN_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,role,question:q.value,data,tasks:store.get("ts_tasks",[])})});
      const j=await r.json();
      if(r.status===401)store.set("ts_code",""); else store.set("ts_code",code);
      if(!r.ok)throw new Error(j.error||r.status);
      answers[role]=j.text; show();
    }catch(e){out.textContent="Lỗi: "+e.message}
    ask.disabled=false;
  };
  panel.append(node("h2","Bộ não AI · "+ROLES[role]),...(role==="rnd"?[pickBox]:[]),q,ask,out,list); drawTasks(); show();
  return panel;
}
const paintedOpen=openPage;
openPage=p=>{paintedOpen(p);if(ROLES[p]){if(p!=="ceo"&&p!=="cfo")document.querySelector(".page-placeholder")?.replaceChildren();content.append(brainPanel(p))}};
