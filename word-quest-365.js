/* Word Quest 365 expansion — add after app.js in index.html.
   Keeps the existing Crazy Kitchen, dashboard, coins, XP and local save.
*/
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const state = () => window.APP_STATE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DAY = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  const BANK = [
    ['CAT','🐱','a small pet that says meow','DOG','The cat is sleeping.'],
    ['DOG','🐶','a friendly animal that barks','CAT','The dog likes to play.'],
    ['SUN','☀️','the bright star we see in the day','MOON','The sun is shining.'],
    ['MOON','🌙','the bright object seen at night','SUN','The moon looks beautiful.'],
    ['APPLE','🍎','a crunchy fruit that can be red or green','ROTTEN','I ate a juicy apple.'],
    ['BALL','⚽','a round object used in many games','CUBE','Kick the ball carefully.'],
    ['FISH','🐟','an animal that lives in water','BIRD','The fish swims fast.'],
    ['BIRD','🐦','an animal with wings and feathers','FISH','A bird can fly.'],
    ['TREE','🌳','a tall plant with a trunk and branches','SHRUB','The tree gives us shade.'],
    ['BOOK','📚','something we read for stories or learning','TOY','I borrowed a book.'],
    ['MILK','🥛','a white drink from cows or other mammals','JUICE','Milk helps build strong bones.'],
    ['CAKE','🎂','a sweet baked treat for celebrations','SALAD','We shared a birthday cake.'],
    ['HAPPY','😊','feeling joy or pleasure','SAD','She felt happy today.'],
    ['BIG','🐘','large in size','SMALL','The elephant is big.'],
    ['HOT','🔥','having a high temperature','COLD','The soup is hot.'],
    ['FAST','🐆','moving quickly','SLOW','The cheetah is fast.'],
    ['UP','⬆️','towards a higher place','DOWN','Look up at the sky.'],
    ['OPEN','🚪','not closed','SHUT','Please open the door.'],
    ['CLEAN','🧼','free from dirt','DIRTY','Keep your hands clean.'],
    ['KIND','💗','caring and helpful','CRUEL','Be kind to others.'],
    ['BRAVE','🦁','ready to face fear','AFRAID','The brave child tried again.'],
    ['GENTLE','🕊️','soft and careful','ROUGH','Use a gentle touch.'],
    ['TINY','🐜','very, very small','HUGE','An ant is tiny.'],
    ['GIGANTIC','🦕','extremely large','TINY','A blue whale is gigantic.'],
    ['BEGIN','🚦','to start something','END','Let us begin the game.'],
    ['FINISH','🏁','to complete something','START','Finish your homework.'],
    ['LAUGH','😂','to make a happy sound','CRY','That joke made me laugh.'],
    ['WHISPER','🤫','to speak very softly','SHOUT','Please whisper in the library.'],
    ['ANCIENT','🏛️','very old; from long ago','MODERN','We visited an ancient fort.'],
    ['BRIGHT','💡','full of light or clever','DULL','The bright lamp lit the room.'],
    ['CLEVER','🧠','quick to learn and understand','FOOLISH','The clever fox solved the puzzle.'],
    ['HONEST','🤝','truthful and fair','DISHONEST','An honest answer builds trust.'],
    ['CALM','🧘','peaceful and not worried','ANGRY','Take a breath and stay calm.'],
    ['POLITE','🙏','showing good manners','RUDE','It is polite to say please.'],
    ['EMPTY','🫙','having nothing inside','FULL','The glass is empty.'],
    ['SMOOTH','🧊','even and not rough','ROUGH','The stone feels smooth.'],
    ['FLOAT','🛟','to stay on the surface of water or air','SINK','Leaves float on water.'],
    ['RESCUE','🚒','to save someone from danger','ABANDON','Firefighters rescue people.'],
    ['EXPLORE','🧭','to travel around and discover','IGNORE','We explore the forest.'],
    ['WHISPER','🤫','to speak in a very quiet voice','YELL','They whisper a secret.'],
    ['GATHER','🧺','to bring things together','SCATTER','Gather the crayons.'],
    ['PROTECT','🛡️','to keep safe from harm','ENDANGER','Helmets protect our heads.'],
    ['FRAGILE','🥚','easy to break','STURDY','Handle the fragile glass.'],
    ['GENEROUS','🎁','happy to give or share','SELFISH','A generous friend shares.'],
    ['CURIOUS','🔍','eager to know or learn','INDIFFERENT','The curious child asked why.'],
    ['PRECISE','🎯','exact and accurate','VAGUE','Aim for a precise answer.'],
    ['ANXIOUS','😟','worried or nervous','RELAXED','He felt anxious before the test.'],
    ['DELIGHT','🌈','great happiness or pleasure','MISERY','The surprise brought delight.'],
    ['VANISH','✨','to disappear suddenly','APPEAR','The magician made the coin vanish.'],
    ['OBSERVE','👀','to watch carefully','OVERLOOK','Observe the tiny details.'],
    ['PREDICT','🔮','to say what may happen','RECALL','Can you predict the ending?'],
    ['COMPARE','⚖️','to look at similarities and differences','SEPARATE','Compare the two pictures.'],
    ['MASSIVE','🏔️','very large and heavy','MINUSCULE','A massive mountain stood ahead.'],
    ['DROWSY','😴','sleepy and ready to rest','ALERT','The warm room made me drowsy.'],
    ['SCARCE','💧','not easy to find; in short supply','PLENTIFUL','Water was scarce in the desert.'],
    ['VIVID','🎨','very bright, clear, or detailed','FAINT','She painted a vivid picture.'],
    ['RELUCTANT','🙈','not willing or eager to do something','EAGER','He was reluctant to speak first.'],
    ['ABUNDANT','🌻','available in large amounts','SCARCE','The garden had abundant flowers.'],
    ['DILIGENT','📖','careful and hardworking','LAZY','A diligent learner practises daily.'],
    ['CONCISE','✂️','brief but clear','WORDY','Keep your answer concise.'],
    ['RESILIENT','🌱','able to recover after difficulty','FRAGILE','Resilient plants grow after rain.'],
    ['TRANSPARENT','🪟','clear; easy to see through','OPAQUE','The transparent glass was clean.'],
    ['OPTIMISTIC','🌞','expecting good things to happen','PESSIMISTIC','An optimistic person sees hope.'],
    ['METICULOUS','🔬','very careful about small details','CARELESS','The meticulous artist checked every line.'],
    ['AMBIGUOUS','❔','having more than one possible meaning','CLEAR','The ambiguous clue confused us.'],
    ['PRAGMATIC','🧰','practical and focused on what works','IDEALISTIC','They chose a pragmatic solution.'],
    ['CANDID','💬','open, honest, and direct','EVASIVE','She gave a candid reply.'],
    ['LUCID','💎','clear and easy to understand','CONFUSING','His lucid explanation helped everyone.'],
    ['VERBOSE','🗣️','using more words than needed','CONCISE','The verbose note was shortened.'],
    ['EFFICIENT','⚙️','working well without waste','WASTEFUL','The efficient machine saves energy.'],
    ['DILIGENT','🐝','showing steady care and effort','IDLE','The diligent bee gathers nectar.'],
    ['SERENE','🏞️','calm, peaceful, and quiet','CHAOTIC','The lake looked serene.'],
    ['FREQUENT','🔁','happening often','RARE','Frequent practice builds skill.'],
    ['RELUCTANT','🚶','hesitant or unwilling','WILLING','She was reluctant to leave.'],
    ['FRUGAL','🐷','careful about spending money','WASTEFUL','A frugal shopper plans ahead.'],
    ['IMPARTIAL','⚖️','fair and not favouring either side','BIASED','A judge should be impartial.'],
    ['NOVICE','🌱','a person who is new at something','EXPERT','The novice learned the basics.'],
    ['PROSPER','🌳','to do well or become successful','FAIL','With care, the garden will prosper.'],
    ['OBSOLETE','📼','no longer used because something newer exists','CURRENT','That old device is obsolete.'],
    ['HINDER','🚧','to make progress difficult','HELP','Heavy rain can hinder travel.'],
    ['ALLEVIATE','🩹','to make pain or a problem less severe','WORSEN','Rest can alleviate tiredness.'],
    ['ENORMOUS','🐋','extremely large','MINUTE','An enormous whale surfaced.'],
    ['SCURRY','🐿️','to move quickly with short steps','STROLL','The squirrel began to scurry.'],
    ['MIMIC','🎭','to copy the actions or voice of someone','ORIGINAL','Parrots can mimic sounds.'],
    ['INVENT','💡','to create something new','IMITATE','She wants to invent a robot.'],
    ['ANALYZE','🔎','to study something carefully','GUESS','Analyze the clues before answering.'],
    ['CONTRAST','🌗','a clear difference between things','SIMILARITY','The colours contrast strongly.'],
    ['PERSIST','🧗','to keep trying despite difficulty','QUIT','Persist and you will improve.'],
    ['ELATED','🎉','extremely happy and excited','GLOOMY','The team was elated after winning.'],
    ['MELANCHOLY','🌧️','a quiet feeling of sadness','CHEERFUL','The song had a melancholy mood.'],
    ['INEVITABLE','⏳','certain to happen','AVOIDABLE','Change is sometimes inevitable.'],
    ['METAPHOR','🪄','a comparison that says one thing is another','LITERAL','Time is a common metaphor.'],
    ['HYPOTHESIS','🧪','an idea that can be tested','FACT','The scientist tested her hypothesis.'],
    ['AMBITION','🏆','a strong desire to achieve something','APATHY','His ambition inspired him.'],
    ['COLLABORATE','🤝','to work together','COMPETE','The students collaborate on projects.'],
    ['INNOVATE','🚀','to introduce new ideas or methods','IMITATE','Great teams innovate.'],
    ['SUBTLE','🫧','not obvious; delicate or slight','OBVIOUS','There was a subtle change in tone.'],
    ['VERSATILE','🛠️','able to do many different things','LIMITED','A versatile tool has many uses.'],
    ['SCRUTINIZE','🧐','to examine very carefully','SKIM','Scrutinize the evidence.'],
    ['COHERENT','🧩','logical and easy to understand','CONFUSED','Write a coherent paragraph.'],
    ['TENACIOUS','🦀','not giving up easily','YIELDING','A tenacious player keeps trying.'],
    ['BENEVOLENT','💝','kind and generous','MALEVOLENT','The benevolent neighbour helped.'],
    ['EPHEMERAL','🦋','lasting for a very short time','ETERNAL','A rainbow can seem ephemeral.'],
    ['UBIQUITOUS','📱','found or seen everywhere','RARE','Smartphones are ubiquitous.'],
    ['PRUDENT','🧠','showing careful good judgement','RECKLESS','It is prudent to save money.'],
    ['ARROGANT','👑','thinking you are better than others','HUMBLE','An arrogant person will not listen.'],
    ['METICULOUS','🧵','extremely careful and precise','SLOPPY','The tailor was meticulous.'],
    ['PLAUSIBLE','🕵️','seeming reasonable or likely to be true','IMPOSSIBLE','That is a plausible explanation.'],
    ['CUMBERSOME','📦','large or awkward to carry or use','HANDY','The old machine was cumbersome.'],
    ['ASTUTE','🦉','quick to notice and understand things','UNOBSERVANT','An astute reader spots clues.'],
    ['EXEMPLARY','🌟','so good it is worth copying','POOR','Her exemplary work impressed us.'],
    ['CONUNDRUM','🧩','a confusing and difficult problem','SOLUTION','The riddle was a conundrum.'],
    ['RESPLENDENT','✨','shining brilliantly; very beautiful','DULL','The palace looked resplendent.'],
    ['MUNDANE','🧹','ordinary and not exciting','EXTRAORDINARY','Even mundane tasks can matter.'],
    ['SCRUPULOUS','🧾','very honest and careful about details','UNETHICAL','A scrupulous researcher checks sources.'],
    ['MAGNANIMOUS','🫶','generous and forgiving towards others','PETTY','The magnanimous winner praised rivals.']
  ];
  const DIFFS = ['Easy','Medium','Hard'];
  const KID_LIMIT = 30;
  const makeQ = (word, type, options, prompt, hint) => ({
    type:'mcq', prompt, options, answer:word[0], meaning:word[2],
    example:word[4], hint:hint || `The answer begins with ${word[0][0]}.`, emoji:word[1]
  });
  function shuffled(arr, seed) {
    const a=arr.slice(); let x=(seed*9301+49297)%233280;
    for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=Math.floor((x/233280)*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function makeLevel(n) {
    const tier=DIFFS[(n-1)%3];
    const kid=n<=KID_LIMIT;
    const pool=kid?BANK.slice(0,30):BANK;
    const a=pool[(n*3-3)%pool.length], b=pool[(n*3+4)%pool.length], c=pool[(n*3+11)%pool.length];
    const distract=(w,seed)=>shuffled(pool.filter(x=>x[0]!==w[0]).map(x=>x[0]),seed).slice(0,3);
    const qs=[];
    if(tier==='Easy'){
      qs.push(makeQ(a,'picture',[a[0],...distract(a,n)].sort(()=>0.5-Math.random()),`What is this? ${a[1]} Choose the word.`,`Look at the picture clue ${a[1]}.`));
      qs.push(makeQ(b,'meaning',[b[0],...distract(b,n+1)].sort(()=>0.5-Math.random()),`Which word means: ${b[2]}?`));
      qs.push(makeQ(c,'opposite',[c[3],c[0],...distract(c,n+2).slice(0,2)].sort(()=>0.5-Math.random()),`Choose the opposite of ${c[0]}.`));
    } else if(tier==='Medium'){
      qs.push(makeQ(a,'meaning',[a[0],...distract(a,n)].sort(()=>0.5-Math.random()),`Which word best matches: ${a[2]}?`));
      qs.push(makeQ(b,'opposite',[b[3],b[0],...distract(b,n+1).slice(0,2)].sort(()=>0.5-Math.random()),`What is the opposite of ${b[0]}?`));
      qs.push(makeQ(c,'sentence',[c[0],...distract(c,n+2)].sort(()=>0.5-Math.random()),`Complete the idea: ${c[4]} Which word is being described?`));
    } else {
      qs.push(makeQ(a,'meaning',[a[0],...distract(a,n)].sort(()=>0.5-Math.random()),`Choose the precise word for: ${a[2]}`));
      qs.push(makeQ(b,'opposite',[b[3],b[0],...distract(b,n+1).slice(0,2)].sort(()=>0.5-Math.random()),`Select the antonym of ${b[0]}.`));
      qs.push(makeQ(c,'context',[c[0],...distract(c,n+2)].sort(()=>0.5-Math.random()),`Read the clue: "${c[4]}" Which vocabulary word fits?`));
    }
    return {level:n,chapter:Math.ceil(n/10),title:`Day ${n} • ${tier}`,difficulty:tier,timed:tier==='Hard',questions:qs};
  }
  window.WQ_CHAPTERS = Array.from({length:37},(_,i)=>({
    id:i+1,name:i<3?['Little Word Explorers','Curious Thinkers','Word Adventurers'][i]:(`Word Journey ${i+1}`),
    icon:i<3?['🦄','🦕','🚀'][i]:['🌈','🧩','🎯','🦋','🏆'][i%5],
    color:['#ff6b9d','#8b5cf6','#06b6d4','#f59e0b','#22c55e'][i%5],
    desc:i===0?'Colourful picture clues, simple words and confidence-building games.':i===1?'Meanings, opposites and fun everyday vocabulary.':i===2?'Explore new words through clues and mini challenges.':`Ten daily vocabulary adventures in chapter ${i+1}.`
  }));
  window.WQ_LEVELS=Array.from({length:365},(_,i)=>makeLevel(i+1));
  window.validateWordQuestLevels=function(){
    const errors=[]; const seen=new Set();
    window.WQ_LEVELS.forEach(l=>{if(seen.has(l.level))errors.push('Duplicate level '+l.level);seen.add(l.level);if(!l.questions||l.questions.length!==3)errors.push('Level '+l.level+' needs 3 questions');l.questions.forEach((q,i)=>{if(!q.answer||!q.options.includes(q.answer))errors.push(`Level ${l.level} Q${i+1} answer missing from choices`);});});
    return {chapterCount:window.WQ_CHAPTERS.length,levelCount:window.WQ_LEVELS.length,errors};
  };
  let active=null, qi=0, score=0, locked=false, timer=null, seconds=0;
  const box=()=>$('wq-container');
  const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
  function progress(){const s=state();const done=Object.keys(s.levelStars||{}).filter(k=>+k>=1&&+k<=365&&(s.levelStars[k]||0)>0).length;return done;}
  function updateDash(){
    const s=state();
    const n=progress(),t=$('wq-prog-text'),b=$('wq-prog-bar');
    const xp=$('dash-xp'),coins=$('dash-coins'),stars=$('wq-stars'),wcoins=$('wq-coins');
    if(xp)xp.textContent='⭐ '+(s.xp||0)+' XP';
    if(coins)coins.textContent='🪙 '+(s.coins||0);
    if(wcoins)wcoins.textContent='🪙 '+(s.coins||0);
    if(stars)stars.textContent='⭐ '+Object.values(s.levelStars||{}).reduce((a,v)=>a+(+v||0),0);
    if(t)t.textContent=`${n} / 365 levels`;if(b)b.style.width=(n/365*100)+'%';
    const hero=document.querySelector('#view-dashboard .hero p');if(hero)hero.innerHTML='Cook up a storm in <strong>Crazy Kitchen 3D</strong> or enjoy <strong>365 colourful English adventures</strong> in <strong>Word Quest</strong>.';
    const badge=document.querySelector('.word-card .badge');if(badge)badge.textContent='365 Days • 365 Levels';
  }
  function renderHome(){
    stop();const s=state();const unlocked=Math.max(1,Math.min(365,+s.unlockedLevel||1));
    const done=progress();$('wq-header-title').textContent='Word Quest • 365-Day Journey';
    const dailyIndex=(dayOfYear(new Date())-1)%365+1;
    const dailyDone=s.lastDailyChallengeDate===DAY();
    let h=`<section class="wq365-hero"><div class="wq365-hero-art">🌈 🦄 🦕 🚀</div><h2>365 Days of Word Adventures!</h2><p>Little steps every day. Learn meanings, opposites and new words while collecting stars.</p><div class="wq365-progress"><span>${done} / 365 completed</span><div><i style="width:${done/365*100}%"></i></div></div></section>
      <div class="wq365-actions"><button id="wq365-daily">📅 Today's Daily Challenge ${dailyDone?'✓':''}</button><button id="wq365-continue">▶ Continue Journey</button></div>
      <div class="wq365-stats"><span>⭐ ${Object.values(s.levelStars||{}).reduce((a,b)=>a+(+b||0),0)} Stars</span><span>🔥 ${s.streak||1} Day Streak</span><span>🪙 ${s.coins||0} Coins</span></div>
      <h3 class="wq365-heading">Choose your adventure</h3><div class="wq365-chapters">`;
    window.WQ_CHAPTERS.forEach(ch=>{
      const from=(ch.id-1)*10+1,to=Math.min(365,ch.id*10);
      const count=Object.keys(s.levelStars||{}).filter(k=>+k>=from&&+k<=to&&(s.levelStars[k]||0)>0).length;
      h+=`<button class="wq365-chapter" data-ch="${ch.id}" style="--chapter:${ch.color}"><span>${ch.icon}</span><b>${esc(ch.name)}</b><small>${count}/${to-from+1} levels</small><i><em style="width:${count/(to-from+1)*100}%"></em></i></button>`;
    });
    h+='</div>';box().innerHTML=h;
    $('wq365-daily').onclick=()=>start(window.WQ_LEVELS[dailyIndex-1],'daily');
    $('wq365-continue').onclick=()=>start(window.WQ_LEVELS[Math.min(unlocked,365)-1],'campaign');
    document.querySelectorAll('.wq365-chapter').forEach(el=>el.onclick=()=>renderChapter(+el.dataset.ch));
  }
  function dayOfYear(d){return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/86400000);}
  function renderChapter(ch){
    stop();const s=state(),from=(ch-1)*10+1,to=Math.min(365,ch*10),items=window.WQ_LEVELS.slice(from-1,to);
    $('wq-header-title').textContent=`Chapter ${ch} • ${window.WQ_CHAPTERS[ch-1].name}`;
    let h=`<button class="btn-sec" id="wq365-back">← All adventures</button><div class="wq365-levels">`;
    items.forEach(l=>{const stars=s.levelStars[l.level]||0,open=l.level<=Math.max(1,+s.unlockedLevel||1);h+=`<button class="wq365-level ${open?'':'locked'} ${stars?'done':''}" data-level="${l.level}" ${open?'':'disabled'}><strong>${l.level}</strong><span>${l.difficulty==='Easy'?'🌱':l.difficulty==='Medium'?'⭐':'🔥'} ${l.difficulty}</span><small>${'★'.repeat(stars)||'☆☆☆'}</small></button>`;});
    h+='</div>';box().innerHTML=h;$('wq365-back').onclick=renderHome;
    document.querySelectorAll('.wq365-level:not(.locked)').forEach(el=>el.onclick=()=>start(window.WQ_LEVELS[+el.dataset.level-1],'campaign'));
  }
  function start(level,mode){
    stop();active=Object.assign({},level,{mode,dayKey:DAY()});qi=0;score=0;renderQ();
  }
  function renderQ(){
    stop();locked=false;const q=active.questions[qi],timed=active.difficulty==='Hard';seconds=timed?35:0;
    $('wq-header-title').textContent=`${active.title} • ${active.difficulty}`;
    let h=`<div class="wq365-game ${active.level<=30?'kid-mode':''}"><div class="wq365-game-top"><button class="btn-sec" id="wq365-exit">✕ Exit</button><span>Question ${qi+1}/3</span><span>⭐ ${score}</span></div><div class="wq365-mascot">${q.emoji||'🧠'}</div><div class="wq365-difficulty">${active.difficulty} challenge ${timed?'<span id="wq365-timer">35s</span>':''}</div><h2>${esc(q.prompt)}</h2><div class="wq365-options">`;
    q.options.forEach((o,i)=>h+=`<button class="wq365-option" data-choice="${esc(o)}"><span>${['A','B','C','D'][i]}</span>${esc(o)}</button>`);
    h+=`</div><div id="wq365-feedback"></div></div>`;box().innerHTML=h;
    $('wq365-exit').onclick=renderHome;
    document.querySelectorAll('.wq365-option').forEach(el=>el.onclick=()=>answer(el.dataset.choice,el));
    if(timed)timer=setInterval(()=>{seconds--;const t=$('wq365-timer');if(t)t.textContent=seconds+'s';if(seconds<=0){stop();answer('',null);}},1000);
  }
  function answer(choice,el){
    if(locked)return;locked=true;stop();const q=active.questions[qi],ok=String(choice).toUpperCase()===String(q.answer).toUpperCase();if(ok)score++;
    document.querySelectorAll('.wq365-option').forEach(b=>{b.disabled=true;if(b.dataset.choice===q.answer)b.classList.add('correct');else if(b===el)b.classList.add('wrong');});
    const fb=$('wq365-feedback');fb.innerHTML=`<div class="wq365-explain ${ok?'yes':'no'}"><b>${ok?'🎉 Brilliant!':'💡 Good try!'}</b><p><strong>${esc(q.answer)}</strong> — ${esc(q.meaning)}</p><p>${esc(q.example)}</p><button id="wq365-next">${qi===2?'See results':'Next question →'}</button></div>`;
    $('wq365-next').onclick=()=>{qi++;if(qi<3)renderQ();else finish();};
    if(!ok){const s=state();s.wrongReview=Array.isArray(s.wrongReview)?s.wrongReview:[];s.wrongReview.unshift(q);s.wrongReview=s.wrongReview.slice(0,30);window.saveAppState();}
  }
  function finish(){
    stop();const s=state(),stars=score===3?3:score===2?2:score===1?1:0;let xp=0,coins=0,note='';
    if(active.mode==='campaign'){
      const id=active.level,old=s.levelStars[id]||0,best=s.bestScores[id]||0,claimed=s.levelRewardsClaimed[id]||{xp:0,coins:0};
      s.levelStars[id]=Math.max(old,stars);s.bestScores[id]=Math.max(best,score);
      if(stars>0&&id===(+s.unlockedLevel||1))s.unlockedLevel=Math.min(365,id+1);
      const tx=s.bestScores[id]*15,tc=s.levelStars[id]*10;xp=Math.max(0,tx-claimed.xp);coins=Math.max(0,tc-claimed.coins);
      s.levelRewardsClaimed[id]={xp:Math.max(claimed.xp,tx),coins:Math.max(claimed.coins,tc)};
      if(!xp&&!coins)note='Best reward already collected for this level.';
    }else if(active.mode==='daily'){
      if(s.lastDailyChallengeDate!==DAY()){s.lastDailyChallengeDate=DAY();xp=score*20;coins=stars*15;}else note='Today’s daily reward has already been collected.';
    }
    s.xp=(+s.xp||0)+xp;s.coins=(+s.coins||0)+coins;window.saveAppState();updateDash();
    if(stars>=2&&window.launchConfetti)window.launchConfetti();
    box().innerHTML=`<div class="wq365-result"><div class="wq365-trophy">${stars===3?'🏆':stars?'🌟':'💪'}</div><h2>${stars?'Adventure complete!':'Keep practising!'}</h2><div class="wq365-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>Score: <b>${score}/3</b></p><p>Rewards: <b>+${xp} XP</b> • <b>+${coins} coins</b></p><p>${note}</p><button id="wq365-again">Play again</button><button class="btn-sec" id="wq365-home">Back to adventures</button></div>`;
    $('wq365-again').onclick=()=>start(active,active.mode);$('wq365-home').onclick=renderHome;
  }
  const oldRefresh=window.refreshDashboard;
  window.refreshDashboard=function(){if(oldRefresh)oldRefresh();updateDash();};
  window.renderWQChapters=renderHome;
  window.addEventListener('load',updateDash);
  const style=document.createElement('style');
  style.textContent=`
  .wq365-hero{background:linear-gradient(135deg,#ff70a6,#9b5de5 52%,#00bbf9);border-radius:24px;padding:20px;text-align:center;color:white;box-shadow:0 12px 32px #0005;margin-bottom:14px}
  .wq365-hero-art{font-size:2rem;letter-spacing:8px}.wq365-hero h2{font-size:1.5rem;margin:8px 0}.wq365-hero p{margin:0 0 14px}.wq365-progress{font-weight:800}.wq365-progress>div{height:10px;background:#ffffff55;border-radius:20px;margin-top:7px;overflow:hidden}.wq365-progress i{display:block;height:100%;background:#ffe66d;border-radius:20px}
  .wq365-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.wq365-actions button,.wq365-result>button{border:0;border-radius:14px;padding:13px 10px;font-weight:900;color:#fff;background:linear-gradient(135deg,#ff8fab,#fb5607);font-size:.95rem}.wq365-actions button:first-child{background:linear-gradient(135deg,#00b4d8,#4361ee)}
  .wq365-stats{display:flex;gap:8px;justify-content:space-around;flex-wrap:wrap;background:#172554;border:1px solid #ffffff25;border-radius:14px;padding:12px;margin-bottom:18px}.wq365-heading{margin:12px 0}.wq365-chapters{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px}
  .wq365-chapter{background:linear-gradient(145deg,#1e293b,#172554);border:1px solid var(--chapter);border-top:4px solid var(--chapter);border-radius:15px;padding:13px;color:white;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:112px}.wq365-chapter>span{font-size:1.6rem}.wq365-chapter small{color:#cbd5e1}.wq365-chapter i{height:6px;background:#ffffff22;border-radius:9px;overflow:hidden}.wq365-chapter em{display:block;height:100%;background:var(--chapter)}
  .wq365-levels{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:9px;margin-top:14px}.wq365-level{border:2px solid #38bdf8;background:linear-gradient(145deg,#164e63,#1e3a8a);color:#fff;border-radius:14px;padding:12px 6px;display:flex;flex-direction:column;gap:5px;align-items:center}.wq365-level strong{font-size:1.3rem}.wq365-level span{font-size:.72rem}.wq365-level small{color:#fde68a}.wq365-level.done{border-color:#4ade80}.wq365-level.locked{opacity:.35}
  .wq365-game{max-width:620px;margin:8px auto;background:linear-gradient(145deg,#172554,#312e81);border:2px solid #818cf8;border-radius:22px;padding:16px;text-align:center}.wq365-game.kid-mode{background:linear-gradient(145deg,#be185d,#7c3aed 52%,#0369a1);border-color:#f9a8d4}.wq365-game-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.wq365-mascot{font-size:4rem;margin:15px}.wq365-difficulty{color:#fde68a;font-weight:900}.wq365-game h2{font-size:1.25rem;line-height:1.4}.wq365-options{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0}.wq365-option{min-height:58px;border:2px solid #ffffff55;border-radius:14px;background:#ffffff18;color:white;font-size:1rem;font-weight:800;padding:10px;touch-action:manipulation}.wq365-option span{display:inline-grid;place-items:center;background:#fef08a;color:#422006;width:25px;height:25px;border-radius:50%;margin-right:7px}.wq365-option.correct{background:#166534;border-color:#86efac}.wq365-option.wrong{background:#991b1b;border-color:#fca5a5}.wq365-explain{margin-top:14px;padding:14px;border-radius:14px;background:#0f172a;text-align:left}.wq365-explain.yes{border:2px solid #4ade80}.wq365-explain.no{border:2px solid #fbbf24}.wq365-explain button,.wq365-result button:first-of-type{border:0;border-radius:12px;padding:12px 18px;background:#facc15;color:#422006;font-weight:900}.wq365-result{text-align:center;background:linear-gradient(135deg,#1e3a8a,#6d28d9);border:2px solid #a5b4fc;border-radius:22px;padding:24px}.wq365-trophy{font-size:4rem}.wq365-stars{font-size:2.3rem;color:#fde047}.wq365-result>button{margin:7px}
  @media(max-width:520px){.wq365-options{grid-template-columns:1fr}.wq365-actions{grid-template-columns:1fr}.wq365-chapters{grid-template-columns:repeat(2,minmax(0,1fr))}.wq365-game{padding:12px}}
  `;
  document.head.appendChild(style);
  updateDash();
})();