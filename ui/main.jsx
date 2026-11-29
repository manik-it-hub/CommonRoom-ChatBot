import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

function App(){
  const [name,setName]=useState(''), [room,setRoom]=useState('study-room');
  const [joined,setJoined]=useState(false), [status,setStatus]=useState('Connecting');
  const [rows,setRows]=useState([]), [draft,setDraft]=useState(''), [error,setError]=useState('');
  const socket=useRef(null), feed=useRef(null);
  useEffect(()=>{
    if(!joined) return;
    let active=true;
    setStatus('Connecting'); setRows([]); setError('');
    const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live/'+room);
    socket.current=ws;
    ws.onmessage=event=>{
      if(!active) return;
      const {type,data}=JSON.parse(event.data);
      if(type==='history'){setRows(data);setStatus('Connected');}
      if(type==='message') setRows(previous=>[...previous,data]);
      if(type==='error') setError(data);
    };
    ws.onclose=()=>{if(active)setStatus('Disconnected — leave and rejoin');};
    return ()=>{active=false;ws.close();};
  },[joined,room]);
  useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight;},[rows]);
  function send(e){
    e.preventDefault();
    if(!draft.trim() || socket.current?.readyState!==WebSocket.OPEN)return;
    socket.current.send(JSON.stringify({author:name.trim(),body:draft.trim()}));setDraft('');
  }
  return <main><header>◉ &nbsp; Commonroom</header>{joined?<section>
    <div className="top"><div><small>{status}</small><h1># {room}</h1></div><button onClick={()=>{setJoined(false);setDraft('');}}>Leave room</button></div>
    <div className="feed" ref={feed} role="log">{rows.length===0&&status==='Connected'&&<p>Start the conversation, {name}.</p>}
    {rows.map(m=><article key={m.id}><strong>{m.author}</strong> <time>{new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</time><p>{m.body}</p></article>)}</div>
    <form className="send" onSubmit={send}><input aria-label="Message" placeholder="Say hello to your room……" maxLength="1000" value={draft} onChange={e=>setDraft(e.target.value)}/><button disabled={status!=='Connected'||!draft.trim()}>Send</button></form>{error&&<p role="alert">{error}</p>}
    </section>:<section><h1>Join a room</h1><p>Enter the same room name as your friends to chat together.</p><form onSubmit={e=>{e.preventDefault();if(name.trim())setJoined(true);}}>
    <label>Your name<input required maxLength="40" value={name} onChange={e=>setName(e.target.value)} placeholder="Manikandan"/></label>
    <label>Room name<input required pattern="[a-z0-9\-]{1,40}" title="Use lowercase letters, numbers or hyphens" value={room} onChange={e=>setRoom(e.target.value.toLowerCase())}/></label><button disabled={!name.trim()}>Join room →</button></form></section>}</main>;
}
createRoot(document.getElementById('root')).render(<App/>);
