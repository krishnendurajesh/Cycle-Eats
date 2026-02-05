// Cycle phases with their characteristics
export const cyclePhases = {
  menstrual: {
    name: 'Menstrual',
    days: '1-5',
    color: '#D4A4A4',
    emoji: '🌺',
    description: 'Time for rest and gentle self-care',
    tips: [
      'Rest and prioritize sleep',
      'Stay hydrated with warm beverages',
      'Light stretching or yoga',
      'Eat iron-rich foods'
    ]
  },
  follicular: {
    name: 'Follicular',
    days: '6-14',
    color: '#9CAF88',
    emoji: '🌱',
    description: 'Rising energy and creativity',
    tips: [
      'Great time for new projects',
      'Try higher intensity workouts',
      'Explore new recipes',
      'Social activities feel easier'
    ]
  },
  ovulation: {
    name: 'Ovulation',
    days: '15-17',
    color: '#D4A574',
    emoji: '☀️',
    description: 'Peak energy and confidence',
    tips: [
      'Schedule important meetings',
      'Peak workout performance',
      'Great for social events',
      'Communication skills are sharp'
    ]
  },
  luteal: {
    name: 'Luteal',
    days: '18-28',
    color: '#C5B8D4',
    emoji: '🌙',
    description: 'Time to slow down and reflect',
    tips: [
      'Focus on comfort foods',
      'Gentle exercise preferred',
      'Organize and complete tasks',
      'Practice self-compassion'
    ]
  }
};

// Food suggestions based on cycle phase
export const foodSuggestions = {
  menstrual: {
    breakfast: [
      { name: 'Iron-Rich Oatmeal', description: 'With dates, pumpkin seeds & dark chocolate', icon: '🥣', benefits: ['Iron', 'Magnesium'] },
      { name: 'Spinach Smoothie Bowl', description: 'Banana, spinach, almond butter & berries', icon: '🥗', benefits: ['Iron', 'Vitamin C'] }
    ],
    lunch: [
      { name: 'Salmon & Quinoa Bowl', description: 'With roasted vegetables and tahini', icon: '🍱', benefits: ['Omega-3', 'Protein'] },
      { name: 'Lentil Soup', description: 'Warming soup with turmeric and ginger', icon: '🍲', benefits: ['Iron', 'Anti-inflammatory'] }
    ],
    dinner: [
      { name: 'Beef Stir-Fry', description: 'With broccoli and brown rice', icon: '🥘', benefits: ['Iron', 'B12'] },
      { name: 'Baked Sweet Potato', description: 'Topped with black beans and avocado', icon: '🍠', benefits: ['Fiber', 'Potassium'] }
    ],
    snacks: [
      { name: 'Dark Chocolate', description: '70% cocoa with almonds', icon: '🍫', benefits: ['Magnesium', 'Mood boost'] },
      { name: 'Warm Herbal Tea', description: 'Chamomile or ginger tea', icon: '🍵', benefits: ['Relaxation', 'Anti-cramp'] }
    ]
  },
  follicular: {
    breakfast: [
      { name: 'Avocado Toast', description: 'Whole grain with poached eggs', icon: '🥑', benefits: ['Healthy fats', 'Protein'] },
      { name: 'Fresh Fruit Bowl', description: 'Seasonal fruits with Greek yogurt', icon: '🍓', benefits: ['Vitamins', 'Probiotics'] }
    ],
    lunch: [
      { name: 'Mediterranean Salad', description: 'Fresh veggies, feta, and olive oil', icon: '🥗', benefits: ['Antioxidants', 'Fiber'] },
      { name: 'Grilled Chicken Wrap', description: 'With hummus and fresh vegetables', icon: '🌯', benefits: ['Protein', 'Energy'] }
    ],
    dinner: [
      { name: 'Grilled Fish', description: 'With roasted vegetables and herbs', icon: '🐟', benefits: ['Omega-3', 'Lean protein'] },
      { name: 'Veggie Stir-Fry', description: 'Colorful vegetables with tofu', icon: '🥘', benefits: ['Fiber', 'Plant protein'] }
    ],
    snacks: [
      { name: 'Fresh Fruit', description: 'Berries, citrus, or melon', icon: '🍊', benefits: ['Vitamin C', 'Hydration'] },
      { name: 'Trail Mix', description: 'Nuts, seeds, and dried fruit', icon: '🥜', benefits: ['Energy', 'Healthy fats'] }
    ]
  },
  ovulation: {
    breakfast: [
      { name: 'Protein Pancakes', description: 'Whole grain with fresh berries', icon: '🥞', benefits: ['Protein', 'Energy'] },
      { name: 'Green Smoothie', description: 'Kale, banana, and protein powder', icon: '🥤', benefits: ['Vitamins', 'Energy'] }
    ],
    lunch: [
      { name: 'Power Bowl', description: 'Grains, protein, and colorful veggies', icon: '🍱', benefits: ['Complete nutrition', 'Energy'] },
      { name: 'Sushi Roll', description: 'Fresh fish with vegetables and rice', icon: '🍣', benefits: ['Omega-3', 'Light energy'] }
    ],
    dinner: [
      { name: 'Lean Steak', description: 'With asparagus and sweet potato', icon: '🥩', benefits: ['Iron', 'B vitamins'] },
      { name: 'Shrimp Pasta', description: 'Whole wheat with garlic and olive oil', icon: '🍝', benefits: ['Protein', 'Complex carbs'] }
    ],
    snacks: [
      { name: 'Energy Balls', description: 'Oats, nut butter, and honey', icon: '🍪', benefits: ['Quick energy', 'Protein'] },
      { name: 'Greek Yogurt', description: 'With granola and honey', icon: '🥛', benefits: ['Protein', 'Probiotics'] }
    ]
  },
  luteal: {
    breakfast: [
      { name: 'Banana Pancakes', description: 'With maple syrup and walnuts', icon: '🥞', benefits: ['Serotonin', 'Comfort'] },
      { name: 'Warm Porridge', description: 'With cinnamon and stewed apples', icon: '🥣', benefits: ['Fiber', 'Blood sugar stability'] }
    ],
    lunch: [
      { name: 'Turkey Sandwich', description: 'Whole grain with avocado', icon: '🥪', benefits: ['Tryptophan', 'Healthy fats'] },
      { name: 'Chickpea Curry', description: 'Warming spices with rice', icon: '🍛', benefits: ['Fiber', 'Comfort'] }
    ],
    dinner: [
      { name: 'Comfort Pasta', description: 'Whole wheat with tomato sauce', icon: '🍝', benefits: ['Complex carbs', 'Serotonin'] },
      { name: 'Roast Chicken', description: 'With root vegetables', icon: '🍗', benefits: ['Protein', 'B vitamins'] }
    ],
    snacks: [
      { name: 'Banana', description: 'Nature\'s mood booster', icon: '🍌', benefits: ['Tryptophan', 'Potassium'] },
      { name: 'Warm Cocoa', description: 'Made with dark chocolate', icon: '☕', benefits: ['Magnesium', 'Comfort'] }
    ]
  }
};

// Products for emergency delivery
export const products = [
  // Essentials - Pads, Tampons, Cups
  { id: 1, name: 'Organic Pads', description: 'Ultra-thin, 12 pack', price: 8.99, category: 'essentials', icon: '🩹', rating: 4.8, express: true },
  { id: 2, name: 'Organic Tampons', description: 'Regular, 16 pack', price: 9.99, category: 'essentials', icon: '🩹', rating: 4.9, express: true },
  { id: 3, name: 'Menstrual Cup', description: 'Reusable, medical silicone', price: 24.99, category: 'essentials', icon: '🥤', rating: 4.7, express: true },
  { id: 4, name: 'Period Underwear', description: 'Comfortable, leak-proof', price: 19.99, category: 'essentials', icon: '👙', rating: 4.6, express: true },
  { id: 5, name: 'Overnight Pads', description: 'Extra long, 8 pack', price: 7.99, category: 'essentials', icon: '🩹', rating: 4.8, express: true },
  { id: 6, name: 'Panty Liners', description: 'Light days, 24 pack', price: 5.99, category: 'essentials', icon: '🩹', rating: 4.7, express: true },

  // Pain Relief
  { id: 7, name: 'Pain Relief Tablets', description: 'Fast-acting ibuprofen, 24 pack', price: 6.99, category: 'painrelief', icon: '💊', rating: 4.9, express: true },
  { id: 8, name: 'Cramp Relief Gel', description: 'Topical pain relief', price: 11.99, category: 'painrelief', icon: '💊', rating: 4.6, express: true },
  { id: 9, name: 'Period Pain Patches', description: 'Medicated, 4 pack', price: 9.99, category: 'painrelief', icon: '💊', rating: 4.7, express: true },
  { id: 10, name: 'Natural Pain Relief', description: 'Herbal supplement', price: 14.99, category: 'painrelief', icon: '🌿', rating: 4.5, express: true },

  // Heating & Comfort
  { id: 11, name: 'Heating Pad', description: 'Electric, 3 heat settings', price: 18.99, category: 'comfort', icon: '🔥', rating: 4.9, express: true },
  { id: 12, name: 'Heating Patches', description: 'Disposable, 8-hour warmth, 5 pack', price: 12.99, category: 'comfort', icon: '🔥', rating: 4.8, express: true },
  { id: 13, name: 'Hot Water Bottle', description: 'Soft cover included', price: 14.99, category: 'comfort', icon: '💧', rating: 4.8, express: false },
  { id: 14, name: 'Cramp Relief Oil', description: 'Natural essential oils', price: 12.99, category: 'comfort', icon: '🌿', rating: 4.5, express: false },
  { id: 15, name: 'Cozy Socks', description: 'Ultra-soft, warm', price: 9.99, category: 'comfort', icon: '🧦', rating: 4.7, express: false },

  // Herbal Teas
  { id: 16, name: 'Comfort Tea Blend', description: 'Chamomile & ginger, 20 bags', price: 7.99, category: 'teas', icon: '🍵', rating: 4.7, express: true },
  { id: 17, name: 'Raspberry Leaf Tea', description: 'Uterine support, 16 bags', price: 8.99, category: 'teas', icon: '🍵', rating: 4.6, express: true },
  { id: 18, name: 'Peppermint Tea', description: 'Digestive relief, 20 bags', price: 6.99, category: 'teas', icon: '🍵', rating: 4.8, express: true },
  { id: 19, name: 'Lavender Sleep Tea', description: 'Relaxing blend, 16 bags', price: 7.99, category: 'teas', icon: '🍵', rating: 4.7, express: false },

  // Treats & Self-care
  { id: 20, name: 'Dark Chocolate Bar', description: '70% cocoa, organic', price: 4.99, category: 'treats', icon: '🍫', rating: 4.9, express: false },
  { id: 21, name: 'Face Mask Set', description: 'Hydrating, 5 pack', price: 11.99, category: 'selfcare', icon: '💆', rating: 4.6, express: false },
  { id: 22, name: 'Lavender Bath Salts', description: 'Relaxing soak, 500g', price: 13.99, category: 'selfcare', icon: '🛁', rating: 4.8, express: false },
  { id: 23, name: 'Aromatherapy Candle', description: 'Soothing lavender', price: 16.99, category: 'selfcare', icon: '🕯️', rating: 4.7, express: false }
];

// Community topics
export const communityTopics = [
  { id: 1, name: 'Health & Symptoms', icon: '❤️', color: '#D4A4A4', posts: 234 },
  { id: 2, name: 'Mental Wellness', icon: '🧠', color: '#C5B8D4', posts: 189 },
  { id: 3, name: 'Nutrition & Diet', icon: '🥗', color: '#9CAF88', posts: 156 },
  { id: 4, name: 'Fitness & Movement', icon: '🧘', color: '#D4A574', posts: 127 },
  { id: 5, name: 'Relationships', icon: '💬', color: '#E6C9B8', posts: 198 },
  { id: 6, name: 'Work & Life Balance', icon: '⚖️', color: '#B8C9A8', posts: 112 }
];

// Sample community posts
export const communityPosts = [
  {
    id: 1,
    topic: 'Health & Symptoms',
    title: 'Natural remedies that actually helped my cramps',
    preview: 'After years of trying everything, I finally found a combination that works...',
    author: 'Anonymous',
    time: '2h ago',
    likes: 47,
    replies: 23
  },
  {
    id: 2,
    topic: 'Mental Wellness',
    title: 'Dealing with PMS mood swings at work',
    preview: 'Does anyone else struggle with maintaining professionalism during...',
    author: 'Sarah M.',
    time: '4h ago',
    likes: 82,
    replies: 41
  },
  {
    id: 3,
    topic: 'Nutrition & Diet',
    title: 'Iron-rich recipes that taste amazing',
    preview: 'I\'ve compiled my favorite iron-boosting meals that helped...',
    author: 'Wellness Chef',
    time: '6h ago',
    likes: 156,
    replies: 67
  },
  {
    id: 4,
    topic: 'Fitness & Movement',
    title: 'Gentle yoga routine for day 1',
    preview: 'This 15-minute routine has been a game changer for managing...',
    author: 'YogaLover',
    time: '1d ago',
    likes: 203,
    replies: 89
  }
];

// User cycle data (mock)
export const userCycleData = {
  currentDay: 22,
  cycleLength: 28,
  periodLength: 5,
  lastPeriodStart: '2026-01-15',
  currentPhase: 'luteal',
  nextPeriod: '2026-02-12',
  symptoms: ['bloating', 'mood swings'],
  mood: 'calm'
};
