import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { DefaultEditor } from "react-simple-wysiwyg";
import { toast } from "react-toastify";
const EditBlog = () => {
  const [html, setHtml] = useState("");
  const [preview, setPreview] = useState(null);
  const params = useParams();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  // Load existing blog
  const fetchBlog = async () => {
    try {
      const res = await fetch(`http://localhost:8000/api/blogs/${params.id}`);
      const result = await res.json();
      if (result.data) {
        reset(result.data);
        setHtml(result.data.description || "");
        if (result.data.image) {
          setPreview(`http://localhost:8000/storage/${result.data.image}`);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load blog data");
    }
  };
  useEffect(() => {
    fetchBlog();
  }, []);
  const onChange = (e) => setHtml(e.target.value);
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setPreview(URL.createObjectURL(file));
  };
  const formSubmit = async (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("sortDesc", data.sortDesc);
    formData.append("description", html);
    formData.append("author", data.author);
    if (data.image && data.image.length > 0 && data.image[0] instanceof File) {
      formData.append("image", data.image[0]);
    }
    // Laravel needs _method=PUT because FormData cannot directly use PUT
    formData.append("_method", "PUT");
    try {
      const res = await fetch(`http://localhost:8000/api/blogs/${params.id}`, {
        method: "POST", // ✅ use POST + _method=PUT
        body: formData,
      });
      const result = await res.json();
      if (!res.ok || result.status === false) {
        if (result.errors) {
          Object.values(result.errors).forEach((msgArr) =>
            msgArr.forEach((msg) => toast.error(msg))
          );
        } else {
          toast.error(result.message || "Something went wrong!");
        }
        return;
      }
      toast.success("Blog updated successfully!");
      navigate("/");
    } catch (error) {
      console.error(error);
      toast.error("Network error. Please try again!");
    }
  };
  return (
    <div className="container">
      <div className="d-flex justify-content-between pt-3 mb-3">
        <h4>Edit Blog</h4>
        <a href="/" className="btn btn-dark">
          Back
        </a>
      </div>
      <form onSubmit={handleSubmit(formSubmit)}>
        <div className="card border-0 shadow-lg">
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                {...register("title", { required: true, maxLength: 255 })}
                type="text"
                className={`form-control ${errors.title && "is-invalid"}`}
                placeholder="Enter Title"
              />
              {errors.title && <p role="invalid-feedback">Title is required</p>}
            </div>
            <div className="mb-3">
              <label className="form-label">Short Desc</label>
              <textarea
                {...register("sortDesc", { required: true, maxLength: 1000 })}
                rows={5}
                placeholder="Enter Short Description"
                className={`form-control ${errors.sortDesc && "is-invalid"}`}
              ></textarea>
              {errors.sortDesc && (
                <p role="invalid-feedback">Short Description is required</p>
              )}
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <DefaultEditor
                value={html}
                onChange={onChange}
                containerProps={{ style: { height: "400px" } }}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Image</label>
              <input
                {...register("image")}
                type="file"
                accept="image/*"
                className="form-control"
                onChange={handleImageChange}
              />
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="img-thumbnail mt-2"
                  style={{ width: "200px" }}
                />
              )}
            </div>
            <div className="mb-3">
              <label className="form-label">Author</label>
              <input
                {...register("author", { required: true, maxLength: 255 })}
                type="text"
                className={`form-control ${errors.author && "is-invalid"}`}
                placeholder="Enter Author"
              />
              {errors.author && (
                <p role="invalid-feedback">Author is required</p>
              )}
            </div>
            <div className="mb-3">
              <button type="submit" className="btn btn-primary">
                Update
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
export default EditBlog;
