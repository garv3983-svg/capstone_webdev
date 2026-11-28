import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form,setForm]=useState({title:"",description:"",venue:"",date:"",ticketCategories:[{name:"General",price:499,capacity:50}]});
  const [error,setError]=useState("");

  function update(i,key,value){const a=[...form.ticketCategories];a[i]={...a[i],[key]:value};setForm({...form,ticketCategories:a});}
  function add(){setForm({...form,ticketCategories:[...form.ticketCategories,{name:"",price:0,capacity:10}]});}
  function remove(i){setForm({...form,ticketCategories:form.ticketCategories.filter((_,j)=>j!==i)});}

  async function submit(e){e.preventDefault();try{await api("/events",{method:"POST",body:JSON.stringify(form)});navigate("/organiser");}catch(e){setError(e.message);}}
  return <section className="formPage"><p className="eyebrow">ORGANISER</p><h1>Create event</h1><form className="card form" onSubmit={submit}>
    <input placeholder="Event title" required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
    <textarea placeholder="Description" required value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
    <input placeholder="Venue" required value={form.venue} onChange={e=>setForm({...form,venue:e.target.value})}/>
    <input type="datetime-local" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/>
    <h3>Ticket categories</h3>
    {form.ticketCategories.map((c,i)=><div className="categoryRow" key={i}><input placeholder="Category" value={c.name} onChange={e=>update(i,"name",e.target.value)} required/><input type="number" min="0" placeholder="Price" value={c.price} onChange={e=>update(i,"price",e.target.value)} required/><input type="number" min="1" placeholder="Capacity" value={c.capacity} onChange={e=>update(i,"capacity",e.target.value)} required/>{form.ticketCategories.length>1&&<button type="button" onClick={()=>remove(i)}>×</button>}</div>)}
    <button type="button" className="outline" onClick={add}>+ Add category</button>
    {error&&<div className="alert">{error}</div>}<button className="btn">Publish event</button>
  </form></section>;
}