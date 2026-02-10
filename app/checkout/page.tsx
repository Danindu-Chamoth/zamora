'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useStore, CartItem } from '@/store/useStore';

interface CheckoutItem extends CartItem {
  lineTotal: number;
}

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { cart, updateQuantity, removeFromCart, clearCart } = useStore();

  const [email, setEmail] = useState('');
  const [address, setAddress] = useState({
    fullName: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (session?.user?.email) {
      setEmail(session.user.email);
    }
  }, [session]);

  useEffect(() => {
    if (hydrated && cart.length === 0) {
      router.push('/products');
    }
  }, [hydrated, cart.length, router]);

  if (status === 'loading' || !hydrated) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: '200px' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) {
    router.push('/auth/login');
    return null;
  }

  const items: CheckoutItem[] = cart.map((item) => ({
    ...item,
    lineTotal: item.price * item.qty,
  }));

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal > 5000 ? 0 : 350;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleQuantityChange = (index: number, newQty: number) => {
    if (newQty < 1) {
      removeFromCart(index);
    } else {
      updateQuantity(index, newQty);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !address.fullName || !address.street || !address.city || !address.state || !address.zip || !address.country) {
      alert('Please fill in all fields');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            size: item.size,
            qty: item.qty,
            imageUrl: item.img,
          })),
          total,
          email,
          shippingAddress: address,
        }),
      });

      const data = await res.json();

      if (data.success) {
        clearCart();
        router.push(`/checkout/success?orderId=${data.order._id}`);
      } else {
        alert(data.error || 'Checkout failed');
      }
    } catch (error) {
      alert('Error during checkout');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="checkout-title">Checkout</h1>

      <form onSubmit={handleSubmit} className="checkout-layout">
        {/* Left Column — Form */}
        <div className="checkout-form-col">
          {/* Contact */}
          <section className="checkout-section">
            <h2 className="checkout-section-title">Contact Information</h2>
            <div className="form-group">
              <input
                type="email"
                className="form-input"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label className="form-label">Email Address</label>
            </div>
          </section>

          {/* Shipping */}
          <section className="checkout-section">
            <h2 className="checkout-section-title">Shipping Address</h2>
            <div className="form-group">
              <input
                type="text"
                className="form-input"
                placeholder=" "
                value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                required
              />
              <label className="form-label">Full Name</label>
            </div>
            <div className="form-group">
              <input
                type="text"
                className="form-input"
                placeholder=" "
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                required
              />
              <label className="form-label">Street Address</label>
            </div>
            <div className="checkout-form-row">
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder=" "
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  required
                />
                <label className="form-label">City</label>
              </div>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder=" "
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  required
                />
                <label className="form-label">State</label>
              </div>
            </div>
            <div className="checkout-form-row">
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder=" "
                  value={address.zip}
                  onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  required
                />
                <label className="form-label">ZIP / Postal Code</label>
              </div>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder=" "
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  required
                />
                <label className="form-label">Country</label>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column — Order Summary */}
        <div className="checkout-summary-col">
          <div className="checkout-summary-card">
            <h2 className="checkout-section-title">Order Summary</h2>

            <div className="checkout-items">
              {items.map((item, index) => (
                <div key={`${item.id}-${item.size}-${index}`} className="checkout-item">
                  <div className="checkout-item-img">
                    <Image src={item.img} alt={item.name} fill style={{ objectFit: 'cover' }} />
                  </div>
                  <div className="checkout-item-info">
                    <h4>{item.name}</h4>
                    <p className="checkout-item-meta">Size: {item.size}</p>
                    <p className="checkout-item-meta">Rs {item.price.toFixed(2)} each</p>
                    <div className="checkout-qty-row">
                      <button
                        type="button"
                        className="checkout-qty-btn"
                        onClick={() => handleQuantityChange(index, item.qty - 1)}
                      >
                        −
                      </button>
                      <span className="checkout-qty-value">{item.qty}</span>
                      <button
                        type="button"
                        className="checkout-qty-btn"
                        onClick={() => handleQuantityChange(index, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="checkout-item-price">
                    Rs {item.lineTotal.toFixed(2)}
                  </div>
                  <button
                    type="button"
                    className="checkout-item-remove"
                    onClick={() => removeFromCart(index)}
                    title="Remove item"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))}
            </div>

            <div className="checkout-totals">
              <div className="checkout-total-row">
                <span>Subtotal</span>
                <span>Rs {subtotal.toFixed(2)}</span>
              </div>
              <div className="checkout-total-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `Rs ${shipping.toFixed(2)}`}</span>
              </div>
              <div className="checkout-total-row">
                <span>Tax (8%)</span>
                <span>Rs {tax.toFixed(2)}</span>
              </div>
              <div className="checkout-total-row checkout-grand-total">
                <span>Total</span>
                <span>Rs {total.toFixed(2)}</span>
              </div>
            </div>

            {shipping > 0 && (
              <p className="checkout-shipping-note">
                Free shipping on orders over Rs 5,000
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary full-width"
              disabled={submitting || items.length === 0}
            >
              {submitting ? 'PLACING ORDER...' : `PLACE ORDER — Rs ${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
