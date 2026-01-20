import { useEffect, useState } from "react";
import api from "../api";

export default function SelfService() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="main">
      <h1>Employee Self Service</h1>

      <div className="tabs">
        <button className={`tab ${activeTab==="profile"?"active":""}`} onClick={()=>setActiveTab("profile")}>My Profile</button>
        <button className={`tab ${activeTab==="documents"?"active":""}`} onClick={()=>setActiveTab("documents")}>Documents</button>
        <button className={`tab ${activeTab==="offer"?"active":""}`} onClick={()=>setActiveTab("offer")}>Offer Letter</button>
      </div>

      {activeTab==="profile" && <Profile />}
      {activeTab==="documents" && <Documents />}
      {activeTab==="offer" && <OfferLetter />}
    </div>
  );
}

/* ================= PROFILE ================= */

function Profile() {
  const [form, setForm] = useState({ first_name:"", last_name:"", email:"", phone:"" });

  useEffect(()=>{
    api.get("/employees/me").then(res=>setForm(res.data||{}));
  },[]);

  const update = async () => {
    await api.put("/employees/me", form);
    alert("Profile updated");
  };

  return (
    <div className="card">
      <h2>My Profile</h2>
      <div className="grid">
        <input placeholder="First Name" value={form.first_name||""} onChange={e=>setForm({...form,first_name:e.target.value})}/>
        <input placeholder="Last Name" value={form.last_name||""} onChange={e=>setForm({...form,last_name:e.target.value})}/>
        <input placeholder="Email" value={form.email||""} onChange={e=>setForm({...form,email:e.target.value})}/>
        <input placeholder="Phone" value={form.phone||""} onChange={e=>setForm({...form,phone:e.target.value})}/>
      </div>
      <button onClick={update}>Update</button>
    </div>
  );
}

/* ================= DOCUMENTS ================= */

function Documents() {
  const [docs,setDocs]=useState([]);
  const [file,setFile]=useState(null);
  const [name,setName]=useState("");

  const load=async()=>{ const res=await api.get("/employees/documents"); setDocs(res.data||[]); };
  useEffect(()=>{load();},[]);

  const upload=async()=>{
    if(!file||!name) return alert("Enter name & select file");
    const fd=new FormData();
    fd.append("name",name);
    fd.append("file",file);
    await api.post("/employees/documents",fd);
    setName(""); setFile(null);
    load();
  };

  const remove=async(id)=>{
    if(!window.confirm("Delete document?")) return;
    await api.delete(`/employees/documents/${id}`);
    load();
  };

  return (
    <>
      <div className="card">
        <h2>Add Document</h2>
        <div className="grid">
          <input placeholder="Document Name" value={name} onChange={e=>setName(e.target.value)}/>
          <input type="file" onChange={e=>setFile(e.target.files[0])}/>
        </div>
        <button onClick={upload}>Upload</button>
      </div>

      <div className="card">
        <h2>My Documents</h2>
        <table>
          <thead>
            <tr><th>Name</th><th>View</th><th>Delete</th></tr>
          </thead>
          <tbody>
            {docs.length===0?(
              <tr><td colSpan="3">No documents</td></tr>
            ):docs.map(d=>(
              <tr key={d.id}>
                <td>{d.name}</td>
                <td><a href={d.url} target="_blank" rel="noreferrer">View</a></td>
                <td><button onClick={()=>remove(d.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ================= OFFER LETTER ================= */

function OfferLetter() {
  const [url,setUrl]=useState(null);

  useEffect(()=>{
    api.get("/employees/offer-letter").then(res=>setUrl(res.data?.url||null));
  },[]);

  return (
    <div className="card">
      <h2>Offer Letter</h2>
      {url ? <a href={url} target="_blank" rel="noreferrer"><button>Download Offer Letter</button></a>
           : <p>No offer letter uploaded</p>}
    </div>
  );
}
