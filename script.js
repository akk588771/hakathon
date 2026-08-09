const KEY="fitTrackUsers", SESSION="fitTrackSession";
const today=()=>new Date().toISOString().slice(0,10);
const loadUsers=()=>JSON.parse(localStorage.getItem(KEY)||"{}");
const saveUsers=u=>localStorage.setItem(KEY,JSON.stringify(u));
const getUser=()=>{const email=localStorage.getItem(SESSION);return email?loadUsers()[email]:null};
const saveUser=u=>{const users=loadUsers();users[u.email]=u;saveUsers(users)};
const freshUser=(name,email,password)=>({name,email,password,goal:"Maintain Weight",bmiHistory:[],calorieHistory:[],workoutPlan:"Beginner",daily:{},chat:[{from:"bot",text:"Hi! I’m FitBot. Ask me about workouts, water, diet, or motivation."}]});
const dateData=u=>u.daily[today()] ||= {habits:{sleep:false,junk:false,stretch:false},water:0,meals:0,workouts:0};
const $=id=>document.getElementById(id);
let user=getUser();

function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}
function showApp(){user=getUser();if(!user){$("authScreen").classList.remove("hidden");$("app").classList.add("hidden");return}$("authScreen").classList.add("hidden");$("app").classList.remove("hidden");renderAll()}
function renderAll(){user=getUser();dateData(user);saveUser(user);$("welcomeName").textContent=user.name;$("userPill").textContent=user.name;$("profileName").value=user.name;$("profileEmail").value=user.email;$("profileGoal").value=user.goal;renderDashboard();renderBMI();renderCalories();renderWorkout();renderDiet();renderHabits();renderChat();updateStreak()}
function switchSection(id){document.querySelectorAll(".section").forEach(s=>s.classList.toggle("active",s.id===id));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.section===id));$("pageTitle").textContent=id[0].toUpperCase()+id.slice(1);if(id==="dashboard")renderDashboard()}

document.querySelectorAll(".auth-tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".auth-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("loginForm").classList.toggle("hidden",b.dataset.auth!=="login");$("registerForm").classList.toggle("hidden",b.dataset.auth!=="register")});
$("registerForm").onsubmit=e=>{e.preventDefault();const name=$("registerName").value.trim(),email=$("registerEmail").value.trim().toLowerCase(),password=$("registerPassword").value;const users=loadUsers();if(users[email]){$("registerMsg").textContent="An account with this email already exists.";return}const u=freshUser(name,email,password);users[email]=u;saveUsers(users);localStorage.setItem(SESSION,email);toast("Account created!");showApp()};
$("loginForm").onsubmit=e=>{e.preventDefault();const email=$("loginEmail").value.trim().toLowerCase(),password=$("loginPassword").value,u=loadUsers()[email];if(!u||u.password!==password){$("loginMsg").textContent="Invalid email or password.";return}localStorage.setItem(SESSION,email);$("loginMsg").textContent="";showApp()};
$("logoutBtn").onclick=()=>{localStorage.removeItem(SESSION);showApp()};
document.querySelectorAll(".nav-btn").forEach(b=>b.onclick=()=>switchSection(b.dataset.section));

function setGoal(goal){user.goal=goal;saveUser(user);document.querySelectorAll(".goal-card").forEach(b=>b.classList.toggle("selected",b.dataset.goal===goal));renderDiet();renderDashboard();$("profileGoal").value=goal;toast("Goal saved: "+goal)}
document.querySelectorAll(".goal-card").forEach(b=>b.onclick=()=>setGoal(b.dataset.goal));

function renderDashboard(){const d=dateData(user),b=user.bmiHistory.at(-1),c=user.calorieHistory.at(-1),done=Object.values(d.habits).filter(Boolean).length;let score=Math.round((Math.min(d.water/8,1)+Math.min(d.meals/3,1)+Math.min(d.workouts/1,1)+done/3)/4*100);$("dashBMI").textContent=b?b.value:"—";$("dashBMICat").textContent=b?b.category:"Not calculated";$("dashCalories").textContent=c?c.value:"—";$("dashWater").textContent=d.water;$("dashWater2").textContent=d.water+"/8";$("dashWorkout").textContent=d.workouts;$("dashMeals").textContent=d.meals;$("dashHabits").textContent=done+"/3";$("dashPercent").textContent=score+"%";$("dashProgress").style.width=score+"%";$("dashStreak").textContent=getStreak();const suggestions={"Weight Loss":"Focus on balanced meals, regular movement, hydration, and sustainable habits.","Weight Gain":"Focus on nutritious meals, adequate protein, recovery, and progressive exercise.","Maintain Weight":"Keep a balanced mix of nutritious food, activity, hydration, and recovery."};$("goalSuggestion").textContent=suggestions[user.goal];document.querySelectorAll(".goal-card").forEach(b=>b.classList.toggle("selected",b.dataset.goal===user.goal))}
function getStreak(){const days=Object.keys(user.daily).filter(k=>{const d=user.daily[k];return Object.values(d.habits||{}).some(Boolean)||d.workouts>0}).sort().reverse();let streak=0,cur=new Date();for(const day of days){const diff=Math.round((new Date(cur.toISOString().slice(0,10))-new Date(day))/86400000);if(diff===0){streak++;cur=new Date(cur-86400000)}else if(diff>0)break}return streak}
function updateStreak(){$("dashStreak").textContent=getStreak()}

$("bmiForm").onsubmit=e=>{e.preventDefault();const h=+$("bmiHeight").value,w=+$("bmiWeight").value,v=+(w/((h/100)**2)).toFixed(1);const category=v<18.5?"Underweight":v<25?"Normal":v<30?"Overweight":"Obese";user.bmiHistory.push({date:today(),value:v,category});saveUser(user);renderBMI();renderDashboard();toast("BMI saved")};
function renderBMI(){const b=user.bmiHistory.at(-1);$("bmiValue").textContent=b?b.value:"—";$("bmiCategory").textContent=b?b.category:"Calculate to see your category.";$("bmiHistory").innerHTML=user.bmiHistory.slice().reverse().map(x=>`<div class="history-item"><span>${x.date}</span><strong>${x.value} — ${x.category}</strong></div>`).join("")||'<p class="muted">No BMI records yet.</p>'}

$("calorieForm").onsubmit=e=>{e.preventDefault();const age=+$("calAge").value,h=+$("calHeight").value,w=+$("calWeight").value,g=$("calGender").value,a=+$("calActivity").value;const bmr=g==="male"?10*w+6.25*h-5*age+5:10*w+6.25*h-5*age-161;const value=Math.round(bmr*a);user.calorieHistory.push({date:today(),value});saveUser(user);renderCalories();renderDashboard();toast("Calories saved")};
function renderCalories(){const c=user.calorieHistory.at(-1);$("calorieValue").textContent=c?c.value:"—";$("calorieHistory").innerHTML=user.calorieHistory.slice().reverse().map(x=>`<div class="history-item"><span>${x.date}</span><strong>${x.value} kcal/day</strong></div>`).join("")||'<p class="muted">No calorie records yet.</p>'}

const plans={Beginner:[["Bodyweight Squats","3 × 10"],["Wall Push-ups","3 × 10"],["Glute Bridges","3 × 12"],["Marching in Place","3 × 30 sec"],["Stretching","5 min"]],Intermediate:[["Squats","4 × 12"],["Push-ups","4 × 10"],["Lunges","3 × 12"],["Plank","3 × 30 sec"],["Jumping Jacks","3 × 30 sec"]],Advanced:[["Squats","4 × 15"],["Push-ups","4 × 15"],["Reverse Lunges","4 × 12"],["Plank","4 × 45 sec"],["Mountain Climbers","4 × 30 sec"]]};
function renderWorkout(){document.querySelectorAll(".plan-btn").forEach(b=>b.classList.toggle("active",b.dataset.plan===user.workoutPlan));$("workoutDetails").innerHTML=plans[user.workoutPlan].map(x=>`<div class="exercise"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join("");const d=dateData(user);$("workoutLogs").innerHTML=d.workouts?`<div class="history-item"><span>${today()}</span><strong>${d.workouts} workout(s) completed</strong></div>`:'<p class="muted">No workout completed today.</p>'}
document.querySelectorAll(".plan-btn").forEach(b=>b.onclick=()=>{user.workoutPlan=b.dataset.plan;saveUser(user);renderWorkout();toast("Workout plan selected")});
$("completeWorkoutBtn").onclick=()=>{dateData(user).workouts++;saveUser(user);renderAll();toast("Workout marked complete")};

const diets={"Weight Loss":{Breakfast:"Oats + fruit + plain yogurt",Lunch:"Grilled chicken/tofu + vegetables + whole grains",Dinner:"Lentils/fish + salad + vegetables",Snacks:"Fruit, yogurt, or a small handful of nuts"},"Weight Gain":{Breakfast:"Eggs + whole-grain toast + fruit + milk",Lunch:"Rice + chicken/beans + vegetables + yogurt",Dinner:"Potatoes/rice + protein + vegetables",Snacks:"Milk, yogurt, fruit, or nut butter"},"Maintain Weight":{Breakfast:"Eggs/oats + fruit + yogurt",Lunch:"Balanced protein + whole grains + vegetables",Dinner:"Protein + vegetables + rice/roti",Snacks:"Fruit, yogurt, or nuts"}};
function renderDiet(){const plan=diets[user.goal]||diets["Maintain Weight"];$("dietIntro").textContent=`Plan for your goal: ${user.goal}. These are general food ideas, not medical advice.`;$("dietPlan").innerHTML=Object.entries(plan).map(([k,v])=>`<div class="diet-item"><b>${k}</b><span>${v}</span></div>`).join("")}

const habits={sleep:"Sleep 8 hours",junk:"Avoid junk food today",stretch:"Do 5–10 minutes of stretching"};
function renderHabits(){const d=dateData(user),done=Object.values(d.habits).filter(Boolean).length;$("habitDate").textContent=today();$("habitCount").textContent=done+"/3";$("habitProgress").style.width=(done/3*100)+"%";$("habitList").innerHTML=Object.entries(habits).map(([k,v])=>`<label class="habit"><input type="checkbox" data-habit="${k}" ${d.habits[k]?"checked":""}>${v}</label>`).join("");document.querySelectorAll("[data-habit]").forEach(x=>x.onchange=()=>{dateData(user).habits[x.dataset.habit]=x.checked;saveUser(user);renderHabits();renderDashboard();updateStreak()});$("waterCount").textContent=d.water;$("mealCount").textContent=d.meals;$("workoutCount").textContent=d.workouts}
function changeDaily(key,amount){const d=dateData(user);d[key]=Math.max(0,d[key]+amount);saveUser(user);renderHabits();renderDashboard();updateStreak()}
$("waterPlus").onclick=()=>changeDaily("water",1);$("waterMinus").onclick=()=>changeDaily("water",-1);$("mealPlus").onclick=()=>changeDaily("meals",1);$("mealMinus").onclick=()=>changeDaily("meals",-1);$("workoutPlus").onclick=()=>changeDaily("workouts",1);$("workoutMinus").onclick=()=>changeDaily("workouts",-1);

const replies=[
  {keys:["water","drink","hydration"],text:"A simple target is to drink water regularly throughout the day. Your tracker uses 8 glasses as a basic dashboard goal."},
  {keys:["workout","exercise","gym"],text:"Choose a workout level that fits your experience and focus on good technique rather than rushing."},
  {keys:["diet","food","eat","meal"],text:"Choose balanced meals with vegetables or fruit, protein, and a suitable source of carbohydrates."},
  {keys:["bmi"],text:"Use the BMI section to calculate BMI from height and weight. BMI is only a screening measure."},
  {keys:["calorie","calories"],text:"The Calories section estimates daily energy needs using the Mifflin-St Jeor equation."},
  {keys:["motivation","lazy","motivate"],text:"Small consistent actions count. Pick one achievable habit today and complete it."},
  {keys:["hello","hi","hey"],text:"Hey! 👋 How can I help with your fitness tracker?"}
];
function botReply(text){const t=text.toLowerCase();const hit=replies.find(r=>r.keys.some(k=>t.includes(k)));return hit?hit.text:"I can help with workouts, water, diet, BMI, calories, or motivation. Try asking about one of those."}
function renderChat(){const msgs=user.chat||[];$("chatMessages").innerHTML=msgs.map(m=>`<div class="bubble ${m.from}">${escapeHTML(m.text)}</div>`).join("");$("chatMessages").scrollTop=$("chatMessages").scrollHeight}
function escapeHTML(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
$("chatForm").onsubmit=e=>{e.preventDefault();const text=$("chatInput").value.trim();if(!text)return;user.chat ||= [];user.chat.push({from:"user",text},{from:"bot",text:botReply(text)});$("chatInput").value="";saveUser(user);renderChat()};

$("profileForm").onsubmit=e=>{e.preventDefault();user.name=$("profileName").value.trim();user.goal=$("profileGoal").value;saveUser(user);renderAll();toast("Profile saved")};

showApp();