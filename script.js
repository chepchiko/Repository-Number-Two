const workouts=[
{id:1,name:"Силовая тренировка",category:"СИЛА",duration:"60 мин",level:"Средний",calories:"450 ккал",image:"https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900",description:"Развивай стойкость. Расширяй горизонты."},
{id:2,name:"Хатха-йога",category:"ЙОГА",duration:"45 мин",level:"Для всех уровней",calories:"250 ккал",image:"https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=900",description:"Найди баланс. Почувствуй энергию."},
{id:3,name:"Бокс",category:"БОКС",duration:"50 мин",level:"Продвинутый",calories:"600 ккал",image:"https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=900",description:"Тренируй разум. Становись сильнее."},
{id:4,name:"Интервальная тренировка",category:"HIIT",duration:"40 мин",level:"Средний",calories:"500 ккал",image:"https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900",description:"Максимальная интенсивность. Максимальный результат."}
];
const trainers=[
{name:"Анатолий Чупров",specialty:"ТРЕНЕР ПО СИЛОВЫМ",experience:"8 лет опыта",image:"https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=600"},
{name:"Наталья Бурнашева",specialty:"ИНСТРУКТОР ПО ЙОГЕ",experience:"6 лет опыта",image:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600"},
{name:"Ахмат Мухамедалиев",specialty:"ТРЕНЕР ПО БОКСУ",experience:"10 лет опыта",image:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600"}];
const schedule=[
{time:"08:00",name:"Утренняя HIIT",trainer:"Алекс Морган",type:"HIIT",seats:4},
{time:"10:30",name:"Хатха-йога",trainer:"Сара Уилсон",type:"ЙОГА",seats:6},
{time:"14:00",name:"Занятие по боксу",trainer:"Дэвид Картер",type:"БОКС",seats:2},
{time:"18:00",name:"Силовая тренировка",trainer:"Алекс Морган",type:"СИЛА",seats:5}];
const $=s=>document.querySelector(s);
let activeFilter="ВСЕ",selectedWorkout=null,selectedTime="",accountMode="register";
const read=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const users=()=>read("pulseUsers",[]);
const currentUser=()=>read("pulseCurrentUser",null);
function renderWorkouts(){
 const filters=["ВСЕ","СИЛА","ЙОГА","БОКС","HIIT"];
 $("#filters").innerHTML=filters.map(f=>`<button class="filter ${activeFilter===f?"active":""}" data-filter="${f}">${f}</button>`).join("");
 const list=activeFilter==="ВСЕ"?workouts:workouts.filter(w=>w.category===activeFilter);
 $("#workoutGrid").innerHTML=list.map(w=>`<article class="workout-card"><div class="workout-image"><img src="${w.image}" alt="${w.name}" loading="lazy" onerror="this.style.display='none'"><span class="category-tag">${w.category}</span><span class="duration-tag">◷ ${w.duration}</span></div><div class="workout-info"><h3>${w.name}</h3><p>${w.description}</p><div class="workout-details"><span>${w.level}</span><span>${w.calories}</span></div><button class="book-button" data-book="${w.id}">Записаться <span>↗</span></button></div></article>`).join("");
}
function renderTrainers(){$("#trainerGrid").innerHTML=trainers.map((t,i)=>`<article class="trainer-card"><div class="trainer-image"><img src="${t.image}" alt="${t.name}" loading="lazy" onerror="this.style.display='none'"><span>0${i+1}</span></div><div class="trainer-info"><div><span>${t.specialty}</span><h3>${t.name}</h3><p>${t.experience}</p></div><span>↗</span></div></article>`).join("")}
function renderSchedule(){$("#scheduleList").innerHTML=schedule.map(s=>`<div class="schedule-row"><div class="schedule-time">◷ ${s.time}</div><div class="schedule-main"><span>${s.type}</span><h3>${s.name}</h3><p>${s.trainer}</p></div><div class="schedule-seats">Осталось мест: ${s.seats}</div><button class="schedule-book" data-schedule="${s.type}" aria-label="Записаться">↗</button></div>`).join("")}
function renderAccountButton(){const u=currentUser();$("#accountOpen").textContent=u?`Привет, ${u.name.split(" ")[0]}`:"Войти / Регистрация";renderBookings()}
function renderBookings(){
 const u=currentUser(),list=$("#myBookingsList");
 if(!u){list.innerHTML='<div class="empty-bookings">Войди или зарегистрируйся, чтобы увидеть свои записи.<br><button class="book-button" id="bookingsLogin">Открыть личный кабинет ↗</button></div>';return}
 const items=read("pulseBookings",[]).filter(b=>b.email.toLowerCase()===u.email.toLowerCase()).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 if(!items.length){list.innerHTML='<div class="empty-bookings">Пока нет забронированных занятий.<br>Выбери тренировку выше и запишись на первое занятие.</div>';return}
 list.innerHTML=items.map((b,i)=>`<article class="booking-history-card"><div><h3>${b.workout}</h3><p>${b.name} · ${b.email}</p><small>Заявка № ${String(i+1).padStart(3,"0")}</small></div><div class="booking-history-date">${formatDate(b.date)} · ${b.time}</div><button class="cancel-booking" data-cancel="${b.id}">Отменить запись</button></article>`).join("");
}
function formatDate(value){if(!value)return "";return new Date(value+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})}
function openBooking(w){selectedWorkout=w;selectedTime="";$("#selectedWorkoutName").textContent=w.name;$("#selectedWorkoutMeta").textContent=`${w.duration} · ${w.level}`;$("#bookingDate").min=new Date().toISOString().slice(0,10);$("#bookingForm").reset();const u=currentUser();if(u){$("#bookingName").value=u.name;$("#bookingEmail").value=u.email}$("#timeOptions").innerHTML=["08:00","10:30","14:00","18:00"].map(t=>`<button type="button" class="time-option" data-time="${t}">${t}</button>`).join("");$("#bookingFormArea").hidden=false;$("#successMessage").hidden=true;$("#bookingModal").hidden=false}
function closeBooking(){$("#bookingModal").hidden=true}
function openAccount(mode="register"){accountMode=mode;$("#accountModal").hidden=false;renderAccountMode();const u=currentUser();$("#logoutButton").hidden=!u;if(u){$("#accountName").value=u.name;$("#accountEmail").value=u.email}}
function closeAccount(){$("#accountModal").hidden=true}
function renderAccountMode(){const logged=!!currentUser();document.querySelectorAll(".account-tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===accountMode));$("#accountTitle").innerHTML=accountMode==="register"?'СОЗДАЙ <span>АККАУНТ.</span>':'С РАДОСТЬЮ <span>СНОВА ВИДЕТЬ.</span>';$("#accountName").parentElement;$("#accountName").closest("form").querySelector('label[for="accountName"]').hidden=accountMode==="login";$("#accountName").hidden=accountMode==="login";$("#accountPassword").value="";$("#accountHint").textContent=accountMode==="register"?"Создай аккаунт, чтобы видеть свои записи на этом устройстве.":"Введи почту и пароль, указанные при регистрации.";$("#accountSubmit").innerHTML=(accountMode==="register"?"Зарегистрироваться":"Войти")+" <span>→</span>";$("#logoutButton").hidden=!logged}
document.addEventListener("click",e=>{
 const f=e.target.closest("[data-filter]");if(f){activeFilter=f.dataset.filter;renderWorkouts()}
 const b=e.target.closest("[data-book]");if(b)openBooking(workouts.find(w=>w.id===Number(b.dataset.book)));
 const s=e.target.closest("[data-schedule]");if(s)openBooking(workouts.find(w=>w.category===s.dataset.schedule)||workouts[0]);
 const t=e.target.closest("[data-time]");if(t){selectedTime=t.dataset.time;document.querySelectorAll(".time-option").forEach(x=>x.classList.toggle("selected",x===t))}
 const tab=e.target.closest("[data-tab]");if(tab){accountMode=tab.dataset.tab;renderAccountMode()}
 const cancel=e.target.closest("[data-cancel]");if(cancel){const all=read("pulseBookings",[]);save("pulseBookings",all.filter(x=>x.id!==cancel.dataset.cancel));renderBookings()}
 if(e.target.id==="bookingsLogin")openAccount("login");
});
$("#mobileMenu").addEventListener("click",()=>$("#navLinks").classList.toggle("open"));
$("#navLinks").addEventListener("click",e=>{if(e.target.closest("a"))$("#navLinks").classList.remove("open")});
$("#accountOpen").addEventListener("click",()=>openAccount(currentUser()?"login":"register"));
$("#accountClose").addEventListener("click",closeAccount);
$("#logoutButton").addEventListener("click",()=>{localStorage.removeItem("pulseCurrentUser");closeAccount();renderAccountButton()});
$("#accountModal").addEventListener("click",e=>{if(e.target.id==="accountModal")closeAccount()});
$("#accountForm").addEventListener("submit",e=>{
 e.preventDefault();const name=$("#accountName").value.trim(),email=$("#accountEmail").value.trim().toLowerCase(),password=$("#accountPassword").value;
 if(accountMode==="register"){
  if(users().some(u=>u.email===email)){alert("Аккаунт с такой почтой уже существует. Перейди во вкладку «Вход».");return}
  const user={name,email,password};save("pulseUsers",[...users(),user]);save("pulseCurrentUser",{name,email});alert("Регистрация прошла успешно! Добро пожаловать в PULSE.");
 }else{
  const found=users().find(u=>u.email===email&&u.password===password);if(!found){alert("Не удалось найти аккаунт с такими данными. Проверь почту и пароль.");return}
  save("pulseCurrentUser",{name:found.name,email:found.email});alert("Ты успешно вошёл в личный кабинет!");
 }
 closeAccount();renderAccountButton();
});
$("#modalClose").addEventListener("click",closeBooking);$("#doneButton").addEventListener("click",closeBooking);
$("#bookingModal").addEventListener("click",e=>{if(e.target.id==="bookingModal")closeBooking()});
$("#bookingForm").addEventListener("submit",e=>{
 e.preventDefault();if(!selectedTime){alert("Пожалуйста, выбери время занятия.");return}
 const name=$("#bookingName").value.trim(),email=$("#bookingEmail").value.trim().toLowerCase(),date=$("#bookingDate").value;
 const booking={id:Date.now().toString(),workout:selectedWorkout.name,date,time:selectedTime,name,email};
 const all=read("pulseBookings",[]);all.push(booking);save("pulseBookings",all);
 $("#successDetails").innerHTML=`<strong>${booking.workout}</strong><span>${formatDate(booking.date)} · ${booking.time}</span><span>${booking.name}</span>`;
 $("#bookingFormArea").hidden=true;$("#successMessage").hidden=false;
 if(currentUser()&&currentUser().email===email)renderBookings();
});
renderWorkouts();renderTrainers();renderSchedule();renderAccountButton();
