import { useState } from 'react';
import './EmergencyDelivery.css';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { products } from '../data/mockData';

function EmergencyDelivery() {
    const [cart, setCart] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');
    const [showCart, setShowCart] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);
    const [isExpress, setIsExpress] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);

    const categories = [
        { id: 'all', name: 'All', icon: '✨' },
        { id: 'essentials', name: 'Essentials', icon: '🩹' },
        { id: 'painrelief', name: 'Pain Relief', icon: '💊' },
        { id: 'comfort', name: 'Comfort', icon: '🔥' },
        { id: 'teas', name: 'Herbal Teas', icon: '🍵' },
        { id: 'selfcare', name: 'Self Care', icon: '🛁' }
    ];

    const filteredProducts = activeCategory === 'all'
        ? products
        : products.filter(p => p.category === activeCategory);

    const expressProducts = products.filter(p => p.express);

    const addToCart = (product) => {
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            setCart(cart.map(item =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, { ...product, quantity: 1 }]);
        }
    };

    const updateQuantity = (productId, delta) => {
        setCart(cart.map(item => {
            if (item.id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(item => item.id !== productId));
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const deliveryFee = isExpress ? 4.99 : (cartTotal >= 25 ? 0 : 2.99);
    const orderTotal = cartTotal + deliveryFee;

    const handleExpressOrder = () => {
        setIsExpress(true);
        setShowCheckout(true);
    };

    const handlePlaceOrder = () => {
        setOrderPlaced(true);
        setTimeout(() => {
            setCart([]);
            setShowCheckout(false);
            setShowCart(false);
            setOrderPlaced(false);
            setIsExpress(false);
        }, 3000);
    };

    const quickAddBundle = (bundleType) => {
        let bundleProducts = [];
        if (bundleType === 'essentials') {
            bundleProducts = products.filter(p => p.id === 1 || p.id === 7); // Pads + Pain Relief
        } else if (bundleType === 'comfort') {
            bundleProducts = products.filter(p => p.id === 12 || p.id === 16); // Heating Patches + Tea
        }
        bundleProducts.forEach(p => addToCart(p));
    };

    return (
        <div className="page delivery-page">
            <div className="container">
                {/* Page Header */}
                <div className="page-header animate-slide-up">
                    <h1 className="page-title">Quick Delivery</h1>
                    <p className="page-subtitle">Menstrual essentials at your doorstep</p>
                </div>

                {/* Urgent Need Banner */}
                <Card variant="accent" padding="large" className="urgent-banner animate-slide-up">
                    <div className="urgent-content">
                        <div className="urgent-icon-wrap">
                            <span className="urgent-icon">🚨</span>
                        </div>
                        <div className="urgent-text">
                            <h3>Need it urgently?</h3>
                            <p>Get essentials delivered in 15 minutes</p>
                        </div>
                    </div>
                    <button className="express-btn" onClick={handleExpressOrder}>
                        <span className="express-bolt">⚡</span>
                        Express Order
                    </button>
                </Card>

                {/* Quick Bundles */}
                <section className="section animate-slide-up">
                    <h2 className="section-title">Quick Bundles</h2>
                    <div className="bundles-row">
                        <Card padding="medium" className="bundle-card" onClick={() => quickAddBundle('essentials')}>
                            <span className="bundle-icon">🩹💊</span>
                            <span className="bundle-name">Period Starter</span>
                            <span className="bundle-items">Pads + Pain Relief</span>
                        </Card>
                        <Card padding="medium" className="bundle-card" onClick={() => quickAddBundle('comfort')}>
                            <span className="bundle-icon">🔥🍵</span>
                            <span className="bundle-name">Comfort Kit</span>
                            <span className="bundle-items">Heat Patches + Tea</span>
                        </Card>
                    </div>
                </section>

                {/* Express Products */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">⚡ Express Available</h2>
                        <span className="express-badge">15 min</span>
                    </div>
                    <div className="express-scroll">
                        {expressProducts.slice(0, 8).map((product) => (
                            <div key={product.id} className="express-product-card">
                                <div className="express-product-img">
                                    <span>{product.icon}</span>
                                </div>
                                <span className="express-product-name">{product.name}</span>
                                <span className="express-product-price">${product.price.toFixed(2)}</span>
                                <button className="quick-add-btn" onClick={() => addToCart(product)}>+</button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Category Tabs */}
                <div className="category-tabs animate-slide-up">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            className={`category-tab ${activeCategory === cat.id ? 'category-tab-active' : ''}`}
                            onClick={() => setActiveCategory(cat.id)}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>

                {/* Products Grid */}
                <div className="products-grid animate-slide-up">
                    {filteredProducts.map((product) => (
                        <Card key={product.id} padding="medium" className="product-card">
                            {product.express && <span className="express-tag">⚡ 15min</span>}
                            <div className="product-image">
                                <span className="product-emoji">{product.icon}</span>
                            </div>
                            <div className="product-details">
                                <h3 className="product-title">{product.name}</h3>
                                <p className="product-desc">{product.description}</p>
                                <div className="product-rating">
                                    <span>⭐ {product.rating}</span>
                                </div>
                            </div>
                            <div className="product-footer">
                                <span className="product-price">${product.price.toFixed(2)}</span>
                                <button className="add-btn" onClick={() => addToCart(product)}>
                                    +
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Cart Summary (Fixed) */}
                {cart.length > 0 && !showCart && !showCheckout && (
                    <div className="cart-summary">
                        <div className="cart-summary-content">
                            <div className="cart-info">
                                <span className="cart-count">{cartCount} items</span>
                                <span className="cart-total">${cartTotal.toFixed(2)}</span>
                            </div>
                            <Button variant="primary" onClick={() => setShowCart(true)}>
                                View Cart →
                            </Button>
                        </div>
                    </div>
                )}

                {/* Cart Modal */}
                {showCart && !showCheckout && (
                    <div className="cart-modal-overlay" onClick={() => setShowCart(false)}>
                        <div className="cart-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="cart-modal-header">
                                <h2>Your Cart</h2>
                                <button className="close-btn" onClick={() => setShowCart(false)}>×</button>
                            </div>
                            <div className="cart-items">
                                {cart.map((item) => (
                                    <div key={item.id} className="cart-item">
                                        <span className="cart-item-icon">{item.icon}</span>
                                        <div className="cart-item-info">
                                            <h4>{item.name}</h4>
                                            <span className="cart-item-price">${item.price.toFixed(2)}</span>
                                        </div>
                                        <div className="quantity-controls">
                                            <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                                        </div>
                                        <button className="remove-btn" onClick={() => removeFromCart(item.id)}>×</button>
                                    </div>
                                ))}
                            </div>
                            <div className="cart-footer">
                                <div className="cart-total-row">
                                    <span>Subtotal</span>
                                    <span>${cartTotal.toFixed(2)}</span>
                                </div>
                                <Button variant="primary" fullWidth size="large" onClick={() => setShowCheckout(true)}>
                                    Proceed to Checkout →
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Simple Checkout Modal */}
                {showCheckout && (
                    <div className="cart-modal-overlay" onClick={() => setShowCheckout(false)}>
                        <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
                            {!orderPlaced ? (
                                <>
                                    <div className="checkout-header">
                                        <button className="back-btn" onClick={() => setShowCheckout(false)}>←</button>
                                        <h2>Quick Checkout</h2>
                                    </div>

                                    {/* Delivery Options */}
                                    <div className="delivery-options">
                                        <button
                                            className={`delivery-option ${!isExpress ? 'selected' : ''}`}
                                            onClick={() => setIsExpress(false)}
                                        >
                                            <span className="option-icon">🚗</span>
                                            <div className="option-info">
                                                <span className="option-name">Standard</span>
                                                <span className="option-time">30 min</span>
                                            </div>
                                            <span className="option-price">{cartTotal >= 25 ? 'Free' : '$2.99'}</span>
                                        </button>
                                        <button
                                            className={`delivery-option express ${isExpress ? 'selected' : ''}`}
                                            onClick={() => setIsExpress(true)}
                                        >
                                            <span className="option-icon">⚡</span>
                                            <div className="option-info">
                                                <span className="option-name">Express</span>
                                                <span className="option-time">15 min</span>
                                            </div>
                                            <span className="option-price">$4.99</span>
                                        </button>
                                    </div>

                                    {/* Order Summary */}
                                    <div className="checkout-summary">
                                        <div className="summary-row">
                                            <span>Items ({cartCount})</span>
                                            <span>${cartTotal.toFixed(2)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Delivery</span>
                                            <span>{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
                                        </div>
                                        <div className="summary-row total">
                                            <span>Total</span>
                                            <span>${orderTotal.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Address */}
                                    <div className="delivery-address">
                                        <div className="address-header">
                                            <span>📍 Delivery Address</span>
                                            <button className="edit-btn">Edit</button>
                                        </div>
                                        <p>123 Wellness St, Apartment 4B</p>
                                    </div>

                                    {/* Place Order Button */}
                                    <button className="place-order-btn" onClick={handlePlaceOrder}>
                                        {isExpress ? '⚡ Place Express Order' : '🚀 Place Order'} - ${orderTotal.toFixed(2)}
                                    </button>

                                    <p className="discreet-note">📦 Discreet packaging guaranteed</p>
                                </>
                            ) : (
                                <div className="order-confirmation">
                                    <span className="confirm-icon">✨</span>
                                    <h2>Order Placed!</h2>
                                    <p>Your essentials are on the way</p>
                                    <div className="eta-badge">
                                        <span className="eta-icon">{isExpress ? '⚡' : '🚗'}</span>
                                        <span className="eta-time">Arriving in {isExpress ? '15' : '30'} minutes</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default EmergencyDelivery;
