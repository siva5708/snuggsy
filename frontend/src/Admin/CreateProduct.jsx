import { useEffect, useState } from "react";
import "../AdminStyles/CreateProduct.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTitle from "../components/PageTitle";
import { useDispatch, useSelector } from "react-redux";
import { createProduct, removeErrors, removeSuccess } from "../features/admin/adminSlice";
import { toast } from "react-toastify";

function CreateProduct() {
  const { success, loading, error } = useSelector((state) => state.admin);
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [images, setImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  const [colors, setColors] = useState([]);
  const [variants, setVariants] = useState({}); // { red: { S: 10, M: 5 }, blue: { L: 4 } }

  const categories = ["shirt", "t-shirt", "jeans shirt"];
  const sizeOptions = ["S", "M", "L", "XL"];
  const colorOptions = ["Red", "Blue", "Green", "Black", "White"];

  const handleColorChange = (color) => {
    let updated = [...colors];
    if (colors.includes(color)) {
      updated = updated.filter((c) => c !== color);
      const newVariants = { ...variants };
      delete newVariants[color];
      setVariants(newVariants);
    } else {
      updated.push(color);
      setVariants((prev) => ({ ...prev, [color]: {} }));
    }
    setColors(updated);
  };

  const handleSizeChange = (color, size) => {
    const existingSizes = variants[color] || {};
    const updated = { ...existingSizes };
    if (size in existingSizes) {
      delete updated[size];
    } else {
      updated[size] = 0;
    }
    setVariants((prev) => ({ ...prev, [color]: updated }));
  };

  const handleStockChange = (color, size, value) => {
    setVariants((prev) => ({
      ...prev,
      [color]: {
        ...prev[color],
        [size]: Number(value),
      },
    }));
  };

  const createProductImage = (e) => {
    const files = Array.from(e.target.files);
    setImages([]);
    setImagePreview([]);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImagePreview((old) => [...old, reader.result]);
          setImages((old) => [...old, file]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const createProductSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.set("name", name);
    formData.set("price", price);
    formData.set("description", description);
    formData.set("category", category);
    formData.set("stock", stock);
    formData.set("colors", JSON.stringify(colors));
    formData.set("variants", JSON.stringify(variants));

    images.forEach((img) => formData.append("images", img));

    dispatch(createProduct(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error, { position: "top-center", autoClose: 3000 });
      dispatch(removeErrors());
    }
    if (success) {
      toast.success("Product Created successfully", {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeSuccess());
      setName("");
      setPrice("");
      setDescription("");
      setCategory("");
      setStock("");
      setColors([]);
      setVariants({});
      setImages([]);
      setImagePreview([]);
    }
  }, [dispatch, error, success]);

  return (
    <>
      <Navbar />
      <PageTitle title="Create Product" />
      <div className="create-product-container">
        <h1 className="form-title">Create Product</h1>
        <form className="product-form" onSubmit={createProductSubmit}>
          <input
            type="text"
            className="form-input"
            placeholder="Enter Product Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="number"
            className="form-input"
            placeholder="Enter Product Price"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Enter Product Description"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <select
            className="form-select"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Choose a Category</option>
            {categories.map((item) => (
              <option value={item} key={item}>{item}</option>
            ))}
          </select>
          <input
            type="number"
            className="form-input"
            placeholder="Total Stock (Optional)"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />

          <div className="form-colors">
            <label>Select Colors:</label>
            {colorOptions.map((color) => (
              <label key={color} style={{ marginRight: "10px" }}>
                <input
                  type="checkbox"
                  value={color}
                  checked={colors.includes(color)}
                  onChange={() => handleColorChange(color)}
                />
                {color}
              </label>
            ))}
          </div>

          {colors.map((color) => (
            <div key={color} className="variant-section">
              <h4>{color} Variants</h4>
              {sizeOptions.map((size) => (
                <div key={size} className="size-stock-pair">
                  <label>
                    <input
                      type="checkbox"
                      checked={variants[color]?.hasOwnProperty(size)}
                      onChange={() => handleSizeChange(color, size)}
                    />
                    {size}
                  </label>
                  {variants[color]?.hasOwnProperty(size) && (
                    <input
                      type="number"
                      placeholder={`Stock for ${color} - ${size}`}
                      min="0"
                      required
                      value={variants[color][size]}
                      onChange={(e) =>
                        handleStockChange(color, size, e.target.value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          ))}

          <div className="file-input-container">
            <input
              type="file"
              accept="image/*"
              className="form-input-file"
              multiple
              onChange={createProductImage}
            />
          </div>

          <div className="image-preview-container">
            {imagePreview.map((img, index) => (
              <img src={img} alt="Preview" className="image-preview" key={index} />
            ))}
          </div>

          <button className="submit-btn" type="submit">
            {loading ? "Creating Product..." : "Create"}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
}

export default CreateProduct;