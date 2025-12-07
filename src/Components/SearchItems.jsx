import React, { useState, useEffect } from "react";
import axios from "axios";

const SearchItems = () => {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [itemType, setItemType] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);

  const loggedEmail = localStorage.getItem("email");

  // ---------------- LOAD ITEMS ----------------
  const search = async () => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/search-items`, { q, type });
      let results = res.data.items || [];

      // ❌ Hide closed + archived
      results = results.filter(
        (it) => it.status !== "closed" && it.status !== "archived"
      );

      // FILTER: itemType
      if (itemType)
        results = results.filter((it) =>
          it.itemType?.toLowerCase().includes(itemType.toLowerCase())
        );

      // FILTER: subCategory
      if (subCategory)
        results = results.filter((it) =>
          it.subCategory?.toLowerCase().includes(subCategory.toLowerCase())
        );

      // FILTER: location
      if (location)
        results = results.filter((it) =>
          it.location?.toLowerCase().includes(location.toLowerCase())
        );

      // FILTER: start date
      if (startDate)
        results = results.filter(
          (it) => new Date(it.dateTime) >= new Date(startDate)
        );

      // FILTER: end date
      if (endDate)
        results = results.filter(
          (it) => new Date(it.dateTime) <= new Date(endDate + "T23:59:59")
        );

      setItems(results);
    } catch (err) {
      console.error(err);
      alert("Search failed");
    }
  };

  useEffect(() => {
    search();
  }, []);

  // ---------------- CLEAR FILTERS ----------------
  const clearFilters = () => {
    setQ("");
    setType("");
    setItemType("");
    setSubCategory("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    search();
  };

  // ---------------- WITHDRAW CLAIM ----------------
  const withdrawClaim = async (id) => {
    if (!window.confirm("Withdraw your claim?")) return;

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/admin/claims/${id}/withdraw`);

      if (res.data.status === "success") {
        alert("Claim withdrawn");
        search();
      }
    } catch (err) {
      console.error(err);
      alert("Could not withdraw claim");
    }
  };

  // ---------------- MAKE CLAIM ----------------
  const makeClaim = async (item) => {
    if (item.reporterEmail === loggedEmail)
      return alert("❌ You cannot claim your own item");

    const name = prompt("Your name:");
    const email = prompt("Your email:");
    const phone = prompt("Your phone (optional):");

    if (!name || !email) {
      alert("Name + email required");
      return;
    }

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/claim-item`, {
        itemId: item._id,
        name,
        email,
        phone,
      });

      if (res.data.status === "success") {
        alert("Claim submitted");
        search();
      }
    } catch (err) {
      console.error(err);
      alert("Claim failed");
    }
  };

  // ---------------- EDIT SUBMIT ----------------
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.put(
        `${process.env.REACT_APP_API_URL}/admin/items/${editingItem._id}`,
        {
          itemType: editingItem.itemType,
          subCategory: editingItem.subCategory,
          location: editingItem.location,
          description: editingItem.description,
        }
      );

      if (res.data.status === "success") {
        alert("Item updated");
        setEditingItem(null);
        search();
      }
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  // ---------------- DELETE ITEM ----------------
  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/admin/items/${id}/reject`);

      if (res.data.status === "success") {
        alert("Item deleted");
        search();
      }
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <div className="report-container">
      <h2>Search Items</h2>

      {/* FILTER BAR */}
      <div className="filters-container">

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search keywords..."
        />

        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Type (All)</option>
          <option value="lost">Lost</option>
          <option value="found">Found</option>
        </select>

        <input
          placeholder="Item Type (Phone, Wallet...)"
          value={itemType}
          onChange={(e) => setItemType(e.target.value)}
        />

        <input
          placeholder="Subcategory"
          value={subCategory}
          onChange={(e) => setSubCategory(e.target.value)}
        />

        <input
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <button onClick={search}>Search</button>

        <button className="clear-btn" onClick={clearFilters}>
          Clear
        </button>
      </div>

      {/* EDIT POPUP */}
      {editingItem && (
        <div className="edit-popup">
          <div className="edit-box">
            <h3>Edit Item</h3>
            <form onSubmit={handleEditSubmit}>
              <label>Item Type</label>
              <input
                value={editingItem.itemType}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, itemType: e.target.value })
                }
              />

              <label>Sub Category</label>
              <input
                value={editingItem.subCategory}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    subCategory: e.target.value,
                  })
                }
              />

              <label>Location</label>
              <input
                value={editingItem.location}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, location: e.target.value })
                }
              />

              <label>Description</label>
              <textarea
                value={editingItem.description}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    description: e.target.value,
                  })
                }
              />

              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <button type="submit">Save</button>
                <button
                  type="button"
                  style={{ background: "#999" }}
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ITEM LIST */}
      <div style={{ marginTop: 20 }}>
        {items.length === 0 && <p>No results</p>}

        {items.map((it) => {
          const isOwner = it.reporterEmail === loggedEmail;
          const hasClaimed = it.claimant && it.claimant.email === loggedEmail;

          return (
            <div key={it._id} className="item-card">
              <strong>
                {it.type.toUpperCase()} - {it.itemType}
                {it.subCategory ? ` (${it.subCategory})` : ""}
              </strong>

              <p>{it.description}</p>
              <p>
                <small>
                  {it.location} • {new Date(it.dateTime).toLocaleString()}
                </small>
              </p>

              {it.imagePath && (
                <img
                  src={`${process.env.REACT_APP_API_URL}${it.imagePath}`}
                  alt="item"
                  style={{ maxWidth: 200 }}
                />
              )}

              <div style={{ marginTop: 10 }}>
                {/* OWNER MESSAGE */}
                {isOwner && (
                  <p style={{ color: "red", fontWeight: "bold" }}>
                    You reported this item — cannot claim
                  </p>
                )}

                {/* WITHDRAW CLAIM */}
                {hasClaimed && (
                  <button
                    style={{ background: "#f57c00", marginRight: 10 }}
                    onClick={() => withdrawClaim(it._id)}
                  >
                    Withdraw Claim
                  </button>
                )}

                {/* CLAIM BUTTON */}
                {!isOwner && !hasClaimed && (
                  <button onClick={() => makeClaim(it)}>Claim</button>
                )}

                {/* EDIT / DELETE (Owner only) */}
                {isOwner && (
                  <>
                    <button
                      style={{ marginLeft: 10, background: "#ffa726" }}
                      onClick={() => setEditingItem(it)}
                    >
                      Edit
                    </button>

                    <button
                      style={{ marginLeft: 10, background: "#e53935" }}
                      onClick={() => deleteItem(it._id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* STYLES */}
      <style>{`
        .filters-container {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 15px;
        }
        .filters-container input,
        .filters-container select {
          padding: 8px;
          border-radius: 5px;
          border: 1px solid #ccc;
        }
        .clear-btn {
          background: #888;
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
        }
        .edit-popup {
          position: fixed;
          top:0; left:0;
          width:100%; height:100%;
          background: rgba(0,0,0,0.4);
          display:flex; justify-content:center; align-items:center;
        }
        .edit-box {
          background:#fff; padding:20px; width:400px;
          border-radius:10px; box-shadow:0 5px 20px rgba(0,0,0,0.3);
        }
        .item-card {
          border:1px solid #ddd;
          padding:14px; border-radius:10px;
          margin-bottom:12px;
          background:#fff;
        }
      `}</style>
    </div>
  );
};

export default SearchItems;
