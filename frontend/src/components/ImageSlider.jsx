import { useEffect, useState } from 'react';

const images = [
  '/images/sliderimage1.jpg',
  '/images/sliderbanner2.jpg',
  '/images/sliderbanner3.jpg',
  '/images/sliderbanner4.jpg'
];

function ImageSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const containerStyle = {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    height: '500px'
  };

  const sliderImagesStyle = {
    display: 'flex',
    transition: 'transform 0.5s ease-in-out',
    transform: `translateX(-${currentIndex * 100}%)`,
    height: '100%'
  };

  const sliderItemStyle = {
    minWidth: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5' 
  };

  const imageStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'contain'
  };

  const dotsContainerStyle = {
    position: 'absolute',
    bottom: '15px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '8px'
  };

  const dotStyle = (isActive) => ({
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: isActive ? '#e91e63' : '#bbb',
    cursor: 'pointer',
    transition: 'background-color 0.3s'
  });

  return (
    <div style={containerStyle}>
      <div style={sliderImagesStyle}>
        {images.map((image, index) => (
          <div style={sliderItemStyle} key={index}>
            <img src={image} alt={`Slide ${index + 1}`} style={imageStyle} />
          </div>
        ))}
      </div>

      <div style={dotsContainerStyle}>
        {images.map((_, index) => (
          <span
            key={index}
            style={dotStyle(index === currentIndex)}
            onClick={() => setCurrentIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}

export default ImageSlider;
