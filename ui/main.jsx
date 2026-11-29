import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const roomPattern = /^[a-z0-9-]{1,40}$/;
const dateLabel = value => new Date(value).toLocaleDateString(undefined, {month:'long', day:'numeric',year:'numeric'});
const timeLabel = value => new Date(value).toLocaleTimeString(undefined, {hour:'2-digit',minute:'2-digit'});

function Mark() {
  return <span className="mark" aria-hidden="true"><i/><i/></span>;
}
function Artwork() {
  return <div className="art" aria-hidden="true"><div className="orbit"/><div className="tile yellow"><i/><i/></div><div className="tile peach"><b>•••</b></div><div className="spark">✳</div></div>;
}
function App(){
  const [room,setRoom]=useState('study-room'), [name,setName]=useState('');
  const [session,setSession]=useState(null), [state,setState]=useState('Joining');
  const [rows,setRows]=useState([]), [draft,setDraft]=useState(''), [error,setError]=useState('');
  const wsRef=useRef(null), feed=useRef(null), follow=useRef(true), input=useRef(null);
  useEffect(()=>{
    if(!session) return;
    let active=true;
    const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live/'+session.room);
    wsRef.current=ws;
    ws.onmessage=e=>{
      if(!active) return;
      const {type,data}=JSON.parse(e.data);
      if(type==='history'){setRows(data);setState('Connected');}
      if(type==='message') setRows(previous=>[...previous,data]);
      if(type==='error') setError(data);
    };
    ws.onclose=()=>{if(active)setState('Disconnected');};
    return ()=>{active=false;wsRef.current=null;ws.close();};
  },[session]);
  useEffect(()=>{if(feed.current && follow.current) feed.current.scrollTop=feed.current.scrollHeight;},[rows]);
  function join(){
    if(!name.trim() || !roomPattern.test(room)) return;
    follow.current=true;setRows([]);setError('');setState('Joining');
    setSession({name:name.trim(),room});
  }
  function send(e){
    e.preventDefault();
    if(!draft.trim() || state!=='Connected' || wsRef.current?.readyState!==WebSocket.OPEN)return;
    wsRef.current.send(JSON.stringify({author:session.name,body:draft.trim()}));
    follow.current=true;setDraft('');setError('');input.current.focus();
  }
  return <><header className="brandbar"><div className="brand"><Mark/>Commonroom<span className="branddot">.</span></div>
    {session && <button className="leave" onClick={()=>{setSession(null);setDraft('');}}>Leave room ↗</button>}</header>
    {!session?<main className="lobby"><section className="poster"><Artwork/><h1>Pull up<br/>a <em>chair.</em></h1></section>
    <section className="entry"><div className="entry-inner"><span className="roomicon" aria-hidden="true">#</span><h2>Join a room</h2><p>Choose a name and meet your people in a shared room.</p>
    <form onSubmit={e=>{e.preventDefault();join();}}><label>Your name<input required maxLength={40} autoComplete="nickname" placeholder="e.g. Mani" value={name} onChange={e=>setName(e.target.value)}/></label>
    <label>Room name<input required maxLength={40} pattern={'[a-z0-9\\-]{1,40}'} aria-describedby="hint" value={room} onChange={e=>setRoom(e.target.value.toLowerCase())}/></label>
    <small id="hint">Use lowercase letters, numbers or hyphens. Friends can join using the same room name.</small>
    <button className="primary" disabled={!name.trim()||!roomPattern.test(room)}>Join room <span>→</span></button></form></div></section></main>:
    <main className="room"><aside><div><span className="caption">CURRENT ROOM</span><div className="roomtag"># {session.room}</div></div>
    <div className="identity"><div className="avatar">{session.name.slice(0,1).toUpperCase()}</div><div><small>Chatting as</small><strong>{session.name}</strong></div></div></aside>
    <section className="chat"><div className="chathead"><div><span className="caption">CONVERSATION</span><h2># {session.room}</h2></div><span role="status" className={'status '+(state==='Connected'?'online':'')}>{state}</span></div>
    <div className="feed" ref={feed} role="log" aria-label="Conversation messages" onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<70;}}>
    {rows.length===0 && <div className="empty"><Mark/><h3>{state==='Connected'?'A quiet room.':state==='Joining'?'Opening the room…':'Connection closed'}</h3>{state==='Connected'&&<p>Say hello to start the conversation.</p>}</div>}
    {rows.map((m,i)=><React.Fragment key={m.id}>{(!i || dateLabel(rows[i-1].created_at)!==dateLabel(m.created_at))&&<div className="date">{dateLabel(m.created_at)}</div>}
    <article className={m.author===session.name?'mine':''}><div className="meta"><strong>{m.author}</strong><time>{timeLabel(m.created_at)}</time></div><div className="bubble">{m.body}</div></article></React.Fragment>)}</div>
    {error&&<div role="alert" className="notice">{error}</div>}
    {state==='Disconnected'&&<div className="notice">Connection lost. <button onClick={join}>Reconnect</button></div>}
    <form className="composer" onSubmit={send}><input ref={input} aria-label="Message" maxLength={1000} placeholder="Say hello to your room…" value={draft} onChange={e=>setDraft(e.target.value)}/><button className="send" disabled={state!=='Connected'||!draft.trim()}>Send ↑</button></form></section></main>}</>;
}
createRoot(document.getElementById('root')).render(<App/>);
