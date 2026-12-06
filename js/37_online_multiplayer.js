/* Relay experimental para salas de dos jugadores. El anfitrión y el invitado
   ejecutan el mundo localmente; se retransmite el avatar del otro jugador. */
"use strict";
const OnlineCoop = {
  socket:null, role:null, room:null, lastSent:-99, remoteTarget:null,
  setStatus(message){ const el=document.getElementById('onlineStatus'); if(el) el.textContent=message; },
  connect(role){
    if(this.socket) this.disconnect(false);
    const url=document.getElementById('onlineServer').value.trim();
    const room=document.getElementById('onlineRoom').value.trim().toUpperCase();
    let parsed; try{ parsed=new URL(url); }catch{}
    if(!parsed || !['ws:','wss:'].includes(parsed.protocol) || !/^[A-Z0-9_-]{4,16}$/.test(room)){
      this.setStatus('Revisa la URL ws(s) y el código (4–16 caracteres).'); return;
    }
    if(location.protocol==='https:' && url.startsWith('ws://')){
      this.setStatus('Una página HTTPS requiere servidor wss://.'); return;
    }
    this.role=role; this.room=room; this.setStatus('Conectando…');
    let socket;
    try { socket=new WebSocket(url); this.socket=socket; }
    catch(e){ this.role=null; this.room=null; this.setStatus('No se pudo abrir la conexión.'); return; }
    // Los eventos tardíos de una conexión vieja nunca deben tocar la nueva.
    socket.addEventListener('open',()=>{
      if(this.socket!==socket) return;
      try { socket.send(JSON.stringify({type:'join',role,room})); }
      catch { this.setStatus('No se pudo entrar a la sala.'); }
    });
    socket.addEventListener('message',e=>{ if(this.socket===socket) this.onMessage(e.data); });
    socket.addEventListener('error',()=>{ if(this.socket===socket) this.setStatus('Error de conexión con el relay.'); });
    socket.addEventListener('close',()=>{
      if(this.socket!==socket) return;
      const wasOnline=Game.onlineCoop;
      this.socket=null; this.remoteTarget=null; this.role=null;
      setSessionMode('single');
      document.getElementById('p2Hud').classList.remove('show');
      this.setStatus(wasOnline?'Conexión cerrada.':'Relay desconectado.');
      if(wasOnline && Game.state==='playing') showToast('CONEXIÓN CERRADA','El otro jugador dejó la sala.');
    });
  },
  onMessage(raw){
    let msg; try { msg=JSON.parse(raw); } catch { return; }
    if(msg.type==='error'){ this.setStatus(msg.message||'No se pudo entrar a la sala.'); return; }
    if(msg.type==='joined'){
      setSessionMode('online-coop');
      const startBtn=document.getElementById('btnOnlineStart');
      if(startBtn) startBtn.style.display=msg.role==='host'?'inline-block':'none';
      this.setStatus(msg.role==='host'?'Sala creada; espera al otro jugador.':'Conectado; esperando que el anfitrión inicie.');
      return;
    }
    if(msg.type==='peer_joined'){ this.setStatus('Jugador conectado. El anfitrión puede iniciar.'); return; }
    if(msg.type==='peer_left'){ this.setStatus('El otro jugador salió de la sala.'); return; }
    if(msg.type!=='state' || !msg.player) return;
    const s=msg.player;
    if(typeof s.levelKey==='string' && LEVELS[s.levelKey] && Game.levelKey!==s.levelKey){
      startLevel(s.levelKey);
    }
    const maxX=(Game.currentLevel?.data?.[0]?.length||120)*CFG.TILE;
    const maxY=(Game.currentLevel?.data?.length||18)*CFG.TILE;
    const finite=(v,d)=>Number.isFinite(v)?v:d;
    this.remoteTarget={
      x:Math.max(0,Math.min(maxX,finite(s.x,0))), y:Math.max(0,Math.min(maxY,finite(s.y,0))),
      vx:Math.max(-20,Math.min(20,finite(s.vx,0))), vy:Math.max(-24,Math.min(24,finite(s.vy,0))),
      facing:s.facing<0?-1:1, emotion:['ira','calma','miedo','alegria'].includes(s.emotion)?s.emotion:'calma',
      state:['idle','run','walk','jump','djump','fall','crouch','hurt','wall','lookup','interact','victory','dash'].includes(s.state)?s.state:'idle',
      hp:Math.max(0,Math.min(Player2.maxHp,finite(s.hp,Player2.hp))), dead:!!s.dead
    };
  },
  tick(){
    if(!this.socket || this.socket.readyState!==WebSocket.OPEN || Game.time-this.lastSent<3 || this.socket.bufferedAmount>24000) return;
    this.lastSent=Game.time;
    const p=Player;
    this.socket.send(JSON.stringify({type:'state',player:{levelKey:Game.levelKey,x:p.x,y:p.y,vx:p.vx,vy:p.vy,facing:p.facing,emotion:p.emotion,state:p.state,hp:p.hp,dead:p.dead}}));
    const r=this.remoteTarget;
    if(r){
      Player2.x += (r.x-Player2.x)*0.48; Player2.y += (r.y-Player2.y)*0.48;
      Player2.vx=r.vx; Player2.vy=r.vy; Player2.facing=r.facing; Player2.emotion=r.emotion;
      Player2.state=r.state; Player2.hp=r.hp; Player2.dead=r.dead || r.hp<=0;
    }
  },
  disconnect(updateStatus=true){
    const ws=this.socket;
    // Invalidar primero; el evento close de este socket pasa a ser obsoleto.
    this.socket=null;
    if(ws){ try{ws.close(1000,'leave');}catch{} }
    this.remoteTarget=null; this.role=null; this.room=null;
    setSessionMode('single');
    if(updateStatus) this.setStatus('Desconectado.');
  }
};
window.addEventListener('pagehide',()=>OnlineCoop.disconnect(false));
if(typeof location!=='undefined' && (location.protocol==='http:' || location.protocol==='https:')){
  const serverInput=document.getElementById('onlineServer');
  if(serverInput && serverInput.value==='ws://localhost:8787'){
    serverInput.value=(location.protocol==='https:'?'wss://':'ws://')+location.host;
  }
}
