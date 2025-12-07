import React, { useEffect, useState } from "react";
import axios from "axios";

const ClaimHistory = () => {
  const [claims, setClaims] = useState([]);

  const loadHistory = async () => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/admin/claims`);
    const all = res.data.items || [];

    const completed = all.filter(
      (i) => i.status === "claimed" || i.status === "closed"
    );

    setClaims(completed);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="history-container">
      <h2>Claim History</h2>

      {claims.length === 0 && <p>No claim history yet.</p>}

      {claims.map((it) => (
        <div
          key={it._id}
          style={{
            border: "1px solid #ccc",
            padding: 12,
            marginBottom: 10,
            borderRadius: 10,
            background: "#fff",
          }}
        >
          <strong>{it.itemType}</strong>
          <p>{it.description}</p>
          <p><b>Status:</b> {it.status}</p>

          {it.claimant && (
            <p>
              <b>Claimed By:</b> {it.claimant.name} ({it.claimant.email})
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default ClaimHistory;
