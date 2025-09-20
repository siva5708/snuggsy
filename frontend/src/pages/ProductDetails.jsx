// Imports (same as your original)
import { useEffect, useState } from 'react';
import '../pageStyles/ProductDetails.css';
import PageTitle from '../components/PageTitle';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Rating from '../components/Rating';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
  createReview,
  getProductDetails,
  removeErrors,
  removeSuccess
} from '../features/products/productSlice';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';
import { addItemsToCart } from '../features/cart/cartSlice';
import {
  addToWishlist,
  removeFromWishlist
} from '../features/wishlist/wishlistslice';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShareIcon from '@mui/icons-material/Share';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import TelegramIcon from '@mui/icons-material/Telegram';
import InstagramIcon from '@mui/icons-material/Instagram';
import { IconButton } from '@mui/material';

function ProductDetails() {
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [displayImage, setDisplayImage] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { loading, error, product, reviewSuccess, reviewLoading } = useSelector(
    (state) => state.product
  );
  const { wishlistItems } = useSelector((state) => state.wishlist);

  const isWishlisted = wishlistItems.some((item) => item._id === id);

  useEffect(() => {
    if (id) dispatch(getProductDetails(id));
    return () => dispatch(removeErrors());
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || error, { position: 'top-center', autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (reviewSuccess) {
      toast.success('Review Submitted Successfully', { position: 'top-center', autoClose: 3000 });
      setUserRating(0);
      setComment('');
      dispatch(removeSuccess());
      dispatch(getProductDetails(id));
    }
  }, [reviewSuccess, id, dispatch]);

  useEffect(() => {
    if (product?.variants?.length > 0) {
      const defaultVariant = product.variants[0];
      setSelectedColor(defaultVariant.color);
      setSelectedVariant(defaultVariant);
      setDisplayImage(defaultVariant.images?.[0]?.url || product.images?.[0]?.url || '');
      setSelectedSize('');
    }
  }, [product]);

  const handleColorChange = (variant) => {
    setSelectedColor(variant.color);
    setSelectedVariant(variant);
    setDisplayImage(variant.images?.[0]?.url || product.images?.[0]?.url || '');
    setSelectedSize('');
  };

  const toggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(id));
      toast.info('Removed from wishlist');
    } else {
      dispatch(addToWishlist(product));
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Please select a size', { position: 'top-center' });
      return;
    }

    dispatch(
      addItemsToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: displayImage || '/images/placeholder.png',
        stock: selectedVariant?.sizeStock?.[selectedSize] || 0,
        quantity,
        size: selectedSize,
        colour: selectedColor
      })
    )
      .unwrap()
      .then(() => {
        toast.success('Added to cart', { position: 'top-center' });
        navigate('/cart');
      })
      .catch(() => {
        toast.error('Failed to add to cart');
      });
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error('Please select a size', { position: 'top-center' });
      return;
    }

    dispatch(
      addItemsToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: displayImage || '/images/placeholder.png',
        stock: selectedVariant?.sizeStock?.[selectedSize] || 0,
        quantity,
        size: selectedSize,
        color: selectedColor
      })
    )
      .unwrap()
      .then(() => {
        navigate('/shipping');
      })
      .catch(() => {
        toast.error('Failed to proceed to checkout');
      });
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!userRating) {
      toast.error('Please Select a rating');
      return;
    }
    dispatch(createReview({ rating: userRating, comment, productId: id }));
  };

  const increaseQuantity = () => {
    const max = selectedVariant?.sizeStock?.[selectedSize] || 0;
    if (quantity < max) {
      setQuantity((prev) => prev + 1);
    } else {
      toast.warning('Cannot exceed available stock');
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    } else {
      toast.warning('Minimum quantity is 1');
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator
        .share({
          title: product.name,
          text: 'Check out this product on Snuggsy!',
          url
        })
        .catch((err) => console.error('Share failed:', err));
    } else {
      navigator.clipboard.writeText(url);
      toast.info('Link copied to clipboard!');
    }
  };

  if (loading) return <><Navbar /><Loader /><Footer /></>;
  if (error || !product) {
    return (
      <>
        <Navbar />
        <p style={{ textAlign: 'center', padding: '50px', color: '#000' }}>
          Product Not Found
        </p>
        <Footer />
      </>
    );
  }

  return (
    <>
      <PageTitle title={`${product.name} - Details`} />
      <Navbar />
      <div className="product-details-container">
        <div className="product-detail-container">
          <div className="product-image-container">
            <img
              src={displayImage || '/images/placeholder.png'}
              alt={product.name}
              className="product-image"
            />
          </div>

          <div className="product-info">
            <h2>{product.name}</h2>
            <p className="product-description">{product.description}</p>
            <p className="product-price">Price: ₹{product.price}/-</p>

            <div className="product-rating">
              <Rating value={product.ratings} disabled={true} />
              <span className="productCardSpan">
                ({product.numOfReviews} {product.numOfReviews === 1 ? 'Review' : 'Reviews'})
              </span>
            </div>

            <div className="stock-status">
              <span className={product.stock > 0 ? 'in-stock' : 'out-of-stock'}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {product.variants?.length > 0 && (
              <div className="color-selection">
                <p>Select Color:</p>
                <div className="color-buttons">
                  {product.variants.map((variant, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleColorChange(variant)}
                      className={`color-btn ${selectedColor === variant.color ? 'active' : ''}`}
                      style={{
                        backgroundColor: variant.color.toLowerCase(),
                        border: selectedColor === variant.color ? '2px solid black' : '1px solid gray'
                      }}
                    >
                      {variant.color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedVariant && (
              <div className="size-selection">
                <p>Select Size:</p>
                <div className="size-buttons">
                  {Object.entries(selectedVariant.sizeStock || {}).map(([size, qty]) => (
                    <button
                      key={size}
                      className={`size-btn ${selectedSize === size ? 'active' : ''} ${qty <= 0 ? 'disabled' : ''}`}
                      onClick={() => qty > 0 && setSelectedSize(size)}
                      type="button"
                      disabled={qty <= 0}
                    >
                      {size}{qty <= 0 ? ' *' : ''}
                    </button>
                  ))}
                  <button
                    className="size-chart-btn"
                    type="button"
                    onClick={() => setShowSizeChart(true)}
                  >
                    Size Chart
                  </button>
                </div>
              </div>
            )}

            <div className="wishlist-button-container">
              <IconButton onClick={toggleWishlist} color="error">
                {isWishlisted ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              </IconButton>
              <span className="wishlist-label">
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </span>
            </div>

            <div className="quantity-controls">
              <span>Quantity:</span>
              <button onClick={decreaseQuantity}>-</button>
              <input type="text" value={quantity} readOnly />
              <button onClick={increaseQuantity}>+</button>
            </div>

            <button className="add-to-cart-btn" onClick={handleAddToCart}>
              Add to Cart
            </button>
            <button className="buy-now-btn" onClick={handleBuyNow}>
              Buy Now
            </button>

            <div className="share-section">
              <button className="share-btn" onClick={handleShare}>
                <ShareIcon style={{ marginRight: '8px' }} />
                Share Product
              </button>

              <div className="social-icons">
                <a href={`https://wa.me/?text=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer" title="WhatsApp">
                  <WhatsAppIcon color="success" fontSize="large" />
                </a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer" title="Facebook">
                  <FacebookIcon color="primary" fontSize="large" />
                </a>
                <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer" title="Twitter">
                  <TwitterIcon color="primary" fontSize="large" />
                </a>
                <a href={`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer" title="Telegram">
                  <TelegramIcon style={{ color: '#0088cc' }} fontSize="large" />
                </a>
                <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" title="Instagram">
                  <InstagramIcon style={{ color: '#e1306c' }} fontSize="large" />
                </a>
              </div>
            </div>

            <form className="review-form" onSubmit={handleReviewSubmit}>
              <h3>Write a Review</h3>
              <Rating value={userRating} disabled={false} onRatingChange={setUserRating} />
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write your review here..." required />
              <button type="submit" disabled={reviewLoading}>
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>

        <div className="reviews-container">
          <h3>Customer Reviews</h3>
          {product.reviews?.length ? (
            product.reviews.map((review, idx) => (
              <div className="review-item" key={idx}>
                <Rating value={review.rating} disabled />
                <p>{review.comment}</p>
                <small>By: {review.name}</small>
              </div>
            ))
          ) : (
            <p>No reviews yet</p>
          )}
        </div>
      </div>

      {showSizeChart && (
        <div className="modal-overlay" onClick={() => setShowSizeChart(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Size Chart</h3>
            <table className="size-chart-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chest (inches)</th>
                  <th>Length (inches)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>S</td><td>36</td><td>26</td></tr>
                <tr><td>M</td><td>38</td><td>27</td></tr>
                <tr><td>L</td><td>40</td><td>28</td></tr>
                <tr><td>XL</td><td>42</td><td>29</td></tr>
                <tr><td>XXL</td><td>44</td><td>30</td></tr>
                <tr><td>XXXL</td><td>46</td><td>31</td></tr>
                <tr><td>XXXXL</td><td>48</td><td>32</td></tr>
              </tbody>
            </table>
            <button className="close-modal-btn" onClick={() => setShowSizeChart(false)}>
              Close
            </button>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}

export default ProductDetails;
