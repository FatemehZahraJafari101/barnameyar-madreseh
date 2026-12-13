const $ = s => document.querySelector(s);
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
let lessons = read("barnameyar_lessons"), homework = read("barnameyar_homework");
const days = ["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه"];
const fa = n => new Intl.NumberFormat("fa-IR").format(n);
const save = () => { localStorage.setItem("barnameyar_lessons",JSON.stringify(lessons)); localStorage.setItem("barnameyar_homework",JSON.stringify(homework)); render(); };
const dateText = d => d ? new Date(d+"T00:00:00").toLocaleDateString("fa-IR") : "";
$("#today").textContent = new Date().toLocaleDateString("fa-IR",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
function render(){
  $("#lessonCount").textContent=fa(lessons.length); $("#homeworkCount").textContent=fa(homework.length);
  $("#doneCount").textContent=fa(homework.filter(x=>x.done).length);
  const day=$("#dayFilter").value;
  const shown=lessons.filter(x=>day==="همه"||x.day===day).sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.start.localeCompare(b.start));
  $("#lessonList").innerHTML=shown.length?shown.map(x=>`<div class="item"><div class="item-main"><div class="item-title">${esc(x.subject)}</div><div class="item-meta">${x.day} · ${x.start} تا ${x.end}${x.note?" · "+esc(x.note):""}</div></div><div class="item-actions"><span class="pill">${x.day}</span><button class="small-btn danger" data-delete-lesson="${x.id}">حذف</button></div></div>`).join(""):'<div class="empty">هنوز درسی ثبت نشده است. از «افزودن درس» شروع کن.</div>';
  const status=$("#statusFilter").value;
  const hw=homework.filter(x=>status==="همه"||(status==="انجام‌شده"&&x.done)||(status==="در انتظار"&&!x.done)).sort((a,b)=>a.due.localeCompare(b.due));
  $("#homeworkList").innerHTML=hw.length?hw.map(x=>`<div class="item"><div class="item-main"><div class="item-title">${esc(x.title)}</div><div class="item-meta">${esc(x.subject)} · مهلت: ${dateText(x.due)}${x.note?" · "+esc(x.note):""}</div></div><div class="item-actions"><span class="pill ${x.done?"":"wait"}">${x.done?"انجام‌شده":"در انتظار"}</span><button class="small-btn" data-toggle="${x.id}">${x.done?"بازگردانی":"انجام شد"}</button><button class="small-btn danger" data-delete-homework="${x.id}">حذف</button></div></div>`).join(""):'<div class="empty">تکلیفی برای نمایش وجود ندارد.</div>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("#openLesson").onclick=()=>$("#lessonDialog").showModal(); $("#openHomework").onclick=()=>$("#homeworkDialog").showModal();
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$("#"+b.dataset.close).close());
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===b));$("#schedulePanel").classList.toggle("hidden",b.dataset.tab!=="schedule");$("#homeworkPanel").classList.toggle("hidden",b.dataset.tab!=="homework");});
$("#dayFilter").onchange=render; $("#statusFilter").onchange=render;
$("#lessonForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);lessons.push({id:Date.now(),day:f.get("day"),subject:f.get("subject").trim(),start:f.get("start"),end:f.get("end"),note:f.get("note").trim()});e.target.reset();$("#lessonDialog").close();save();};
$("#homeworkForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);homework.push({id:Date.now(),title:f.get("title").trim(),subject:f.get("subject").trim(),due:f.get("due"),note:f.get("note").trim(),done:false});e.target.reset();$("#homeworkDialog").close();save();};
document.addEventListener("click",e=>{const t=e.target;if(t.dataset.deleteLesson){lessons=lessons.filter(x=>x.id!=t.dataset.deleteLesson);save();}if(t.dataset.deleteHomework){homework=homework.filter(x=>x.id!=t.dataset.deleteHomework);save();}if(t.dataset.toggle){homework=homework.map(x=>x.id==t.dataset.toggle?{...x,done:!x.done}:x);save();}});
render();