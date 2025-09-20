import { useDispatch, useSelector } from "react-redux";
import { addToWishlist, removeFromWishlist } from "../features/wishlist/wishlistslice";
import '../componentStyles/Wishlist.css';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const isInWishlist = wishlistItems.some((item) => item._id === product._id);

  const toggleWishlist = () => {
    if (isInWishlist) {
      dispatch(removeFromWishlist(product._id));
    } else {
      dispatch(addToWishlist(product));
    }
  };

  return (
    <div className="product-card">
      <img src={product.images[0]?.url} alt={product.name} />
      <h3>{product.name}</h3>
      <button onClick={toggleWishlist}>
        {isInWishlist ? "💖 Remove from Wishlist" : "🤍 Add to Wishlist"}
      </button>
    </div>
  );
};

export default ProductCard;
