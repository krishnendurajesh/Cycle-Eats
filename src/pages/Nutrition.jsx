import { useState, useMemo } from 'react';
import './Nutrition.css';
import Card from '../components/common/Card';
import { foodSuggestions } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useCycleCalculations } from '../hooks/useCycleCalculations';
import { useData } from '../context/DataContext';

function Nutrition({ onNavigate }) {
    const { profile } = useAuth();
    const { cycleLogs } = useData();

    // Use cycle calculations for dynamic phase detection
    const cycleData = useCycleCalculations(profile, cycleLogs);
    const currentPhase = cycleData.currentPhase;

    const [activePhase, setActivePhase] = useState(currentPhase);
    const [addedToCart, setAddedToCart] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [showFavorites, setShowFavorites] = useState(false);

    // Get dietary preferences from profile (if set during onboarding)
    const dietaryPreferences = profile?.onboarding_data?.dietary || [];

    // Phase-specific wellness messages (warm, supportive tone)
    const phaseMessages = {
        menstrual: "Your body is replenishing — choose nourishing and warm foods today. 🌺",
        follicular: "Energy is rising — great time for fresh and nutrient-rich meals! 🌱",
        ovulation: "You may feel your best now — fuel your body with clean energy foods. ☀️",
        luteal: "Your body needs calm and balance — slow-release carbs help. 🌷"
    };

    // Phase data for tabs
    const allPhases = [
        { key: 'menstrual', name: 'Menstrual', emoji: '🌺', color: '#D99B8C' },
        { key: 'follicular', name: 'Follicular', emoji: '🌱', color: '#A3B89C' },
        { key: 'ovulation', name: 'Ovulation', emoji: '☀️', color: '#D4A574' },
        { key: 'luteal', name: 'Luteal', emoji: '🌷', color: '#D4C5D8' }
    ];

    const phaseData = allPhases.find(p => p.key === activePhase) || allPhases[0];
    const foods = foodSuggestions[activePhase] || foodSuggestions.follicular;

    // Extended food data with phase-specific nutrition guide
    const phaseNutritionGuide = {
        menstrual: {
            focus: 'Rest & Replenish',
            description: 'Focus on iron-rich foods and anti-inflammatory ingredients to support your body during menstruation.',
            keyNutrients: ['Iron', 'Vitamin C', 'Magnesium', 'Omega-3'],
            avoidFoods: ['Excessive caffeine', 'Salty foods', 'Alcohol', 'Processed sugar'],
            mealPlan: {
                morning: { icon: '🌅', name: 'Warm Start', description: 'Iron-boosted oatmeal with dates and dark chocolate' },
                midday: { icon: '☀️', name: 'Power Lunch', description: 'Salmon quinoa bowl with leafy greens' },
                evening: { icon: '🌙', name: 'Comfort Dinner', description: 'Warming lentil soup with turmeric' },
                snack: { icon: '🍫', name: 'Sweet Treat', description: 'Dark chocolate and herbal tea' }
            }
        },
        follicular: {
            focus: 'Energy & Growth',
            description: 'Fresh, light foods to match your rising energy. Great time to experiment with new recipes!',
            keyNutrients: ['Protein', 'B Vitamins', 'Probiotics', 'Fiber'],
            avoidFoods: ['Heavy fried foods', 'Excess dairy', 'Refined carbs'],
            mealPlan: {
                morning: { icon: '🌅', name: 'Fresh Start', description: 'Avocado toast with poached eggs' },
                midday: { icon: '☀️', name: 'Light Lunch', description: 'Mediterranean salad with feta' },
                evening: { icon: '🌙', name: 'Clean Dinner', description: 'Grilled fish with roasted vegetables' },
                snack: { icon: '🍊', name: 'Fresh Snack', description: 'Seasonal fruits and trail mix' }
            }
        },
        ovulation: {
            focus: 'Peak Performance',
            description: 'Support your peak energy with nutrient-dense foods that fuel your active lifestyle.',
            keyNutrients: ['Lean Protein', 'Antioxidants', 'Fiber', 'Zinc'],
            avoidFoods: ['Excessive sugar', 'Heavy meals', 'Alcohol'],
            mealPlan: {
                morning: { icon: '🌅', name: 'Power Morning', description: 'Protein pancakes with fresh berries' },
                midday: { icon: '☀️', name: 'Energy Lunch', description: 'Quinoa power bowl with grilled chicken' },
                evening: { icon: '🌙', name: 'Lean Dinner', description: 'Grilled salmon with asparagus' },
                snack: { icon: '🥛', name: 'Protein Snack', description: 'Greek yogurt with pumpkin seeds' }
            }
        },
        luteal: {
            focus: 'Comfort & Balance',
            description: 'Complex carbs and mood-boosting foods to ease PMS symptoms and maintain balance.',
            keyNutrients: ['Magnesium', 'Vitamin B6', 'Complex Carbs', 'Calcium'],
            avoidFoods: ['Caffeine', 'High sodium', 'Refined sugar', 'Alcohol'],
            mealPlan: {
                morning: { icon: '🌅', name: 'Cozy Morning', description: 'Banana oatmeal with walnuts and honey' },
                midday: { icon: '☀️', name: 'Comfort Lunch', description: 'Sweet potato bowl with greens' },
                evening: { icon: '🌙', name: 'Soothing Dinner', description: 'Whole grain pasta with vegetables' },
                snack: { icon: '🍌', name: 'Mood Boost', description: 'Banana with almond butter' }
            }
        }
    };

    const guide = phaseNutritionGuide[activePhase];

    const handleAddToCart = (foodName) => {
        if (!addedToCart.includes(foodName)) {
            setAddedToCart([...addedToCart, foodName]);
        }
    };

    const toggleFavorite = (foodName) => {
        if (favorites.includes(foodName)) {
            setFavorites(favorites.filter(f => f !== foodName));
        } else {
            setFavorites([...favorites, foodName]);
        }
    };

    const handleOrderNow = () => {
        if (onNavigate) {
            onNavigate('delivery');
        }
    };

    return (
        <div className="page nutrition-page">
            <div className="container">
                {/* Page Header */}
                <div className="page-header animate-slide-up">
                    <h1 className="page-title">Cycle Nutrition</h1>
                    <p className="page-subtitle">Nourish your body through every phase</p>
                </div>

                {/* Wellness Message Banner */}
                <div className="wellness-message-banner animate-slide-up">
                    <Card variant="warm" padding="medium" className="message-card">
                        <p className="wellness-message">{phaseMessages[activePhase]}</p>
                    </Card>
                </div>

                {/* Phase Tabs */}
                <div className="phase-tabs animate-slide-up">
                    {allPhases.map((phase) => (
                        <button
                            key={phase.key}
                            className={`phase-tab ${activePhase === phase.key ? 'active' : ''}`}
                            onClick={() => setActivePhase(phase.key)}
                            style={{ '--phase-color': phase.color }}
                        >
                            <span className="tab-emoji">{phase.emoji}</span>
                            <span className="tab-name">{phase.name}</span>
                            {phase.key === currentPhase && <span className="current-badge">Now</span>}
                        </button>
                    ))}
                </div>

                {/* Phase Overview Card */}
                <Card
                    variant="gradient"
                    padding="large"
                    className="phase-overview-card animate-slide-up"
                    style={{ '--phase-color': phaseData.color }}
                >
                    <div className="overview-header">
                        <span className="overview-emoji">{phaseData.emoji}</span>
                        <div className="overview-title">
                            <h2>{phaseData.name} Phase</h2>
                            <p className="overview-focus">{guide.focus}</p>
                        </div>
                    </div>
                    <p className="overview-description">{guide.description}</p>

                    <div className="nutrients-section">
                        <h4>Key Nutrients</h4>
                        <div className="nutrient-tags">
                            {guide.keyNutrients.map((nutrient, i) => (
                                <span key={i} className="nutrient-tag">{nutrient}</span>
                            ))}
                        </div>
                    </div>
                </Card>

                {/* Daily Meal Plan */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Daily Meal Plan</h2>
                    </div>
                    <div className="meal-plan-grid">
                        {Object.entries(guide.mealPlan).map(([time, meal]) => (
                            <Card key={time} padding="medium" className="meal-card">
                                <div className="meal-time">
                                    <span className="meal-icon">{meal.icon}</span>
                                    <span className="meal-label">{meal.name}</span>
                                </div>
                                <p className="meal-description">{meal.description}</p>
                                <button
                                    className={`add-meal-btn ${addedToCart.includes(meal.name) ? 'added' : ''}`}
                                    onClick={() => handleAddToCart(meal.name)}
                                >
                                    {addedToCart.includes(meal.name) ? '✓ Added' : '+ Add to Order'}
                                </button>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Recommended Foods */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Recommended Foods</h2>
                    </div>

                    {/* Breakfast */}
                    <div className="food-category">
                        <h3 className="category-title">🍳 Breakfast</h3>
                        <div className="foods-scroll">
                            {foods.breakfast.map((food, index) => (
                                <Card key={index} padding="medium" className="food-card">
                                    <button
                                        className={`favorite-btn ${favorites.includes(food.name) ? 'favorited' : ''}`}
                                        onClick={() => toggleFavorite(food.name)}
                                        aria-label="Add to favorites"
                                    >
                                        {favorites.includes(food.name) ? '❤️' : '🤍'}
                                    </button>
                                    <div className="food-image">
                                        <span className="food-emoji">{food.icon}</span>
                                    </div>
                                    <div className="food-content">
                                        <h4 className="food-name">{food.name}</h4>
                                        <p className="food-desc">{food.description}</p>
                                        <div className="food-benefits">
                                            {food.benefits.map((benefit, i) => (
                                                <span key={i} className="benefit-pill">{benefit}</span>
                                            ))}
                                        </div>
                                        <button
                                            className="order-food-btn"
                                            onClick={() => handleAddToCart(food.name)}
                                        >
                                            {addedToCart.includes(food.name) ? '✓ In Cart' : 'Order Now'}
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Lunch */}
                    <div className="food-category">
                        <h3 className="category-title">🥗 Lunch</h3>
                        <div className="foods-scroll">
                            {foods.lunch.map((food, index) => (
                                <Card key={index} padding="medium" className="food-card">
                                    <button
                                        className={`favorite-btn ${favorites.includes(food.name) ? 'favorited' : ''}`}
                                        onClick={() => toggleFavorite(food.name)}
                                        aria-label="Add to favorites"
                                    >
                                        {favorites.includes(food.name) ? '❤️' : '🤍'}
                                    </button>
                                    <div className="food-image">
                                        <span className="food-emoji">{food.icon}</span>
                                    </div>
                                    <div className="food-content">
                                        <h4 className="food-name">{food.name}</h4>
                                        <p className="food-desc">{food.description}</p>
                                        <div className="food-benefits">
                                            {food.benefits.map((benefit, i) => (
                                                <span key={i} className="benefit-pill">{benefit}</span>
                                            ))}
                                        </div>
                                        <button
                                            className="order-food-btn"
                                            onClick={() => handleAddToCart(food.name)}
                                        >
                                            {addedToCart.includes(food.name) ? '✓ In Cart' : 'Order Now'}
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Dinner */}
                    <div className="food-category">
                        <h3 className="category-title">🍽️ Dinner</h3>
                        <div className="foods-scroll">
                            {foods.dinner.map((food, index) => (
                                <Card key={index} padding="medium" className="food-card">
                                    <button
                                        className={`favorite-btn ${favorites.includes(food.name) ? 'favorited' : ''}`}
                                        onClick={() => toggleFavorite(food.name)}
                                        aria-label="Add to favorites"
                                    >
                                        {favorites.includes(food.name) ? '❤️' : '🤍'}
                                    </button>
                                    <div className="food-image">
                                        <span className="food-emoji">{food.icon}</span>
                                    </div>
                                    <div className="food-content">
                                        <h4 className="food-name">{food.name}</h4>
                                        <p className="food-desc">{food.description}</p>
                                        <div className="food-benefits">
                                            {food.benefits.map((benefit, i) => (
                                                <span key={i} className="benefit-pill">{benefit}</span>
                                            ))}
                                        </div>
                                        <button
                                            className="order-food-btn"
                                            onClick={() => handleAddToCart(food.name)}
                                        >
                                            {addedToCart.includes(food.name) ? '✓ In Cart' : 'Order Now'}
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Snacks */}
                    <div className="food-category">
                        <h3 className="category-title">🍫 Snacks</h3>
                        <div className="foods-scroll">
                            {foods.snacks.map((food, index) => (
                                <Card key={index} padding="medium" className="food-card">
                                    <button
                                        className={`favorite-btn ${favorites.includes(food.name) ? 'favorited' : ''}`}
                                        onClick={() => toggleFavorite(food.name)}
                                        aria-label="Add to favorites"
                                    >
                                        {favorites.includes(food.name) ? '❤️' : '🤍'}
                                    </button>
                                    <div className="food-image">
                                        <span className="food-emoji">{food.icon}</span>
                                    </div>
                                    <div className="food-content">
                                        <h4 className="food-name">{food.name}</h4>
                                        <p className="food-desc">{food.description}</p>
                                        <div className="food-benefits">
                                            {food.benefits.map((benefit, i) => (
                                                <span key={i} className="benefit-pill">{benefit}</span>
                                            ))}
                                        </div>
                                        <button
                                            className="order-food-btn"
                                            onClick={() => handleAddToCart(food.name)}
                                        >
                                            {addedToCart.includes(food.name) ? '✓ In Cart' : 'Order Now'}
                                        </button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Foods to Avoid */}
                <section className="section animate-slide-up">
                    <Card variant="rose" padding="large" className="avoid-card">
                        <h3 className="avoid-title">🚫 Foods to Limit</h3>
                        <p className="avoid-subtitle">During your {phaseData.name.toLowerCase()} phase, try to reduce:</p>
                        <div className="avoid-list">
                            {guide.avoidFoods.map((food, i) => (
                                <span key={i} className="avoid-item">{food}</span>
                            ))}
                        </div>
                    </Card>
                </section>

                {/* Order Summary */}
                {addedToCart.length > 0 && (
                    <div className="order-summary animate-slide-up">
                        <Card variant="accent" padding="medium" className="summary-card">
                            <div className="summary-content">
                                <div className="summary-info">
                                    <span className="summary-count">{addedToCart.length} items</span>
                                    <span className="summary-label">in your wellness cart</span>
                                </div>
                                <button className="checkout-btn" onClick={handleOrderNow}>
                                    Order Now →
                                </button>
                            </div>
                        </Card>
                    </div>
                )}

                {/* Wellness Tip */}
                <section className="section animate-slide-up">
                    <Card variant="warm" padding="large" className="wellness-tip-card">
                        <div className="tip-header">
                            <span className="tip-icon">💡</span>
                            <h3>Wellness Tip</h3>
                        </div>
                        <p className="tip-content">
                            {activePhase === 'menstrual' && "Warm foods and drinks can help soothe cramps. Try adding ginger to your meals for its anti-inflammatory benefits."}
                            {activePhase === 'follicular' && "Your body is ready to try new things! This is the perfect time to experiment with new healthy recipes."}
                            {activePhase === 'ovulation' && "Stay hydrated and fuel your peak energy with protein-rich meals. Your body is at its strongest!"}
                            {activePhase === 'luteal' && "Complex carbs can help boost serotonin levels and ease PMS symptoms. Embrace comfort foods that nourish."}
                        </p>
                    </Card>
                </section>

                {/* Disclaimer */}
                <div className="disclaimer-section animate-slide-up">
                    <p className="disclaimer-text">
                        💚 These recommendations are for general wellness support and not medical advice.
                        Listen to your body and consult a healthcare provider for personalized guidance.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Nutrition;
