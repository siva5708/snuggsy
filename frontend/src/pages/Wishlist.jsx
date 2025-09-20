import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

// Debug logs for imports
import { removeFromWishlist } from '../features/wishlist/wishlistslice'; // Adjust path if needed
import { addItemsToCart } from '../features/cart/cartSlice';

import { toast } from 'react-toastify';
import '../componentStyles/Wishlist.css';
import { Link } from 'react-router-dom';

console.log('removeFromWishlist:', removeFromWishlist);
console.log('addItemsToCart:', addItemsToCart);

const Wishlist = () => {
  const wishlistState = useSelector(state => state.wishlist);
  console.log('wishlist slice state:', wishlistState);

  const { wishlistItems = [] } = wishlistState || {};
  const dispatch = useDispatch();

  const [selectedSize, setSelectedSize] = useState({});
  const [showSizeSelector, setShowSizeSelector] = useState(null);

  const handleAddToCartClick = (itemId) => {
    setShowSizeSelector(itemId);
  };

  const handleSizeSelect = (item, size) => {
    if (!item._id) {
      toast.error("Missing product ID");
      return;
    }

    dispatch(addItemsToCart({
      productId: item._id,
      name: item.name,
      price: item.price,
      image: item.images?.[0]?.url || '/images/placeholder.png',
      stock: item.stock || 10, // default if stock is missing
      quantity: 1,
      size: size
    }));

    toast.success(`${item.name} added to cart (Size: ${size})`);
    setSelectedSize((prev) => ({ ...prev, [item._id]: size }));
    setShowSizeSelector(null);
  };

  const handleRemoveFromWishlist = (id) => {
    dispatch(removeFromWishlist(id));
    toast.info("Item removed from wishlist");
  };

  return (
    <div className="wishlist-container">
      <h1>My Wishlist</h1>
      {wishlistItems.length === 0 ? (
        <p>No items in wishlist</p>
      ) : (
        wishlistItems.map((item) => {
          if (!item._id) return null;

          return (
            <div key={item._id} className="wishlist-item">
              <Link to={`/product/${item._id}`}>
                <img
                  src={item.images?.[0]?.url || '/images/placeholder.png'}
                  alt={item.name}
                />
              </Link>
              <h3>{item.name}</h3>

              {showSizeSelector === item._id ? (
                <div className="size-selector">
                  <p>Select Size:</p>
                  {(item.sizes || ['S', 'M', 'L', 'XL']).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeSelect(item, size)}
                      className={selectedSize[item._id] === size ? 'selected' : ''}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              ) : (
                <button onClick={() => handleAddToCartClick(item._id)}>
                  Add to Cart
                </button>
              )}

              <button onClick={() => handleRemoveFromWishlist(item._id)}>
                Remove
              </button>
            </div>
          );
        })
      )}
    </div>
  );
};

export default Wishlist;
