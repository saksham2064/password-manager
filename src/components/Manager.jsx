import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Plus, Copy, Edit, Trash2, CheckCircle, XCircle, Info } from "lucide-react";

// Toast Component
const Toast = ({ message, type, onClose }) => {
  const icons = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <XCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
  };

  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${colors[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 min-w-64`}>
      {icons[type]}
      <span>{message}</span>
    </div>
  );
};

// Validation helpers
const isValidWebsite = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const isValidUsername = (username) => username && username.trim().length >= 3;
const isValidPassword = (password) => password && password.length >= 6;

// Main Manager Component
const Manager = () => {
  const API = "http://localhost:3000";

  const [form, setForm] = useState({ site: "", username: "", password: "" });
  const [passwordArray, setPasswordArray] = useState([]);
  const [show, setShow] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Toast helper
  const showToast = (message, type = "success") => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2);
    setToasts((prev) => [...prev, { id, message, type }]);
  };
  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Fetch passwords from backend
  useEffect(() => {
    const fetchPasswords = async () => {
      try {
        const res = await fetch(API);
        const data = await res.json();
        // Normalize _id to string
        const normalized = data.map((item) => ({ ...item, _id: item._id.toString() }));
        setPasswordArray(normalized);
      } catch (err) {
        console.error(err);
        showToast("Failed to fetch passwords", "error");
      }
    };
    fetchPasswords();
  }, []);

  // Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Restrict input by field
    if (name === "site") {
      setForm((prev) => ({ ...prev, site: value }));
    } else if (name === "username") {
      // Allow only letters, numbers, underscore, dot, @, hyphen
      const filtered = value.replace(/[^a-zA-Z0-9@._-]/g, "");
      setForm((prev) => ({ ...prev, username: filtered }));
    } else if (name === "password") {
      // Allow printable ASCII characters only
      const filtered = value.replace(/[^\x20-\x7E]/g, "");
      setForm((prev) => ({ ...prev, password: filtered }));
    }
  };

  const togglePassword = () => setShow(!show);

  const savePassword = async () => {
    if (!form.site || !form.username || !form.password) {
      showToast("Please fill all fields!", "error");
      return;
    }

    if (!isValidWebsite(form.site)) {
      showToast("Enter a valid website URL!", "error");
      return;
    }

    if (!isValidUsername(form.username)) {
      showToast("Username must be at least 3 characters and valid!", "error");
      return;
    }

    if (!isValidPassword(form.password)) {
      showToast("Password must be at least 6 characters!", "error");
      return;
    }

    if (isEditing) {
      // Update
      try {
        const res = await fetch(`${API}/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error();
        const updated = await res.json();
        setPasswordArray((prev) => prev.map((p) => (p._id === editId ? updated : p)));
        showToast("Password updated!", "success");
      } catch (err) {
        console.error(err);
        showToast("Failed to update password", "error");
      }
      setIsEditing(false);
      setEditId(null);
    } else {
      // Add new
      try {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error();
        const saved = await res.json();
        setPasswordArray((prev) => [...prev, { ...saved, _id: saved._id.toString() }]);
        showToast("Password added!", "success");
      } catch (err) {
        console.error(err);
        showToast("Failed to add password", "error");
      }
    }

    setForm({ site: "", username: "", password: "" });
  };

  const editPassword = (id) => {
    const item = passwordArray.find((p) => p._id === id);
    if (!item) return;
    setForm({ site: item.site, username: item.username, password: item.password });
    setIsEditing(true);
    setEditId(id);
    showToast("Edit mode activated", "info");
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setForm({ site: "", username: "", password: "" });
    showToast("Edit cancelled", "info");
  };

  const deletePassword = async (id) => {
    if (!window.confirm("Are you sure you want to delete this password?")) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setPasswordArray((prev) => prev.filter((p) => p._id !== id));
      showToast("Password deleted", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to delete password", "error");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Copied to clipboard!", "success");
  };

  // JSX
  return (
    <>
      {/* Toasts */}
      <div className="fixed z-50 flex flex-col gap-2 top-4 right-4">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </div>

      <div className="min-h-screen px-4 py-8 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-4xl font-bold text-gray-800">Password Manager</h1>
            <p className="text-gray-600">Securely store and manage your credentials</p>
          </div>

          {/* Form */}
          <div className="p-6 mb-8 bg-white rounded-lg shadow-lg">
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">Website / Application</label>
                <input
                  type="text"
                  name="site"
                  value={form.site}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">Username / Email</label>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="user@example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">Password</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={togglePassword}
                    className="absolute text-gray-500 -translate-y-1/2 right-3 top-1/2 hover:text-gray-700"
                  >
                    {show ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={savePassword}
                  className="flex items-center justify-center flex-1 gap-2 px-6 py-2 text-white transition bg-purple-600 rounded-lg hover:bg-purple-700"
                >
                  <Plus size={20} /> {isEditing ? "Update Password" : "Add Password"}
                </button>
                {isEditing && (
                  <button
                    onClick={cancelEdit}
                    className="px-6 py-2 text-gray-700 transition bg-gray-300 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="p-6 bg-white rounded-lg shadow-lg">
            <h2 className="mb-4 text-2xl font-bold text-gray-800">Your Passwords</h2>
            {passwordArray.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-lg text-gray-500">No passwords saved</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="px-4 py-3 font-semibold text-left text-gray-700">Site</th>
                      <th className="px-4 py-3 font-semibold text-left text-gray-700">Username</th>
                      <th className="px-4 py-3 font-semibold text-left text-gray-700">Password</th>
                      <th className="px-4 py-3 font-semibold text-center text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passwordArray.map((item) => (
                      <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-800">{item.site}</td>
                        <td className="px-4 py-3 text-gray-800">{item.username}</td>
                        <td className="px-4 py-3 text-gray-800">{show ? item.password : "••••••••"}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-center gap-2">
                            <button onClick={() => copyToClipboard(item.password)} className="p-2 text-blue-500 rounded hover:bg-blue-50">
                              <Copy size={18} />
                            </button>
                            <button onClick={() => editPassword(item._id)} className="p-2 text-green-500 rounded hover:bg-green-50">
                              <Edit size={18} />
                            </button>
                            <button onClick={() => deletePassword(item._id)} className="p-2 text-red-500 rounded hover:bg-red-50">
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Manager;
