import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import NotificationsModal from "../pages/Notifications";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [showModal, setShowModal] = useState(false);
  const [count, setCount] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const profileRef = useRef();

  useEffect(() => {
    loadCount();
  }, []);

  /* Close profile menu on outside click */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadCount = async () => {
    try {
      const res = await api.get("/notifications/my");
      const unread = (res.data || []).filter(n => n.is_read === 0);
      setCount(unread.length);
    } catch (err) {
      console.error("Notification count error:", err);
    }
  };

  const getTitle = () => {
    switch (location.pathname) {
      case "/dashboard": return "Dashboard";
      case "/employees": return "Employees";
      case "/attendance": return "Attendance";
      case "/leave": return "Leave Management";
      case "/payroll": return "Payroll";
      case "/settings": return "Settings";
      case "/profile": return "My Profile";
      default: return "HRMS";
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <>
      <header className="navbar" style={styles.navbar}>
        <h3>{getTitle()}</h3>

        <div style={styles.right}>

          {/* 🔔 Notification Bell */}
          <div style={styles.bell} onClick={() => setShowModal(true)}>
            🔔
            {count > 0 && <span style={styles.badge}>{count}</span>}
          </div>

          {/* 👤 Profile Dropdown */}
          <div style={styles.profileWrapper} ref={profileRef}>
            <div
              style={styles.avatar}
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              👤
            </div>

            {showProfileMenu && (
              <div style={styles.dropdown}>
                <div
                  style={styles.menuItem}
                  onClick={() => {
                    navigate("/profile");
                    setShowProfileMenu(false);
                  }}
                >
                  My Profile
                </div>

                <div
                  style={styles.menuItem}
                  onClick={() => {
                    navigate("/settings");
                    setShowProfileMenu(false);
                  }}
                >
                  Settings
                </div>

                <div style={styles.divider}></div>

                <div
                  style={{ ...styles.menuItem, color: "#dc2626" }}
                  onClick={logout}
                >
                  Logout
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Notifications Modal */}
      <NotificationsModal
        show={showModal}
        onClose={() => {
          setShowModal(false);
          loadCount();
        }}
      />
    </>
  );
}

/* ================= STYLES ================= */

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    background: "#fff",
    borderBottom: "1px solid #eee"
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: 20
  },
  bell: {
    position: "relative",
    fontSize: 22,
    cursor: "pointer"
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -8,
    background: "#dc2626",
    color: "#fff",
    borderRadius: "50%",
    width: 18,
    height: 18,
    fontSize: 11,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold"
  },
  profileWrapper: {
    position: "relative"
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "#f3f4f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    fontSize: 18
  },
  dropdown: {
    position: "absolute",
    right: 0,
    top: 45,
    background: "#fff",
    borderRadius: 10,
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    minWidth: 160,
    zIndex: 1000,
    overflow: "hidden"
  },
  menuItem: {
    padding: "10px 14px",
    cursor: "pointer",
    fontSize: 14,
    transition: "background 0.2s"
  },
  divider: {
    height: 1,
    background: "#eee"
  }
};
