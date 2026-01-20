import { useEffect, useState } from "react";
import api from "../api";

export default function Departments() {
    const [departments, setDepartments] = useState([]);
    const [name, setName] = useState("");
    const [editId, setEditId] = useState(null);

    const load = async () => {
        const res = await api.get("/hr/departments");
        setDepartments(res.data);
    };

    useEffect(() => {
        load();
    }, []);

    const submit = async () => {
        if (!name.trim()) return alert("Enter department name");

        if (editId) {
            // optional if you add update API later
            alert("Update API not implemented yet");
        } else {
            await api.post("/hr/departments", { name });
        }

        setName("");
        setEditId(null);
        load();
    };

    return (
        <div className="main">
            <h2>🏢 Departments</h2>

            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                <input
                    type="text"
                    placeholder="Department name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button onClick={submit}>
                    {editId ? "Update" : "Add"}
                </button>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Department</th>
                    </tr>
                </thead>
                <tbody>
                    {departments.map((d, i) => (
                        <tr key={d.id}>
                            <td>{i + 1}</td>
                            <td>{d.name}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {departments.length === 0 && (
                <div style={{ padding: 20, color: "#777" }}>No departments found</div>
            )}
        </div>
    );
}
