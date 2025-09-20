import { useEffect, useState } from "react";
import "../AdminStyles/UpdateProduct.css";
import Navbar from "../components/Navbar";
import PageTitle from "../components/PageTitle";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  getProductDetails,
} from "../features/products/productSlice";
import {
  updateProduct,
  removeErrors,
  removeSuccess,
} from "../features/admin/adminSlice";
import { toast } from "react-toastify";

function UpdateProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [sizes, setSizes] = useState([]);
  const [sizeStock, setSizeStock] = useState({});
  const [image, setImage] = useState([]);
  const [oldImage, setOldImage] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  const sizeOptions = ["S", "M", "L", "XL"," XXL"];
  const categories = ["shirt", "t-shirt", "jeans shirt"];

  const { product } = useSelector((state) => state.product);
  const { success, error, loading } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { updateId } = useParams();

  useEffect(() => {
    dispatch(getProductDetails(updateId));
  }, [dispatch, updateId]);

  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setPrice(product.price || "");
      setDescription(product.description || "");
      setCategory(product.category || "");
      setStock(product.stock || "");
      setSizes(product.sizes || []);
      setSizeStock(product.sizeStock || {});
      setOldImage(product.images || []);
    }
  }, [product]);

  const handleSizeChange = (e) => {
    const value = e.target.value;
    const updatedSizes = sizes.includes(value)
      ? sizes.filter((s) => s !== value)
      : [...sizes, value];
    setSizes(updatedSizes);

    // Clean up removed size stock
    if (!updatedSizes.includes(value)) {
      const updatedStock = { ...sizeStock };
      delete updatedStock[value];
      setSizeStock(updatedStock);
    }
  };

  const handleSizeStockChange = (size, value) => {
    setSizeStock((prev) => ({ ...prev, [size]: Number(value) }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImage([]);
    setImagePreview([]);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImagePreview((old) => [...old, reader.result]);
          setImage((old) => [...old, file]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const updateProductSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set("name", name);
    myForm.set("price", price);
    myForm.set("description", description);
    myForm.set("category", category);
    myForm.set("stock", stock);
    myForm.set("sizes", JSON.stringify(sizes));
    myForm.set("sizeStock", JSON.stringify(sizeStock));

    image.forEach((img) => {
      myForm.append("images", img);
    });

    dispatch(updateProduct({ id: updateId, formData: myForm }));
  };

  useEffect(() => {
    if (success) {
      toast.success("Product Updated Successfully", {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeSuccess());
      navigate("/admin/products");
    }
    if (error) {
      toast.error(error, { position: "top-center", autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error, success, navigate]);

  return (
    <>
      <Navbar />
      <PageTitle title="Update Product" />
      <div className="update-product-wrapper">
        <h1 className="update-product-title">Update Product</h1>
        <form
          className="update-product-form"
          encType="multipart/form-data"
          onSubmit={updateProductSubmit}
        >
          <label>Product Name</label>
          <input
            type="text"
            className="update-product-input"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Product Price</label>
          <input
            type="number"
            className="update-product-input"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <label>Product Description</label>
          <textarea
            className="update-product-textarea"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <label>Product Category</label>
          <select
            className="update-product-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Choose a Category</option>
            {categories.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>

          <label>Total Stock (Optional)</label>
          <input
            type="number"
            className="update-product-input"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />

          <label>Select Sizes</label>
          <div className="form-sizes">
            {sizeOptions.map((size) => (
              <label key={size} style={{ marginRight: "10px" }}>
                <input
                  type="checkbox"
                  value={size}
                  checked={sizes.includes(size)}
                  onChange={handleSizeChange}
                />
                {size}
              </label>
            ))}
          </div>

          {sizes.length > 0 && (
            <div className="size-stock-inputs">
              <label>Stock per Size</label>
              {sizes.map((size) => (
                <div key={size} className="size-stock-pair">
                  <span>{size}</span>
                  <input
                    type="number"
                    min={0}
                    value={sizeStock[size] || ""}
                    onChange={(e) => handleSizeStockChange(size, e.target.value)}
                    required
                  />
                </div>
              ))}
            </div>
          )}

          <label>Product Images</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
          />

          <div className="update-product-preview-wrapper">
            {imagePreview.map((img, index) => (
              <img
                src={img}
                alt="New Preview"
                key={index}
                className="update-product-preview-image"
              />
            ))}
          </div>

          <div className="update-product-old-images-wrapper">
            {oldImage.map((img, index) => (
              <img
                src={img.url}
                alt="Old Preview"
                key={index}
                className="update-product-old-image"
              />
            ))}
          </div>

          <button className="update-product-submit-btn" type="submit">
            {loading ? "Updating..." : "Update"}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
}

export default UpdateProduct;
