'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useStore } from '@/store/useStore';

interface Product {
  _id: string;
  name: string;
  category: string;
  subCategory: string;
  price: number;
  imageUrl: string;
  size: string;
  color: string;
  colorImages?: { color: string; imageUrl: string }[];
}

interface Review {
  _id: string;
  username: string;
  rating: number;
  comment: string;
}

interface ProductDetailProps {
  product: Product;
  reviews: Review[];
}

export default function ProductDetail({ product, reviews: initialReviews }: ProductDetailProps) {
  const { data: session } = useSession();
  const { addToCart, toggleCart } = useStore();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');

  const sizes = product.size ? product.size.split(',') : ['One Size'];
  const colors = product.color ? product.color.split(',').map((c) => c.trim()) : [];
  const colorImages = product.colorImages || [];

  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || '');
  const [displayImage, setDisplayImage] = useState<string>(product.imageUrl);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    const match = colorImages.find((ci) => ci.color === color);
    if (match) {
      setDisplayImage(match.imageUrl);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      img: displayImage,
      size: selectedSize || sizes[0],
    });
    toggleCart(true);
  };

  const handleSubmitReview = async () => {
    if (!reviewComment.trim()) return;

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product._id,
          rating: parseInt(reviewRating),
          comment: reviewComment,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setReviews([
          {
            _id: data.review._id,
            username: session?.user?.username || 'Anonymous',
            rating: parseInt(reviewRating),
            comment: reviewComment,
          },
          ...reviews,
        ]);
        setReviewComment('');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  return (
    <section className="view active">
      <div className="product-detail-layout">
        <div className="detail-image">
          <Image
            src={displayImage}
            alt={product.name}
            fill
            style={{ objectFit: 'cover' }}
            priority
          />
        </div>
        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="detail-price">Rs {product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>

          <div className="detail-meta">
            {/* Color Swatches */}
            {colors.length > 0 && (
              <div className="detail-color-section">
                <h4 className="detail-section-label">
                  Colour : <span className="detail-selected-color">{selectedColor}</span>
                </h4>
                <div className="detail-color-swatches">
                  {colorImages.length > 0 ? (
                    colorImages.map((ci) => (
                      <button
                        key={ci.color}
                        className={`detail-color-swatch-img ${selectedColor === ci.color ? 'active' : ''}`}
                        onClick={() => handleColorSelect(ci.color)}
                        title={ci.color}
                      >
                        <Image src={ci.imageUrl} alt={ci.color} fill style={{ objectFit: 'cover' }} />
                        {selectedColor === ci.color && (
                          <span className="detail-color-check">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        )}
                      </button>
                    ))
                  ) : (
                    colors.map((color) => (
                      <button
                        key={color}
                        className={`detail-color-btn ${selectedColor === color ? 'active' : ''}`}
                        onClick={() => handleColorSelect(color)}
                      >
                        {color}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            <h4 className="detail-section-label">SELECT SIZE</h4>
            <div className="detail-size-options">
              {sizes.map((size) => (
                <button
                  key={size}
                  className={`btn ${selectedSize === size ? 'btn-primary' : 'btn-secondary'} size-btn`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
            <button className="btn btn-primary full-width" onClick={handleAddToCart}>
              ADD TO SHOPPING BAG
            </button>
            <Link
              href={`/gift?productId=${product._id}&name=${encodeURIComponent(product.name)}&price=${product.price}&image=${encodeURIComponent(displayImage)}&sizes=${encodeURIComponent(product.size)}`}
              className="btn btn-secondary full-width gift-btn"
            >
              <i className="fas fa-gift"></i> SEND AS A GIFT
            </Link>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h3 style={{ marginBottom: '20px' }}>Reviews ({reviews.length})</h3>
        
        {reviews.map((review) => (
          <div key={review._id} style={{ borderBottom: '1px solid #eee', padding: '20px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <strong style={{ fontSize: '14px' }}>{review.username}</strong>
              <span style={{ color: '#D4C4B7' }}>
                {'★'.repeat(review.rating)}
                {'☆'.repeat(5 - review.rating)}
              </span>
            </div>
            <p style={{ fontSize: '14px', color: '#555' }}>{review.comment}</p>
          </div>
        ))}

        {session && (
          <div style={{ marginTop: '40px', background: '#F9F9F9', padding: '20px' }}>
            <h4 style={{ marginBottom: '16px' }}>WRITE A REVIEW</h4>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(e.target.value)}
              style={{ padding: '10px', marginBottom: '10px', width: '100%', border: '1px solid #ddd', background: 'white' }}
            >
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="full-width"
              rows={3}
              placeholder="Share your thoughts..."
              style={{ padding: '10px', marginBottom: '10px', border: '1px solid #ddd', width: '100%' }}
            ></textarea>
            <button className="btn btn-primary" onClick={handleSubmitReview}>
              Submit Review
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
