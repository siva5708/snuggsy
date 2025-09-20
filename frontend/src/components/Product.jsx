import '../componentStyles/Product.css';
import { Link } from 'react-router-dom';
import Rating from './Rating';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useDispatch, useSelector } from 'react-redux';
import { addToWishlist, removeFromWishlist } from '../features/wishlist/wishlistslice';
import '../pageStyles/products.css';

function Product({ product }) {
  const dispatch = useDispatch();
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const isWished = wishlistItems.some((item) => item._id === product._id);

  const toggleWishlist = (e) => {
    e.preventDefault(); // prevent navigation
    isWished ? dispatch(removeFromWishlist(product._id)) : dispatch(addToWishlist(product));
  };

  return (
    <Link to={`/product/${product._id}`} className="product_id">
      <div className="product-card">
        <img
          src={product.image && product.image[0]?.url}
          alt={product.name}
          className="product-image-card"
        />
        <div className="product-details">
          <div className="wishlist-btn" onClick={toggleWishlist}>
            {isWished ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
          </div>
          <h3 className="product-title">{product.name}</h3>
          <p className="home-price">
            <strong>Price</strong> ₹{product.price}/-
          </p>
          <div className="rating_container">
            <Rating value={product.ratings || 0} disabled={true} />
          </div>
          <span className="productCardSpan">
            ({' '}
            {product.numOfReviews || 0} {product.numOfReviews === 1 ? 'Review' : 'Reviews'}{' '}
            )
          </span>
          <button className="add-to-cart">View Details</button>
        </div>
      </div>
    </Link>
  );
}

export default Product;