import { useEffect, useState } from "react";
import api from "../../api";

export default function ApplyLeave() {
  const [types, setTypes] = useState([]);
  const [blockedRanges, setBlockedRanges] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
    is_half_day: false,
    half_day_type: "", // FIRST_HALF | SECOND_HALF
  });

  const [showModal, setShowModal] = useState(false);
  const [modalMsg, setModalMsg] = useState("");
  const [conflicts, setConflicts] = useState([]);

  /* ================= LOAD ================= */

  useEffect(() => {
    api.get("/leaves/types").then((res) => setTypes(res.data || []));
    api
      .get("/leaves/blocked-dates/my")
      .then((res) => setBlockedRanges(res.data || []));
  }, []);

  const selectedType = types.find(
    (t) => t.id == form.leave_type_id
  );

  /* ================= OVERLAP CHECK ================= */

  const findConflicts = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);

    return blockedRanges.filter((r) => {
      const rs = new Date(r.start_date);
      const re = new Date(r.end_date);
      return rs <= e && re >= s;
    });
  };

  /* ================= SUBMIT ================= */

  const submit = async (e) => {
    e.preventDefault();

    // 🔒 Sick leave half validation
    if (
      selectedType?.name === "Sick Leave" &&
      form.is_half_day &&
      !form.half_day_type
    ) {
      setModalMsg("Please select which half you are taking sick leave.");
      setConflicts([]);
      setShowModal(true);
      return;
    }

    const finalEnd = form.is_half_day
      ? form.start_date
      : form.end_date;

    const conflictsFound = findConflicts(
      form.start_date,
      finalEnd
    );

    if (conflictsFound.length > 0) {
      setConflicts(conflictsFound);
      setModalMsg(
        "You already have leave(s) applied for the following date range(s):"
      );
      setShowModal(true);
      return;
    }

    try {
      setLoading(true);

      await api.post("/leaves/apply", {
        ...form,
        end_date: finalEnd,
      });

      setForm({
        leave_type_id: "",
        start_date: "",
        end_date: "",
        reason: "",
        is_half_day: false,
        half_day_type: "",
      });
    } catch (err) {
      setModalMsg(
        err.response?.data?.message || "Failed to apply leave"
      );
      setConflicts([]);
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="main">
      <h2>Apply Leave</h2>

      <form onSubmit={submit} style={{ maxWidth: 420 }}>
        {/* LEAVE TYPE */}
        <label>Leave Type</label>
        <select
          value={form.leave_type_id}
          onChange={(e) =>
            setForm({
              ...form,
              leave_type_id: e.target.value,
              is_half_day: false,
              half_day_type: "",
            })
          }
          required
        >
          <option value="">Select</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        {/* START DATE */}
        <label>Start Date</label>
        <input
          type="date"
          value={form.start_date}
          onChange={(e) =>
            setForm({ ...form, start_date: e.target.value })
          }
          required
        />

        {/* END DATE */}
        {!form.is_half_day && (
          <>
            <label>End Date</label>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) =>
                setForm({ ...form, end_date: e.target.value })
              }
              required
            />
          </>
        )}

        {/* ================= SICK LEAVE HALF DAY ================= */}
        {selectedType?.name === "Sick Leave" && (
          <>
            <label style={{ marginTop: 8 }}>
              <input
                type="checkbox"
                checked={form.is_half_day}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_half_day: e.target.checked,
                    half_day_type: "",
                  })
                }
              />{" "}
              Half Day (0.5)
            </label>

            {form.is_half_day && (
              <>
                <label>Which Half?</label>
                <select
                  value={form.half_day_type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      half_day_type: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select Half</option>
                  <option value="FIRST_HALF">
                    First Half (Morning)
                  </option>
                  <option value="SECOND_HALF">
                    Second Half (Evening)
                  </option>
                </select>
              </>
            )}
          </>
        )}

        {/* REASON */}
        <label>Reason</label>
        <textarea
          value={form.reason}
          onChange={(e) =>
            setForm({ ...form, reason: e.target.value })
          }
        />

        <button disabled={loading}>
          {loading ? "Submitting..." : "Apply Leave"}
        </button>
      </form>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div style={modal.backdrop}>
          <div style={modal.box}>
            <h3 style={{ marginTop: 0 }}>Leave Not Allowed</h3>

            <p>{modalMsg}</p>

            {conflicts.length > 0 && (
              <ul style={{ marginTop: 10 }}>
                {conflicts.map((c, i) => (
                  <li key={i}>
                    {c.start_date} → {c.end_date} ({c.status})
                  </li>
                ))}
              </ul>
            )}

            <div style={{ textAlign: "right", marginTop: 20 }}>
              <button onClick={() => setShowModal(false)}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= MODAL STYLES ================= */

const modal = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  box: {
    background: "#fff",
    padding: 20,
    borderRadius: 8,
    width: 380,
    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
  },
};
