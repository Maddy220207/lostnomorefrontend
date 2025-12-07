import React, { useState } from "react";
import axios from "axios";

const ReportItem = ({ type = "lost" }) => {

  const [form, setForm] = useState({
    itemType: "",
    subCategory: "",
    location: "",
    dateTime: "",
    description: "",
    reporterEmail: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);



  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onFile = e => {
    const file = e.target.files[0];
    setImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append("type", type);
      Object.keys(form).forEach(key => data.append(key, form[key]));
      if (image) data.append("image", image);

      const res = await axios.post(`${process.env.REACT_APP_API_URL}/report-item`, data, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      alert(res.data.message || "Reported!");


      setForm({
        itemType: "",
        subCategory: "",
        location: "",
        dateTime: "",
        description: "",
        reporterEmail: ""
      });

      setImage(null);
      setPreview(null);

    } catch (err) {
      console.error(err);
      alert("Error reporting item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-container">
      <h2>{type === "lost" ? "Report Lost Item" : "Report Found Item"}</h2>

      <form onSubmit={handleSubmit}>
        <label>Item Type</label>
        <input name="itemType" value={form.itemType} onChange={onChange} required />

        <label>Sub-category</label>
        <input name="subCategory" value={form.subCategory} onChange={onChange} />

        <label>Location (Building / Area)</label>
        <input name="location" value={form.location} onChange={onChange} required />

        <label>Date & Time</label>
        <input type="datetime-local" name="dateTime" value={form.dateTime} onChange={onChange} />

        <label>Description</label>
        <textarea name="description" value={form.description} onChange={onChange} />

        <label>Your email</label>
        <input type="email" name="reporterEmail" value={form.reporterEmail} onChange={onChange} required />

        <label>Image</label>
        <input type="file" accept="image/*" onChange={onFile} />

        {preview && <img src={preview} alt="Preview" className="report-preview" />}

        <button type="submit" disabled={loading}>
          {loading ? "Reporting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
};

export default ReportItem;
