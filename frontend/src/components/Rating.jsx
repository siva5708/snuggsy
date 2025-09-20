import { useState, useEffect } from 'react';
import '../componentStyles/Rating.css';

function Rating({ value = 0, onRatingChange, disabled = false }) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(value);

  useEffect(() => {
    setSelectedRating(value);
  }, [value]);

  const handleMouseEnter = (rating) => {
    if (!disabled) {
      setHoveredRating(rating);
    }
  };

  const handleMouseLeave = () => {
    if (!disabled) {
      setHoveredRating(0);
    }
  };

  const handleClick = (rating) => {
    if (!disabled) {
      setSelectedRating(rating);
      if (onRatingChange) {
        onRatingChange(rating);
      }
    }
  };

  const generateStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (hoveredRating || selectedRating);
      stars.push(
        <span
          key={i}
          className={`star ${isFilled ? 'filled' : 'empty'}`}
          onMouseEnter={() => handleMouseEnter(i)}
          onMouseLeave={handleMouseLeave}
          onClick={() => handleClick(i)}
          style={{ pointerEvents: disabled ? 'none' : 'auto' }}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  return <div className="rating">{generateStars()}</div>;
}

export default Rating;

