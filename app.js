window.addEventListener('error',e=>{
  alert('Nesco error: '+e.message+' | Line: '+e.lineno);
});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='nesco-data-v1';
let data={tasks:[],notes:[],theme:'dark',xp:0};
try{data={...data,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
if(!Array.isArray(data.tasks))data.tasks=[];
if(!Array.isArray(data.notes))data.notes=[];
data.xp=Math.max(0,Number(data.xp)||0);
let filter='all',timerTotal=1500,timerLeft=1500,timerId=null;

const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){toast('Storage is full. Export your data.')}};

function toast(msg){
  const el=$('#toast');
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t=setTimeout(()=>el.classList.remove('show'),2100);
}

function escapeHTML(s){
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function go(page){
  $$('.page').forEach(p=>p.classList.toggle('active',p.id===page+'Page'));
  $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  window.scrollTo(0,0);
  if(page==='tasks')renderTasks();
  if(page==='notes')renderNotes();
}

$$('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));

function renderXP(){
  const xp=Number(data.xp)||0;
  const level=Math.floor(xp/100)+1;
  const progress=xp%100;
  $('#xpTotal').textContent=xp+' XP';
  $('#xpLevel').textContent='Level '+level;
  $('#xpProgress').textContent=progress+' / 100 XP';
  $('#xpBar').style.width=progress+'%';
}

function render(){
  const total=data.tasks.length;
  const done=data.tasks.filter(t=>t.done).length;
  const pct=total?Math.round(done/total*100):0;
  $('#progressText').innerHTML=pct+'% <small>completed</small>';
  $('#progressNumber').textContent=pct+'%';
  $('#progressBar').style.width=pct+'%';
  $('#progressRing').style.background=`conic-gradient(var(--accent) ${pct*3.6}deg,#3b394b 0deg)`;
  $('#doneCount').textContent=done;
  $('#leftCount').textContent=total-done;
  $('#noteCount').textContent=data.notes.length;
  $('#todayLabel').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date()).toUpperCase();
  renderHomeTasks();
  renderTasks();
  renderNotes();
  renderXP();
}

function taskHTML(t){
  return `<div class="task-row ${t.done?'done':''}"><button class="task-check" data-toggle="${t.id}" aria-label="Toggle task"></button><span class="task-name">${escapeHTML(t.text)}</span><button class="delete-btn" data-delete-task="${t.id}" aria-label="Delete task">×</button></div>`;
}

function renderHomeTasks(){
  const list=data.tasks.filter(t=>!t.done).slice(0,3);
  $('#homeTasks').innerHTML=list.length?list.map(taskHTML).join(''):'<div class="empty">Nothing on your list. Add a task and start small.</div>';
  wireTaskButtons();
}

function renderTasks(){
  const arr=data.tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done));
  $('#taskList').innerHTML=arr.length?arr.map(taskHTML).join(''):'<div class="empty">No tasks here yet. Add one above.</div>';
  wireTaskButtons();
}

function wireTaskButtons(){
  $$('[data-toggle]').forEach(b=>b.onclick=()=>{
    const t=data.tasks.find(x=>x.id==b.dataset.toggle);
    if(!t)return;
    if(!t.done){
      t.done=true;
      if(!t.xpAwarded){
        data.xp=(Number(data.xp)||0)+10;
        t.xpAwarded=true;
        toast('+10 XP earned!');
      }
    }else{
      t.done=false;
      t.xpAwarded=false;
    }
    save();
    render();
  });

  $$('[data-delete-task]').forEach(b=>b.onclick=()=>{
    data.tasks=data.tasks.filter(x=>x.id!=b.dataset.deleteTask);
    save();
    render();
    toast('Task deleted');
  });
}

$('#taskForm').addEventListener('submit',e=>{
  e.preventDefault();
  const text=$('#taskInput').value.trim();
  if(!text)return;
  data.tasks.unshift({id:Date.now(),text,done:false});
  $('#taskInput').value='';
  save();
  render();
  toast('Task added');
});

$$('.filter').forEach(b=>b.onclick=()=>{
  filter=b.dataset.filter;
  $$('.filter').forEach(x=>x.classList.toggle('active',x===b));
  renderTasks();
});

$('#noteForm').addEventListener('submit',e=>{
  e.preventDefault();
  const title=$('#noteTitle').value.trim();
  const body=$('#noteBody').value.trim();
  if(!title||!body){toast('Add a title and some text');return}
  data.notes.unshift({id:Date.now(),title,body,date:new Date().toISOString()});
  $('#noteTitle').value='';
  $('#noteBody').value='';
  save();
  render();
  toast('Note saved');
});

function renderNotes(){
  $('#notesTotal').textContent=data.notes.length+' saved';
  $('#notesList').innerHTML=data.notes.length?data.notes.map(n=>`<article class="note-card"><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.body)}</p><button class="delete-btn" data-delete-note="${n.id}" aria-label="Delete note">×</button></article>`).join(''):'<div class="empty" style="grid-column:1/-1">Your notes will live here.</div>';
  $$('[data-delete-note]').forEach(b=>b.onclick=()=>{
    data.notes=data.notes.filter(n=>n.id!=b.dataset.deleteNote);
    save();
    render();
    toast('Note deleted');
  });
}

function setTheme(){
  document.body.classList.toggle('light',data.theme==='light');
  save();
}

$('#themeBtn').onclick=$('#appearanceBtn').onclick=()=>{
  data.theme=data.theme==='dark'?'light':'dark';
  setTheme();
};

$('#exportBtn').onclick=()=>{
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='nesco-backup.json';
  a.click();
  URL.revokeObjectURL(url);
  toast('Backup downloaded');
};

$('#clearBtn').onclick=()=>{
  if(confirm('Delete all Nesco tasks and notes from this device? This cannot be undone.')){
    data.tasks=[];
    data.notes=[];
    save();
    render();
    toast('Local data cleared');
  }
};

function showTimer(){
  const m=Math.floor(timerLeft/60),s=timerLeft%60;
  $('#timerDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  const progress=timerTotal?timerLeft/timerTotal:1;
  $('#timerCircle').style.strokeDashoffset=603*(1-progress);
}

function stopTimer(){
  clearInterval(timerId);
  timerId=null;
  $('#timerStart').textContent='Resume';
}

function resetTimer(){
  stopTimer();
  timerLeft=timerTotal;
  $('#timerStart').textContent='Start focus';
  $('#timerStatus').textContent='READY WHEN YOU ARE';
  showTimer();
}

$$('.mode').forEach(b=>b.onclick=()=>{
  $$('.mode').forEach(x=>x.classList.toggle('active',x===b));
  timerTotal=Number(b.dataset.minutes)*60;
  resetTimer();
});

$('#timerStart').onclick=()=>{
  if(timerId){stopTimer();return}
  $('#timerStart').textContent='Pause';
  $('#timerStatus').textContent='STAY IN THE MOMENT';
  timerId=setInterval(()=>{
    timerLeft--;
    showTimer();
    if(timerLeft<=0){
      stopTimer();
      $('#timerStatus').textContent='SESSION COMPLETE';
      $('#timerStart').textContent='Start again';
      if(navigator.vibrate)navigator.vibrate([150,80,150]);
      toast('Focus session complete!');
    }
  },1000);
};

$('#timerReset').onclick=resetTimer;

setTheme();
render();
showTimer();

if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
