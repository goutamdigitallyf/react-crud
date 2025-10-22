import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { DefaultEditor } from "react-simple-wysiwyg";
import { toast } from "react-toastify";
const CreateBlog = () => {
  const [html, setHtml] = React.useState("");
  const [preview, setPreview] = React.useState(null);
  const navigate = useNavigate();
  function onChange(e) {
    setHtml(e.target.value);
  }
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const formSubmit = async (data) => {
    // Create FormData (important for file uploads)
    const formData = new FormData();
    // Append normal fields
    formData.append("title", data.title);
    formData.append("shortDesc", data.shortDesc);
    formData.append("description", html);
    formData.append("author", data.author);
    // Append file (image)
    if (data.image && data.image[0]) {
      formData.append("image", data.image[0]);
    }
    try {
      const res = await fetch("http://localhost:8000/api/blog", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (!res.ok) {
        if (result.errors) {
          Object.values(result.errors).forEach((msgArr) => {
            msgArr.forEach((msg) => toast.error(msg));
          });
        } else {
          toast.error(result.message || "Something went wrong!");
        }
        return;
      }
      toast.success("Blog added successfully!");
      navigate("/");
    } catch (error) {
      console.error(error);
      toast.error("Network error. Please try again!");
    }
  };
  return (
    <div className="container">
      <div className="d-flex justify-content-between pt-3 mb-3">
        <h4>Create Blog</h4>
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
                {...register("shortDesc", { required: true, maxLength: 255 })}
                id="description"
                placeholder="Enter Short Description"
                rows={5}
                className={`form-control ${errors.shortDesc && "is-invalid"}`}
              ></textarea>
              {errors.shortDesc && (
                <p role="invalid-feedback">Short Description is required</p>
              )}
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <DefaultEditor
                value={html}
                containerProps={{ style: { height: "400px" } }}
                onChange={onChange}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Image</label>
              <input
                {...register("image", { required: true })}
                type="file"
                accept="image/*"
                className={`form-control ${errors.image && "is-invalid"}`}
                onChange={handleImageChange}
              />
              {errors.image && <p role="invalid-feedback">Image is required</p>}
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
                Create
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
export default CreateBlog;
