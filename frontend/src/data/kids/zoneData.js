/**
 * src/data/kids/zoneData.js
 * Edu-AIQuest: The Ultimate 24-Zone Real-World Life & AI Curriculum for Kids (Ages 5-12)
 */

export const XP_MAP = { visual: 100, logic: 125 };
export const ZONE_XP = 225;
export const XP_PER_LEVEL = 500;

export const TASK_TYPES = [
  { id: 'visual', label: 'Visual Task', icon: 'Paintbrush', color: '#EC4899', bg: '#FDF2F8', xp: 100, desc: 'Draw, Sort & Spot' },
  { id: 'logic',  label: 'Logic Task',  icon: 'Puzzle',     color: '#10B981', bg: '#F0FDF4', xp: 125, desc: 'Real-Life Logic Puzzle' },
];

export const ZONE_CURRICULUM = {

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 1: SMART TECH IN MY DAILY LIFE
  // ══════════════════════════════════════════════════════════════════════

  "zone-1": {
    label: 'Smart vs. Everyday', color: '#3B82F6', glow: 'rgba(59,130,246,0.22)',
    visual: {
      type: 'sort',
      title: 'Smart AI vs. Normal Things Around Me 🏠',
      instruction: 'Look around your room! Put things that use AI to think into SMART AI, and normal everyday objects into NORMAL.',
      bins: [
        { id: 'smart', label: 'SMART AI 🧠', activeBg: '#E0E7FF', borderColor: '#4F46E5' },
        { id: 'basic', label: 'NORMAL OBJECT 🚲', activeBg: '#F3F4F6', borderColor: '#9CA3AF' }
      ],
      items: [
        { id: 'siri',   icon: 'Bot',        label: 'Voice Assistant', type: 'smart', color: '#DBEAFE', iconColor: '#2563EB' },
        { id: 'yt',     icon: 'Tv',         label: 'YouTube App',     type: 'smart', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'bike',   icon: 'Bike',       label: 'Bicycle',         type: 'basic', color: '#F3F4F6', iconColor: '#4B5563' },
        { id: 'pencil', icon: 'PenTool',    label: 'Wooden Pencil',   type: 'basic', color: '#E5E7EB', iconColor: '#6B7280' }
      ]
    },
    logic: {
      type: 'match',
      title: 'Human Senses vs. Tablet Sensors 🔗',
      instruction: 'Connect each part of your tablet/phone to what it does in real life!',
      hint: 'Camera takes photos · Microphone hears your voice · Speaker plays music',
      pairs: [
        { id: 'p1', leftIcon: 'Camera',  leftLabel: 'Tablet Camera 📷',   rightIcon: 'ScanFace',   rightLabel: 'Sees Your Face 😊' },
        { id: 'p2', leftIcon: 'Mic',     leftLabel: 'Microphone 🎤',      rightIcon: 'MessageCircle', rightLabel: 'Listens to Voice 🗣️' },
        { id: 'p3', leftIcon: 'Volume2', leftLabel: 'Audio Speaker 🔊',   rightIcon: 'Music',      rightLabel: 'Plays Songs & Stories 🎵' }
      ]
    }
  },

  "zone-2": {
    label: 'Clean & Organized', color: '#8B5CF6', glow: 'rgba(139,92,246,0.22)',
    visual: {
      type: 'sort',
      title: 'Organize My Study Desk! 🎒',
      instruction: 'Both kids and computers work best when things are neat! Sort these items into the right places.',
      bins: [
        { id: 'school', label: 'SCHOOL BAG 🎒', activeBg: '#EFF6FF', borderColor: '#2563EB' },
        { id: 'toybox', label: 'TOY BOX 🧸',    activeBg: '#FCE7F3', borderColor: '#DB2777' },
        { id: 'laundry',label: 'LAUNDRY 👕',    activeBg: '#FEF3C7', borderColor: '#D97706' }
      ],
      items: [
        { id: 'b1', icon: 'BookOpen', label: 'Math Book',    type: 'school',  color: '#DBEAFE', iconColor: '#2563EB' },
        { id: 'b2', icon: 'Pen',      label: 'Pencil Box',   type: 'school',  color: '#BFDBFE', iconColor: '#1D4ED8' },
        { id: 't1', icon: 'Gamepad2', label: 'Toy Car',      type: 'toybox',  color: '#FCE7F3', iconColor: '#DB2777' },
        { id: 't2', icon: 'Puzzle',   label: 'Lego Blocks',  type: 'toybox',  color: '#FBCFE8', iconColor: '#BE185D' },
        { id: 'c1', icon: 'Shirt',    label: 'Dirty Shirt',  type: 'laundry', color: '#FEF3C7', iconColor: '#D97706' },
        { id: 'c2', icon: 'Footprints',label: 'Muddy Socks', type: 'laundry', color: '#FDE68A', iconColor: '#B45309' }
      ]
    },
    logic: {
      type: 'find',
      title: 'Clean Up the School Bag! 🔍',
      instruction: 'Oh no! Someone put 2 kitchen items inside your school backpack! Tap the 2 wrong items to take them out.',
      hint: 'Find and tap the Frying Pan and the Soup Spoon!',
      grid: [
        { id: 's1', icon: 'Book',     label: 'Notebook 📓',   color: '#8B5CF6', isTarget: false },
        { id: 'w1', icon: 'Utensils', label: 'Soup Spoon 🥄', color: '#EF4444', isTarget: true },
        { id: 's2', icon: 'PenTool',  label: 'Color Pencils', color: '#8B5CF6', isTarget: false },
        { id: 's3', icon: 'Ruler',    label: 'Ruler 📏',      color: '#8B5CF6', isTarget: false },
        { id: 'w2', icon: 'Flame',    label: 'Hot Pan 🍳',    color: '#EF4444', isTarget: true },
        { id: 's4', icon: 'Eraser',   label: 'Eraser',        color: '#8B5CF6', isTarget: false }
      ],
      targetCount: 2
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 2: STEP-BY-STEP ROUTINES & PRACTICE
  // ══════════════════════════════════════════════════════════════════════

  "zone-3": {
    label: 'Morning Routine', color: '#0EA5E9', glow: 'rgba(14,165,233,0.22)',
    visual: {
      type: 'select',
      title: 'Pack a Healthy School Lunchbox 🥪',
      instruction: 'Before going to school, pick 3 healthy items for your lunchbox so your brain stays sharp all day!',
      items: [
        { id: 'sandwich', icon: 'Sandwich', label: 'Egg Sandwich 🥪' },
        { id: 'apple',    icon: 'Apple',    label: 'Fresh Apple 🍎' },
        { id: 'water',    icon: 'Droplets', label: 'Water Bottle 💧' },
        { id: 'candy',    icon: 'Candy',    label: '10 Sugar Candies 🍬' },
        { id: 'rock',     icon: 'Mountain', label: 'Garden Rock 🪨' }
      ],
      requiredCount: 3,
      correctIds: ['sandwich', 'apple', 'water']
    },
    logic: {
      type: 'order',
      title: 'Morning Routine Order 🧩',
      instruction: 'Put your morning routine steps in the right order from 1 to 4! (You can’t put on shoes before socks!)',
      hint: '1. Wake Up ➔ 2. Brush Teeth ➔ 3. Eat Breakfast ➔ 4. Go to School',
      targetOrder: ['wake', 'brush', 'eat', 'school'],
      blocks: [
        { id: 'eat',    icon: 'Apple',         label: '3. Breakfast',   color: '#D97706', bg: '#FDE68A' },
        { id: 'wake',   icon: 'Sun',           label: '1. Wake Up',     color: '#0EA5E9', bg: '#BAE6FD' },
        { id: 'school', icon: 'GraduationCap', label: '4. Go School',   color: '#16A34A', bg: '#BBF7D0' },
        { id: 'brush',  icon: 'Sparkles',      label: '2. Brush Teeth', color: '#8B5CF6', bg: '#DDD6FE' }
      ]
    }
  },

  "zone-4": {
    label: 'Practice Makes Perfect', color: '#EC4899', glow: 'rgba(236,72,153,0.22)',
    visual: {
      type: 'draw',
      title: 'Practice Drawing Shapes with AI 🎨',
      instruction: 'Just like you practice handwriting, AI practices recognizing shapes! Draw the requested shape clearly below.',
      targetDrawings: [
        { id: 'circle', name: 'Circle', emoji: '⭕' },
        { id: 'box', name: 'Box', emoji: '⬛' }
      ]
    },
    logic: {
      type: 'slider',
      title: 'Daily Practice Power Bar 🎯',
      instruction: 'Slide the practice bar up to 80% effort to see how daily practice turns you into a master!',
      hint: 'Slide the bar up to 80% practice power.',
      min: 0, max: 100, target: 80, unit: '% skill power', step: 5
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 3: SMART CAMERAS & KIND COMMUNICATION
  // ══════════════════════════════════════════════════════════════════════

  "zone-5": {
    label: 'Observation Skills', color: '#10B981', glow: 'rgba(16,185,129,0.22)',
    visual: {
      type: 'find',
      title: 'Find My Lost School Things! 🔍',
      instruction: 'You are late for class! Use your sharp eyes (like Computer Vision) to find the 2 School Items hiding in the living room.',
      hint: 'Tap the Eyeglasses and the Homework Book!',
      grid: [
        { id: 'tv',      icon: 'Tv',       label: 'Television',    color: '#6B7280', isTarget: false },
        { id: 'glasses', icon: 'Glasses',  label: 'My Glasses 👓', color: '#10B981', isTarget: true },
        { id: 'lamp',    icon: 'Lamp',     label: 'Table Lamp',    color: '#6B7280', isTarget: false },
        { id: 'book',    icon: 'BookOpen', label: 'Homework 📘',   color: '#10B981', isTarget: true },
        { id: 'sofa',    icon: 'Armchair', label: 'Sofa Couch',    color: '#6B7280', isTarget: false },
        { id: 'cup',     icon: 'Coffee',   label: 'Tea Cup',       color: '#6B7280', isTarget: false }
      ],
      targetCount: 2
    },
    logic: {
      type: 'slider',
      title: 'Clean the Blurry Camera Lens 📷',
      instruction: 'A dirty camera lens cannot read your homework! Slide the cleaner to 100% crystal clarity.',
      hint: 'Slide all the way to 100% clarity.',
      min: 0, max: 100, target: 100, unit: '% clear lens', step: 10
    }
  },

  "zone-6": {
    label: 'Kind Words Online', color: '#06B6D4', glow: 'rgba(6,182,212,0.22)',
    visual: {
      type: 'sort',
      title: 'Kind Words vs. Hurtful Words 💬',
      instruction: 'Words have power in real life and online chats! Sort these messages into KIND & POLITE 😊 or HURTFUL & RUDE 🚫.',
      bins: [
        { id: 'happy', label: 'KIND & POLITE 😊', activeBg: '#DCFCE7', borderColor: '#16A34A' },
        { id: 'sad',   label: 'HURTFUL / RUDE 🚫', activeBg: '#FEE2E2', borderColor: '#DC2626' }
      ],
      items: [
        { id: 'p1', icon: 'Heart',        label: 'Great try, friend! ❤️', type: 'happy', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'p2', icon: 'ThumbsDown',   label: 'You are so bad at this!',type: 'sad',   color: '#FEE2E2', iconColor: '#DC2626' },
        { id: 'p3', icon: 'Smile',        label: 'Thank you for helping!', type: 'happy', color: '#D1FAE5', iconColor: '#059669' },
        { id: 'p4', icon: 'Angry',        label: 'Go away, nobody likes u',type: 'sad',   color: '#FECACA', iconColor: '#B91C1C' }
      ]
    },
    logic: {
      type: 'select',
      title: 'Choose the Best Reply 🤝',
      instruction: 'Your classmate drops their pencil box on the floor. What is the best real-world response?',
      hint: 'Pick the helpful and kind action!',
      items: [
        { id: 'laugh',  icon: 'Frown', label: 'Laugh at them and walk away' },
        { id: 'help',   icon: 'Heart', label: 'Help them pick up the pencils with a smile 😊' },
        { id: 'ignore', icon: 'EyeOff',label: 'Pretend you did not see it' }
      ],
      requiredCount: 1,
      correctIds: ['help']
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 4: SMART HOMEWORK HELPER & SCREEN-TIME BALANCE
  // ══════════════════════════════════════════════════════════════════════

  "zone-7": {
    label: 'AI Study Buddy', color: '#F59E0B', glow: 'rgba(245,158,11,0.22)',
    visual: {
      type: 'draw',
      title: 'Creative Brain Sketchpad 🎨',
      instruction: 'Warm up your creative brain! Draw the requested shape on the digital sketchpad.',
      targetDrawings: [
        { id: 'circle', name: 'Circle', emoji: '⭕' },
        { id: 'box', name: 'Box', emoji: '⬛' }
      ]
    },
    logic: {
      type: 'order',
      title: 'How to Ask a Smart Question 🧩',
      instruction: 'Build a smart study prompt for your AI Tutor so it helps you learn step-by-step!',
      hint: '1. Explain plants ➔ 2. For a 10-year-old ➔ 3. With a fun quiz!',
      targetOrder: ['topic', 'level', 'quiz'],
      blocks: [
        { id: 'quiz',  icon: 'HelpCircle', label: '3. Give Me a Quiz', color: '#16A34A', bg: '#BBF7D0' },
        { id: 'topic', icon: 'Sprout',     label: '1. Explain Plants', color: '#D97706', bg: '#FDE68A' },
        { id: 'level', icon: 'Smile',      label: '2. In Simple Words',color: '#2563EB', bg: '#BFDBFE' }
      ]
    }
  },

  "zone-8": {
    label: 'Screen-Time Balance', color: '#EF4444', glow: 'rgba(239,68,68,0.22)',
    visual: {
      type: 'sort',
      title: 'Healthy Habits vs. Bad Screen Habits ⚖️',
      instruction: 'Tablets and games are fun, but too much screen time hurts our eyes and sleep! Sort these habits.',
      bins: [
        { id: 'good', label: 'HEALTHY HABIT ✅', activeBg: '#DCFCE7', borderColor: '#16A34A' },
        { id: 'bad',  label: 'UNHEALTHY HABIT ❌', activeBg: '#FEE2E2', borderColor: '#DC2626' }
      ],
      items: [
        { id: 'play',  icon: 'Bike',       label: 'Playing Outside ⚽',      type: 'good', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'night', icon: 'Smartphone', label: 'Phone at 1 AM in Bed 📱', type: 'bad',  color: '#FEE2E2', iconColor: '#DC2626' },
        { id: 'read',  icon: 'BookOpen',   label: 'Reading Before Sleep 📖', type: 'good', color: '#D1FAE5', iconColor: '#059669' },
        { id: 'copy',  icon: 'Copy',       label: 'Copying Homework from AI',type: 'bad',  color: '#FECACA', iconColor: '#B91C1C' }
      ]
    },
    logic: {
      type: 'slider',
      title: 'Indoor Tech vs. Outdoor Play Balancer ⚖️',
      instruction: 'Set the daily life balance slider to exactly 50% so you get equal time for learning on tech and playing outdoors!',
      hint: 'Slide the bar right to the middle at 50% balance!',
      min: 0, max: 100, target: 50, exactTarget: true, unit: '% healthy balance', step: 10
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 5: ROAD SAFETY & HEALTHY BODY CARE
  // ══════════════════════════════════════════════════════════════════════

  "zone-9": {
    label: 'Road & Street Safety', color: '#6366F1', glow: 'rgba(99,102,241,0.22)',
    visual: {
      type: 'find',
      title: 'Spot the Safe Road Rules! 🚦',
      instruction: 'Before crossing the street or riding a bike, tap the 2 Safety Items every kid must look for!',
      hint: 'Tap the Zebra Crossing Sign and the Bike Helmet!',
      grid: [
        { id: 's1', icon: 'ShieldCheck', label: 'Bike Helmet 🪖',   color: '#10B981', isTarget: true },
        { id: 'd1', icon: 'Smartphone',  label: 'Texting & Walking',color: '#6B7280', isTarget: false },
        { id: 's2', icon: 'Footprints',  label: 'Zebra Crossing 🚸',color: '#10B981', isTarget: true },
        { id: 'd2', icon: 'Headphones',  label: 'Loud Headphones',  color: '#6B7280', isTarget: false }
      ],
      targetCount: 2
    },
    logic: {
      type: 'condition',
      title: 'Traffic Light Rules 🚦',
      instruction: 'Connect each traffic signal color to the right action on the street!',
      hint: 'Red Light ➔ Stop & Wait · Yellow Light ➔ Slow Down · Green Walk Sign ➔ Look Both Ways & Cross',
      rules: [
        { id: 'r1', ifLabel: 'IF Red Light 🔴',       ifIcon: 'OctagonAlert', thenLabel: 'Stop & Wait on Sidewalk 🛑', thenIcon: 'Hand' },
        { id: 'r2', ifLabel: 'IF Green Walk Sign 🟢', ifIcon: 'Footprints',   thenLabel: 'Look Both Ways & Cross 👀',  thenIcon: 'CheckCircle2' }
      ]
    }
  },

  "zone-10": {
    label: 'Body & First-Aid', color: '#14B8A6', glow: 'rgba(20,184,166,0.22)',
    visual: {
      type: 'find',
      title: 'First-Aid Kit Finder 🩹',
      instruction: 'Your friend scraped their knee while playing football! Tap the 2 First-Aid items to clean and cover the cut.',
      hint: 'Tap the Clean Bandage and the Antiseptic Wash!',
      grid: [
        { id: 'f1', icon: 'HeartPulse', label: 'Band-Aid Plaster 🩹', color: '#EF4444', isTarget: true },
        { id: 'x1', icon: 'Gamepad2',   label: 'Video Game',          color: '#6B7280', isTarget: false },
        { id: 'f2', icon: 'Droplets',   label: 'Clean Water Wash 💧', color: '#14B8A6', isTarget: true },
        { id: 'x2', icon: 'Pizza',      label: 'Spicy Pizza',         color: '#6B7280', isTarget: false }
      ],
      targetCount: 2
    },
    logic: {
      type: 'sort',
      title: 'Everyday Energy Food vs. Sometimes Treats 🥦🍩',
      instruction: 'Sort the foods! Which foods give your body strong daily energy vs. sugary treats you should only eat sometimes?',
      bins: [
        { id: 'healthy', label: 'DAILY SUPERFOOD 🥦', activeBg: '#DCFCE7', borderColor: '#16A34A' },
        { id: 'junk',    label: 'SOMETIMES TREAT 🍩', activeBg: '#FEE2E2', borderColor: '#DC2626' }
      ],
      items: [
        { id: 'f1', icon: 'Apple',   label: 'Fruits & Milk 🍎',    type: 'healthy', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'f2', icon: 'Carrot',  label: 'Fresh Veggies 🥕',    type: 'healthy', color: '#D1FAE5', iconColor: '#059669' },
        { id: 'j1', icon: 'Flame',   label: 'Deep Fried Chips 🍟', type: 'junk',    color: '#FEE2E2', iconColor: '#DC2626' },
        { id: 'j2', icon: 'CupSoda', label: 'Sugary Fizzy Soda 🥤',type: 'junk',    color: '#FECACA', iconColor: '#B91C1C' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 6: TIME MANAGEMENT & TEAMWORK
  // ══════════════════════════════════════════════════════════════════════

  "zone-11": {
    label: 'Balance My Day', color: '#3B82F6', glow: 'rgba(59,130,246,0.22)',
    visual: {
      type: 'select',
      title: 'Save My School Project Safely! 💾',
      instruction: 'You worked hard on a school drawing and story! Pick the 3 safe ways to make sure you never lose your work.',
      items: [
        { id: 'cloud',  icon: 'Cloud',       label: 'Save to Cloud Drive ☁️' },
        { id: 'folder', icon: 'FolderCheck', label: 'Put in School Folder 📁' },
        { id: 'backup', icon: 'Save',        label: 'Click the Save Button 💾' },
        { id: 'trash',  icon: 'Trash2',      label: 'Throw in Trash Bin 🗑️' }
      ],
      requiredCount: 3,
      correctIds: ['cloud', 'folder', 'backup']
    },
    logic: {
      type: 'sort',
      title: 'Balance Your Afternoon Time! ⚖️',
      instruction: 'A happy kid has a balanced day! Put exactly 2 Activity Blocks into STUDY 📚, PLAY ⚽, and REST 😴.',
      hint: 'Put 2 blocks in Study, 2 in Play, and 2 in Rest!',
      equalDistribution: true,
      bins: [
        { id: 'study', label: 'STUDY TIME 📚', activeBg: '#DBEAFE', borderColor: '#2563EB' },
        { id: 'play',  label: 'PLAY TIME ⚽',  activeBg: '#DCFCE7', borderColor: '#16A34A' },
        { id: 'rest',  label: 'FAMILY & REST 😴', activeBg: '#FEF9C3', borderColor: '#CA8A04' }
      ],
      items: [
        { id: 'b1', icon: 'Clock', label: 'Hour 1', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'b2', icon: 'Clock', label: 'Hour 2', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'b3', icon: 'Clock', label: 'Hour 3', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'b4', icon: 'Clock', label: 'Hour 4', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'b5', icon: 'Clock', label: 'Hour 5', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' },
        { id: 'b6', icon: 'Clock', label: 'Hour 6', type: 'any', color: '#E0E7FF', iconColor: '#4F46E5' }
      ]
    }
  },

  "zone-12": {
    label: 'Human Superpowers', color: '#8B5CF6', glow: 'rgba(139,92,246,0.22)',
    visual: {
      type: 'sort',
      title: 'What Makes YOU Special vs. Computers 🌟',
      instruction: 'Never forget that YOU are smarter than any machine in feelings and creativity! Sort the talents.',
      bins: [
        { id: 'human', label: 'MY HUMAN SUPERPOWER ❤️', activeBg: '#F5F3FF', borderColor: '#7C3AED' },
        { id: 'robot', label: 'COMPUTER HELPER 🤖',     activeBg: '#EFF6FF', borderColor: '#2563EB' }
      ],
      items: [
        { id: 'h1', icon: 'Heart',      label: 'Caring for Friends ❤️', type: 'human', color: '#F5F3FF', iconColor: '#7C3AED' },
        { id: 'h2', icon: 'Sparkles',   label: 'Real Imagination 🎨',   type: 'human', color: '#EDE9FE', iconColor: '#6D28D9' },
        { id: 'r1', icon: 'Calculator', label: 'Fast Math Sums ➕',      type: 'robot', color: '#EFF6FF', iconColor: '#2563EB' },
        { id: 'r2', icon: 'Search',     label: 'Searching Dictionaries',type: 'robot', color: '#DBEAFE', iconColor: '#1D4ED8' }
      ]
    },
    logic: {
      type: 'match',
      title: 'Where Should I Look It Up? 📚',
      instruction: 'Match each everyday question to the most reliable source of truth!',
      hint: 'Word meaning ➔ Dictionary · Planet facts ➔ Science Book · Toothache ➔ Real Doctor',
      pairs: [
        { id: 'p1', leftIcon: 'HelpCircle', leftLabel: 'What does a word mean? 📖', rightIcon: 'BookOpen',     rightLabel: 'Dictionary 📕' },
        { id: 'p2', leftIcon: 'HelpCircle', leftLabel: 'How big is Planet Jupiter? 🪐', rightIcon: 'FlaskConical', rightLabel: 'Science Encyclopedia 🔬' },
        { id: 'p3', leftIcon: 'HelpCircle', leftLabel: 'My tooth really hurts! 🦷', rightIcon: 'Stethoscope',  rightLabel: 'Real Dentist / Doctor 👩‍⚕️' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 7: HOW MYGADGETS WORK & NAVIGATION
  // ══════════════════════════════════════════════════════════════════════

  "zone-13": {
    label: 'Inside My Tablet', color: '#0EA5E9', glow: 'rgba(14,165,233,0.22)',
    visual: {
      type: 'sort',
      title: 'Apps (Software) vs. Parts You Can Touch (Hardware) 💻',
      instruction: 'Parts you can touch with your hands are HARDWARE. Apps and games inside the screen are SOFTWARE!',
      bins: [
        { id: 'software', label: 'APPS (SOFTWARE) 📱', activeBg: '#DBEAFE', borderColor: '#2563EB' },
        { id: 'hardware', label: 'PARTS (HARDWARE) ⌨️', activeBg: '#F3F4F6', borderColor: '#6B7280' }
      ],
      items: [
        { id: 's1', icon: 'Gamepad2',   label: 'Drawing Game App', type: 'software', color: '#DBEAFE', iconColor: '#2563EB' },
        { id: 's2', icon: 'Globe',      label: 'Web Browser App',  type: 'software', color: '#BFDBFE', iconColor: '#1D4ED8' },
        { id: 'h1', icon: 'Monitor',    label: 'Touch Screen',     type: 'hardware', color: '#F3F4F6', iconColor: '#4B5563' },
        { id: 'h2', icon: 'Headphones', label: 'Headphones 🎧',    type: 'hardware', color: '#E5E7EB', iconColor: '#6B7280' }
      ]
    },
    logic: {
      type: 'order',
      title: 'Troubleshooting: Why Won’t It Turn On? ⚡',
      instruction: 'Put the steps in order to start up a tablet that has a low battery!',
      hint: '1. Plug Charger ➔ 2. Battery Charges ➔ 3. Press Power Button ➔ 4. Open Study App!',
      targetOrder: ['plug', 'charge', 'power', 'app'],
      blocks: [
        { id: 'power',  icon: 'Power',       label: '3. Press Power',  color: '#0EA5E9', bg: '#BAE6FD' },
        { id: 'plug',   icon: 'Zap',         label: '1. Plug Charger', color: '#D97706', bg: '#FDE68A' },
        { id: 'app',    icon: 'BookOpen',    label: '4. Open App',     color: '#8B5CF6', bg: '#DDD6FE' },
        { id: 'charge', icon: 'BatteryFull', label: '2. Charge Up',    color: '#16A34A', bg: '#BBF7D0' }
      ]
    }
  },

  "zone-14": {
    label: 'Maps & Directions', color: '#EC4899', glow: 'rgba(236,72,153,0.22)',
    visual: {
      type: 'find',
      title: 'Neighborhood Map Landmarks 🗺️',
      instruction: 'When walking in your neighborhood, always know your landmarks! Tap the 2 Helpful Community Places (School & Hospital).',
      hint: 'Tap the School Building and the Hospital Cross!',
      grid: [
        { id: 'l1', icon: 'GraduationCap', label: 'My School 🏫',    color: '#10B981', isTarget: true },
        { id: 'x1', icon: 'Cloud',         label: 'Moving Cloud ☁️', color: '#6B7280', isTarget: false },
        { id: 'l2', icon: 'HeartPulse',    label: 'Hospital 🏥',     color: '#EF4444', isTarget: true },
        { id: 'x2', icon: 'Bird',          label: 'Flying Bird 🐦',  color: '#6B7280', isTarget: false }
      ],
      targetCount: 2
    },
    logic: {
      type: 'select',
      title: 'Pick the Safest Walk Home 🛣️',
      instruction: 'Which path is the safest way to walk home from the park with your sibling?',
      items: [
        { id: 'route_a', icon: 'Moon',         label: 'Path A: Dark, empty alley behind buildings' },
        { id: 'route_b', icon: 'CheckCircle2', label: 'Path B: Well-lit main sidewalk with families 🚶‍♂️' },
        { id: 'route_c', icon: 'Construction', label: 'Path C: Climbing through a construction site 🚧' }
      ],
      requiredCount: 1,
      correctIds: ['route_b']
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 8: CURIOSITY, FACT-CHECKING & CRITICAL THINKING
  // ══════════════════════════════════════════════════════════════════════

  "zone-15": {
    label: 'Fact vs. Rumor', color: '#10B981', glow: 'rgba(16,185,129,0.22)',
    visual: {
      type: 'draw',
      title: 'Draw a Telescope Lens 🔭',
      instruction: 'Scientists test ideas by observing! Draw the requested shape to calibrate our Fact-Finder Lens.',
      targetDrawings: [
        { id: 'circle', name: 'Circle', emoji: '⭕' },
        { id: 'box', name: 'Box', emoji: '⬛' }
      ]
    },
    logic: {
      type: 'condition',
      title: 'Fact-Checker Brain Rules 🧠',
      instruction: 'Connect each type of message you see online to the smartest action!',
      hint: 'Proven Science Fact ➔ Learn It · Crazy Internet Rumor ➔ Fact-Check It First',
      rules: [
        { id: 'r1', ifLabel: 'IF Crazy Unproven Rumor 🛸', ifIcon: 'AlertTriangle', thenLabel: 'Double-Check Before Believing 🔍', thenIcon: 'Search' },
        { id: 'r2', ifLabel: 'IF Verified School Lesson 📚', ifIcon: 'BookOpen',      thenLabel: 'Learn & Share Safely ✅',          thenIcon: 'CheckCircle2' }
      ]
    }
  },

  "zone-16": {
    label: 'Smart Researcher', color: '#06B6D4', glow: 'rgba(6,182,212,0.22)',
    visual: {
      type: 'select',
      title: 'Create Your Honour Roll Badge 🏆',
      instruction: 'You are halfway through EDU AI-QUEST! Pick any 3 cool stickers to design your Critical Thinker Badge!',
      items: [
        { id: 's1', icon: 'Rocket',   label: 'Future Innovator 🚀' },
        { id: 's2', icon: 'Globe',    label: 'Global Citizen 🌍' },
        { id: 's3', icon: 'Brain',    label: 'Smart Thinker 🧠' },
        { id: 's4', icon: 'Shield',   label: 'Safety Hero 🛡️' },
        { id: 's5', icon: 'Trophy',   label: 'Gold Star Cup 🏆' },
        { id: 's6', icon: 'Sparkles', label: 'Creative Artist 🎨' }
      ],
      requiredCount: 3
    },
    logic: {
      type: 'order',
      title: 'How to Do a Great School Project 🔗',
      instruction: 'Put the 4 steps of doing a school science project in the right order!',
      hint: '1. Ask a Question ➔ 2. Read True Books ➔ 3. Write in Own Words ➔ 4. Present Proudly!',
      targetOrder: ['question', 'database', 'write', 'present'],
      blocks: [
        { id: 'write',    icon: 'PenTool',     label: '3. Own Words',     color: '#EC4899', bg: '#FBCFE8' },
        { id: 'question', icon: 'HelpCircle',  label: '1. Ask Question',  color: '#3B82F6', bg: '#93C5FD' },
        { id: 'present',  icon: 'Award',       label: '4. Share Project', color: '#10B981', bg: '#6EE7B7' },
        { id: 'database', icon: 'BookOpen',    label: '2. Read Books',    color: '#8B5CF6', bg: '#C4B5FD' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 9: TAKING CARE OF OUR HOME & PLANET
  // ══════════════════════════════════════════════════════════════════════

  "zone-17": {
    label: 'Zero-Waste Home', color: '#F59E0B', glow: 'rgba(245,158,11,0.22)',
    visual: {
      type: 'sort',
      title: 'Recycle vs. Compost Bin at Home ♻️🍌',
      instruction: 'Help keep your home and park clean! Put Plastic & Paper into RECYCLE ♻️, and Fruit Peels into COMPOST 🌱.',
      bins: [
        { id: 'recycle', label: 'RECYCLE BIN ♻️', activeBg: '#DBEAFE', borderColor: '#2563EB' },
        { id: 'compost', label: 'PLANT COMPOST 🌱', activeBg: '#DCFCE7', borderColor: '#16A34A' }
      ],
      items: [
        { id: 'bottle', icon: 'Trash2',   label: 'Plastic Bottle 🧴', type: 'recycle', color: '#DBEAFE', iconColor: '#2563EB' },
        { id: 'banana', icon: 'Banana',   label: 'Banana Peel 🍌',    type: 'compost', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'paper',  icon: 'FileText', label: 'Old Newspaper 📰',  type: 'recycle', color: '#BFDBFE', iconColor: '#1D4ED8' },
        { id: 'apple',  icon: 'Apple',    label: 'Apple Core 🍎',     type: 'compost', color: '#D1FAE5', iconColor: '#059669' }
      ]
    },
    logic: {
      type: 'order',
      title: 'The 4 Steps of Recycling ♻️',
      instruction: 'Arrange how an old plastic bottle gets turned into something brand new!',
      hint: '1. Put in Recycle Bin ➔ 2. Clean & Sort ➔ 3. Melt & Reshape ➔ 4. New Toy or Bottle!',
      targetOrder: ['bin', 'sort', 'melt', 'new'],
      blocks: [
        { id: 'sort', icon: 'ScanSearch', label: '2. Clean & Sort', color: '#D97706', bg: '#FDE68A' },
        { id: 'bin',  icon: 'Trash2',     label: '1. Recycle Bin',  color: '#2563EB', bg: '#BFDBFE' },
        { id: 'new',  icon: 'Sparkles',   label: '4. New Item!',    color: '#16A34A', bg: '#BBF7D0' },
        { id: 'melt', icon: 'RefreshCw',  label: '3. Remold It',    color: '#7C3AED', bg: '#DDD6FE' }
      ]
    }
  },

  "zone-18": {
    label: 'Energy & Water Saver', color: '#EF4444', glow: 'rgba(239,68,68,0.22)',
    visual: {
      type: 'find',
      title: 'Spot the Energy Wasters at Home! 💡💧',
      instruction: 'Before leaving the house, tap the 2 things that are wasting water and electricity!',
      hint: 'Tap the Running Water Tap and the Light Left On in an empty room!',
      grid: [
        { id: 'g1', icon: 'Sprout',     label: 'Indoor Plant 🪴',   color: '#16A34A', isTarget: false },
        { id: 'w1', icon: 'Droplets',  label: 'Running Tap! 🚰',   color: '#EF4444', isTarget: true },
        { id: 'g2', icon: 'Book',      label: 'Closed Book 📕',    color: '#16A34A', isTarget: false },
        { id: 'g3', icon: 'Armchair',  label: 'Neat Chair 🪑',     color: '#16A34A', isTarget: false },
        { id: 'w2', icon: 'Lightbulb', label: 'Empty Room Light 💡',color: '#EF4444', isTarget: true },
        { id: 'g4', icon: 'Clock',     label: 'Wall Clock 🕒',     color: '#16A34A', isTarget: false }
      ],
      targetCount: 2
    },
    logic: {
      type: 'condition',
      title: 'Smart Home Saver Rules 🏠',
      instruction: 'Connect each home situation to the smart energy-saving habit!',
      hint: 'Room is Empty ➔ Switch Lights Off · Sunny Daytime ➔ Open Curtains for Natural Light',
      rules: [
        { id: 'r1', ifLabel: 'IF Room is Empty 🚪',    ifIcon: 'DoorOpen', thenLabel: 'Switch Lights & Fan OFF 💡', thenIcon: 'Power' },
        { id: 'r2', ifLabel: 'IF Bright Sunny Day ☀️', ifIcon: 'Sun',      thenLabel: 'Open Curtains for Sunlight 🪟', thenIcon: 'Sparkles' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 10: YOUTUBE/GAMING ALGORITHMS & MONEY SMART
  // ══════════════════════════════════════════════════════════════════════

  "zone-19": {
    label: 'How Apps Hook Us', color: '#6366F1', glow: 'rgba(99,102,241,0.22)',
    visual: {
      type: 'sort',
      title: 'Healthy Learning Videos vs. Endless Time-Wasters 📺',
      instruction: 'Video apps use AI algorithms to keep you watching forever! Sort what is worth your time vs. what wastes your day.',
      bins: [
        { id: 'turtle', label: 'BRAIN BUILDER 🧠', activeBg: '#DCFCE7', borderColor: '#16A34A' },
        { id: 'rocket', label: 'TIME WASTER 🌀',   activeBg: '#FEE2E2', borderColor: '#DC2626' }
      ],
      items: [
        { id: 'c1', icon: 'FlaskConical', label: 'Fun Science Experiment 🧪', type: 'turtle', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'q1', icon: 'Repeat',       label: '3 Hours of Silly Shorts 🧟',type: 'rocket', color: '#FEE2E2', iconColor: '#DC2626' },
        { id: 'c2', icon: 'Paintbrush',   label: 'How to Draw Tutorial 🎨',   type: 'turtle', color: '#D1FAE5', iconColor: '#059669' },
        { id: 'q2', icon: 'Flame',        label: 'Angry Clickbait Pranks 😡', type: 'rocket', color: '#FECACA', iconColor: '#B91C1C' }
      ]
    },
    logic: {
      type: 'match',
      title: 'What You Click Is What You Get! 🔄',
      instruction: 'See how the Recommendation Algorithm works! Match what a kid clicks on to what the app will fill their screen with.',
      hint: 'Click Space Videos ➔ Get More Space · Click Art ➔ Get More Art · Click Junk ➔ Get More Junk',
      pairs: [
        { id: 'p1', leftIcon: 'Rocket',     leftLabel: 'Watch Space Videos 🚀', rightIcon: 'Globe',      rightLabel: 'Feed Fills with Astronomy 🪐' },
        { id: 'p2', leftIcon: 'Paintbrush', leftLabel: 'Watch Art & Craft 🎨',  rightIcon: 'Sparkles',   rightLabel: 'Feed Fills with DIY Ideas ✂️' },
        { id: 'p3', leftIcon: 'Soccer',     leftLabel: 'Watch Football Skills ⚽',rightIcon: 'Trophy',    rightLabel: 'Feed Fills with Sports 🏃' }
      ]
    }
  },

  "zone-20": {
    label: 'Needs vs. Wants', color: '#14B8A6', glow: 'rgba(20,184,166,0.22)',
    visual: {
      type: 'select',
      title: 'Smart Pocket Money: Needs vs. Wants 🪙',
      instruction: 'Ads online always try to make you buy things! Pick the 3 real NEEDS that are important in life.',
      items: [
        { id: 'food',  icon: 'Apple',         label: 'Healthy Food & Water 🍎' },
        { id: 'books', icon: 'BookOpen',      label: 'School Books & Shoes 👟' },
        { id: 'home',  icon: 'Home',          label: 'Safe Warm Home 🏠' },
        { id: 'skin',  icon: 'Sparkles',      label: '$50 Shiny Game Skin 🎮' },
        { id: 'toy',   icon: 'ShoppingBag',   label: '10th Plastic Toy 🤖' }
      ],
      requiredCount: 3,
      correctIds: ['food', 'books', 'home']
    },
    logic: {
      type: 'order',
      title: 'The Smart Saver Habit Loop 🪙',
      instruction: 'Put the steps of smart money habits in the right order!',
      hint: '1. Earn/Receive Allowance ➔ 2. Save in Piggy Bank ➔ 3. Share with Others ➔ 4. Buy Something Useful!',
      targetOrder: ['earn', 'save', 'share', 'buy'],
      blocks: [
        { id: 'save',  icon: 'Lock',   label: '2. Save First',   color: '#0EA5E9', bg: '#BAE6FD' },
        { id: 'earn',  icon: 'Award',  label: '1. Get Pocket $', color: '#D97706', bg: '#FDE68A' },
        { id: 'buy',   icon: 'Book',   label: '4. Useful Goal',  color: '#16A34A', bg: '#BBF7D0' },
        { id: 'share', icon: 'Heart',  label: '3. Share & Help', color: '#7C3AED', bg: '#DDD6FE' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 11: ONLINE GAMING SAFETY & CYBER PROTECTION
  // ══════════════════════════════════════════════════════════════════════

  "zone-21": {
    label: 'Game Scam Detector', color: '#3B82F6', glow: 'rgba(59,130,246,0.22)',
    visual: {
      type: 'find',
      title: 'Spot the Fake Game Scams! 🎮🕵️',
      instruction: 'Scammers hide inside kids’ games and videos! Tap the 2 Fake Scam Traps to block them.',
      hint: 'Tap the "Free 10,000 Game Coins" link and the "Stranger Asking for Photo"!',
      grid: [
        { id: 'r1', icon: 'Gamepad2',      label: 'Playing with School Friend', color: '#3B82F6', isTarget: false },
        { id: 'f1', icon: 'Gift',          label: 'FREE 10k Coins Link! 🎁',    color: '#EF4444', isTarget: true },
        { id: 'r2', icon: 'BookOpen',      label: 'Official School Portal',     color: '#3B82F6', isTarget: false },
        { id: 'f2', icon: 'AlertTriangle', label: 'Stranger Asking Photo 📸',   color: '#EF4444', isTarget: true }
      ],
      targetCount: 2
    },
    logic: {
      type: 'condition',
      title: 'Online Safety Rules 🛡️',
      instruction: 'Connect each online situation to the smart safety rule!',
      hint: 'Real-Life School Friend ➔ Safe to Play · Unknown Stranger Asking Secrets ➔ Block & Tell Parents',
      rules: [
        { id: 'r1', ifLabel: 'IF Real-Life School Friend 🤝',   ifIcon: 'ShieldCheck', thenLabel: 'Safe to Play Together 🎮',   thenIcon: 'Check' },
        { id: 'r2', ifLabel: 'IF Stranger Asks Personal Info ⚠️',ifIcon: 'ShieldAlert', thenLabel: 'Block & Tell Parents 🚨',   thenIcon: 'AlertTriangle' }
      ]
    }
  },

  "zone-22": {
    label: 'Password & Privacy', color: '#8B5CF6', glow: 'rgba(139,92,246,0.22)',
    visual: {
      type: 'sort',
      title: 'Public Okay vs. Private Secret 🔐',
      instruction: 'What is okay to share in a class introduction vs. what must ALWAYS stay a private family secret?',
      bins: [
        { id: 'trash', label: 'PRIVATE SECRET 🔒', activeBg: '#FEE2E2', borderColor: '#DC2626' },
        { id: 'vault', label: 'OKAY TO SHARE 😊',  activeBg: '#DCFCE7', borderColor: '#16A34A' }
      ],
      items: [
        { id: 'pw1', icon: 'Home',        label: 'Home Address & Phone', type: 'trash', color: '#FEE2E2', iconColor: '#DC2626' },
        { id: 'pw2', icon: 'Palette',     label: 'My Favorite Color 🎨', type: 'vault', color: '#DCFCE7', iconColor: '#16A34A' },
        { id: 'pw3', icon: 'KeyRound',    label: 'Account Password 🔑',  type: 'trash', color: '#FECACA', iconColor: '#B91C1C' },
        { id: 'pw4', icon: 'IceCream',    label: 'Favorite Ice Cream 🍦',type: 'vault', color: '#D1FAE5', iconColor: '#059669' }
      ]
    },
    logic: {
      type: 'condition',
      title: 'Two-Step Parent Approval (2FA) 🔐',
      instruction: 'Set up the safety lock for downloading new apps or games!',
      hint: 'Kid Clicks Download Alone ➔ Wait · Kid + Parent Permission ➔ Safe to Install!',
      rules: [
        { id: 'r1', ifLabel: 'IF Strange App Pop-Up 🦠',        ifIcon: 'AlertTriangle', thenLabel: 'Do Not Download 🛑',          thenIcon: 'Lock' },
        { id: 'r2', ifLabel: 'IF Parent Checks & Approves 👨‍👩‍👧', ifIcon: 'ShieldCheck',   thenLabel: 'Safe to Install & Play ✅',   thenIcon: 'DoorOpen' }
      ]
    }
  },

  // ══════════════════════════════════════════════════════════════════════
  // LEVEL 12: CARING FOR PLANTS, PETS & GRADUATION
  // ══════════════════════════════════════════════════════════════════════

  "zone-23": {
    label: 'Growing Plants', color: '#0EA5E9', glow: 'rgba(14,165,233,0.22)',
    visual: {
      type: 'find',
      title: 'Home Garden Caretaker 🌱',
      instruction: 'Look at the plants on your balcony! Tap the 2 Droopy Yellow Plants that need water right now.',
      hint: 'Tap the 2 orange/yellow thirsty plants!',
      grid: [
        { id: 'p1', icon: 'Sprout', label: 'Happy Green Plant 🌱', color: '#16A34A', isTarget: false },
        { id: 'p2', icon: 'Sprout', label: 'Thirsty Plant 🥀',     color: '#D97706', isTarget: true },
        { id: 'p3', icon: 'Sprout', label: 'Happy Green Plant 🌱', color: '#16A34A', isTarget: false },
        { id: 'p4', icon: 'Sprout', label: 'Thirsty Plant 🥀',     color: '#D97706', isTarget: true }
      ],
      targetCount: 2
    },
    logic: {
      type: 'condition',
      title: 'Plant Care Rules 🪴',
      instruction: 'Connect the garden clues to the right plant-care action!',
      hint: 'Soil is Dry ➔ Give Water · Leaves Need Light ➔ Put by Sunny Window',
      rules: [
        { id: 'r1', ifLabel: 'IF Pot Soil Feels Dry 🏜️', ifIcon: 'Droplet', thenLabel: 'Give Fresh Water 🚿',      thenIcon: 'Droplets' },
        { id: 'r2', ifLabel: 'IF Plant Needs Energy 🌿', ifIcon: 'Sprout',  thenLabel: 'Place by Sunny Window ☀️', thenIcon: 'Sun' }
      ]
    }
  },

  "zone-24": {
    label: 'Kindness to Animals', color: '#EC4899', glow: 'rgba(236,72,153,0.22)',
    visual: {
      type: 'select',
      title: 'Grand Finale: Caring for Pets & Animals 🐾',
      instruction: 'You see a thirsty kitten or bird on a hot summer day! Pick the kindest, safest action.',
      items: [
        { id: 'chase', icon: 'Angry',  label: 'Chase and scare the animal away' },
        { id: 'care',  icon: 'Heart',  label: 'Put a bowl of clean water & tell an adult 🥣❤️' }
      ],
      requiredCount: 1,
      correctIds: ['care']
    },
    logic: {
      type: 'order',
      title: 'Grand Finale: The Smart Kid Formula 🏆',
      instruction: 'Put the 4 pillars of an EDU AI-QUEST Champion in order to unlock your Graduation Trophy!',
      hint: '1. Be Curious & Learn ➔ 2. Stay Safe Online ➔ 3. Use AI Wisely ➔ 4. Be Kind in Real Life!',
      targetOrder: ['learn', 'safe', 'ai', 'kind'],
      blocks: [
        { id: 'safe',  icon: 'ShieldCheck', label: '2. Stay Safe',    color: '#8B5CF6', bg: '#DDD6FE' },
        { id: 'learn', icon: 'BookOpen',    label: '1. Be Curious',   color: '#EC4899', bg: '#FBCFE8' },
        { id: 'kind',  icon: 'Heart',       label: '4. Be Kind! ❤️',  color: '#16A34A', bg: '#BBF7D0' },
        { id: 'ai',    icon: 'Cpu',         label: '3. Smart AI Use', color: '#D97706', bg: '#FDE68A' }
      ]
    }
  }
};

// Optional conversation starters for the AI Buddy hub, shown after a zone is finished.
// Written in the child's voice because the hub sends them as the child's first message.
export const BUDDY_STARTERS = {
  'zone-1':  'How does AI help me every day?',
  'zone-2':  'Why does keeping things organized help?',
  'zone-3':  'Help me plan my morning routine step by step',
  'zone-4':  'What should I do when I make a mistake while learning?',
  'zone-5':  'How can a smart camera help me explore nature?',
  'zone-6':  'What kind things can I say to a friend who feels sad?',
  'zone-7':  'Can you explain a school topic without giving me the answer?',
  'zone-8':  'How can I balance screen time and playing outside?',
  'zone-9':  'What are the rules for crossing the street safely?',
  'zone-10': 'What should I do when I feel sick?',
  'zone-11': 'Help me plan my afternoon with homework and play',
  'zone-12': 'How do I check if something I read is true?',
  'zone-13': 'How do I take good care of my tablet?',
  'zone-14': 'What should I do if I get lost in a mall?',
  'zone-15': 'How can I tell if something online is just a rumor?',
  'zone-16': 'Can we talk about what I learned so far?',
  'zone-17': 'How can I help keep my park clean?',
  'zone-18': 'How can I save water and electricity at home?',
  'zone-19': 'Why do apps keep showing me the next video?',
  'zone-20': 'Should I save my pocket money or spend it?',
  'zone-21': 'What should I do if a stranger messages me in a game?',
  'zone-22': 'How do I make a strong password?',
  'zone-23': 'What do plants need to grow?',
  'zone-24': 'How do I take care of a pet that looks sick?',
};
for (const [id, s] of Object.entries(BUDDY_STARTERS)) {
  if (ZONE_CURRICULUM[id]) ZONE_CURRICULUM[id].buddyStarter = s;
}

export const ZONES_LIST = [
  { id: 'zone-1',  order: 1,  label: 'Smart vs. Normal',    sublabel: 'Tech Around Me',       color: '#3B82F6', glow: 'rgba(59,130,246,0.28)', side: 'left' },
  { id: 'zone-2',  order: 2,  label: 'Clean & Organized',   sublabel: 'Desk & Data Habits',   color: '#8B5CF6', glow: 'rgba(139,92,246,0.28)', side: 'right' },
  { id: 'zone-3',  order: 3,  label: 'Morning Routine',     sublabel: 'Daily Algorithms',     color: '#0EA5E9', glow: 'rgba(14,165,233,0.28)', side: 'left' },
  { id: 'zone-4',  order: 4,  label: 'Practice & Draw',     sublabel: 'Training with AI',     color: '#EC4899', glow: 'rgba(236,72,153,0.28)', side: 'right' },
  { id: 'zone-5',  order: 5,  label: 'Sharp Observation',   sublabel: 'Smart Camera Lenses',  color: '#10B981', glow: 'rgba(16,185,129,0.28)', side: 'left' },
  { id: 'zone-6',  order: 6,  label: 'Kind Words Online',   sublabel: 'Polite Communication', color: '#06B6D4', glow: 'rgba(6,182,212,0.28)',  side: 'right' },
  { id: 'zone-7',  order: 7,  label: 'AI Study Buddy',      sublabel: 'Learn, Don\'t Cheat',  color: '#F59E0B', glow: 'rgba(245,158,11,0.28)', side: 'left' },
  { id: 'zone-8',  order: 8,  label: 'Screen-Time Balance', sublabel: 'Tech vs. Outdoor Play',color: '#EF4444', glow: 'rgba(239,68,68,0.28)',  side: 'right' },
  { id: 'zone-9',  order: 9,  label: 'Road & Street Safety',sublabel: 'Traffic & Home Rules', color: '#6366F1', glow: 'rgba(99,102,241,0.28)', side: 'left' },
  { id: 'zone-10', order: 10, label: 'Body & First-Aid',    sublabel: 'Health & Nutrition',   color: '#14B8A6', glow: 'rgba(20,184,166,0.28)', side: 'right' },
  { id: 'zone-11', order: 11, label: 'Balance My Day',      sublabel: 'Time Management',      color: '#3B82F6', glow: 'rgba(59,130,246,0.28)', side: 'left' },
  { id: 'zone-12', order: 12, label: 'Human Superpowers',   sublabel: 'Fact-Checking Books',  color: '#8B5CF6', glow: 'rgba(139,92,246,0.28)', side: 'right' },
  { id: 'zone-13', order: 13, label: 'Inside My Tablet',    sublabel: 'Apps vs. Hardware',    color: '#0EA5E9', glow: 'rgba(14,165,233,0.28)', side: 'left' },
  { id: 'zone-14', order: 14, label: 'Maps & Directions',   sublabel: 'Staying Safe Outside', color: '#EC4899', glow: 'rgba(236,72,153,0.28)', side: 'right' },
  { id: 'zone-15', order: 15, label: 'Fact vs. Rumor',      sublabel: 'Critical Thinking',    color: '#10B981', glow: 'rgba(16,185,129,0.28)', side: 'left' },
  { id: 'zone-16', order: 16, label: 'Smart Researcher',    sublabel: 'Mid-Journey Quiz',     color: '#06B6D4', glow: 'rgba(6,182,212,0.28)',  side: 'right' },
  { id: 'zone-17', order: 17, label: 'Zero-Waste Home',     sublabel: 'Recycling & Compost',  color: '#F59E0B', glow: 'rgba(245,158,11,0.28)', side: 'left' },
  { id: 'zone-18', order: 18, label: 'Energy & Water Saver',sublabel: 'Smart Home Habits',    color: '#EF4444', glow: 'rgba(239,68,68,0.28)',  side: 'right' },
  { id: 'zone-19', order: 19, label: 'How Apps Hook Us',    sublabel: 'Outsmart Algorithms',  color: '#6366F1', glow: 'rgba(99,102,241,0.28)', side: 'left' },
  { id: 'zone-20', order: 20, label: 'Needs vs. Wants',     sublabel: 'Smart Pocket Money',   color: '#14B8A6', glow: 'rgba(20,184,166,0.28)', side: 'right' },
  { id: 'zone-21', order: 21, label: 'Game Scam Detector',  sublabel: 'Avoid Online Traps',   color: '#3B82F6', glow: 'rgba(59,130,246,0.28)', side: 'left' },
  { id: 'zone-22', order: 22, label: 'Password & Privacy',  sublabel: 'Protect Your Secrets', color: '#8B5CF6', glow: 'rgba(139,92,246,0.28)', side: 'right' },
  { id: 'zone-23', order: 23, label: 'Growing Plants',      sublabel: 'Nature & Gardening',   color: '#0EA5E9', glow: 'rgba(14,165,243,0.28)', side: 'left' },
  { id: 'zone-24', order: 24, label: 'Kindness to Animals', sublabel: 'Grand Finale',         color: '#EC4899', glow: 'rgba(236,72,153,0.28)', side: 'right' },
];

export const zoneComplete = (id, done) => TASK_TYPES.every(t => done.includes(`${id}_${t.id}`));
export const zoneUnlocked = (zone, done) => {
  if (zone.order === 1) return true;
  const prev = ZONES_LIST.find(z => z.order === zone.order - 1);
  return zoneComplete(prev.id, done);
};