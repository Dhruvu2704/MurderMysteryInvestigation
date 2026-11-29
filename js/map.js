document.addEventListener('DOMContentLoaded',function(){
 if(!window.Investigation)return;Investigation.init();
 function render(){var s=Investigation.getState(),rooms=document.querySelectorAll('.room[data-room]');rooms.forEach(function(el){var id=el.dataset.room,unlocked=Investigation.isRoomUnlocked(id)||(id==='study'&&Investigation.has('fingerprint'));el.dataset.status=unlocked?'available':'locked';el.classList.toggle('room--locked',!unlocked);var badge=el.querySelector('.status-badge');if(badge){badge.textContent=unlocked?(Investigation.isVisited(id)?'Visited':'Available'):'Locked';badge.classList.toggle('status--locked',!unlocked);badge.classList.toggle('status--confirmed',unlocked);}var action=el.querySelector('.room__action');if(action){action.classList.toggle('hidden',!unlocked);if(id==='study'&&unlocked)action.href='room.html?room=study';}var note=el.querySelector('.room-lock-note');if(note)note.classList.toggle('hidden',unlocked);});
 var available=[].slice.call(rooms).filter(function(x){return x.dataset.status==='available';}).length;
 var set=function(id,v){var e=document.getElementById(id);if(e)e.textContent=v;};set('stat-rooms',available+' / '+rooms.length);set('stat-evidence',Investigation.count());set('stat-suspects',new Set(Investigation.getState().questionsAsked.map(function(x){return x.split('::')[0];})).size);
 }
 render();Investigation.subscribe(render);
});
