document.addEventListener('DOMContentLoaded',function(){
 var key='case071_investigation_v1',saved=false;try{saved=!!localStorage.getItem(key);}catch(e){}
 var actions=document.querySelector('.hero__text');if(!actions)return;
 var controls=document.createElement('div');controls.className='home-controls';controls.innerHTML='<label class="difficulty-label" for="difficulty">Investigation difficulty</label><select id="difficulty" class="difficulty-select"><option value="easy">Easy · More guidance</option><option value="medium" selected>Medium · Balanced</option><option value="hard">Hard · Fewer hints</option></select><a class="btn-secondary home-continue" href="pages/map.html" '+(saved?'':'aria-disabled="true" style="opacity:.45;pointer-events:none"')+'>Continue Investigation</a><button class="text-button" type="button" id="how-to-play">How to Play</button><p class="home-help hidden" id="home-help">Choose a room and click objects to find clues. Talk to the guests, solve puzzles and decide who killed Arthur. Your progress saves on this device.</p>';
 actions.appendChild(controls);
 var start=actions.querySelector('.hero__cta');start.addEventListener('click',function(e){e.preventDefault();if(saved&&!confirm('Start a new investigation? Your existing saved case will be replaced.'))return;try{localStorage.setItem('case071_pending_difficulty',document.getElementById('difficulty').value);}catch(_){}location.href='pages/case.html?new=1';});
 document.getElementById('how-to-play').onclick=function(){document.getElementById('home-help').classList.toggle('hidden');};
});
