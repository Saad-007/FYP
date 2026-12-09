/**
 * src/data/kids/zoneData.js
 * Edu-AIQuest: 24-Zone Real-World Life & AI Curriculum for Kids (Ages 5-12)
 *
 * Design rules used for every task:
 *  - Short instructions, simple words.
 *  - Hints NUDGE, they never give the answer away.
 *  - No spoilers in labels or colours (no "1. Wake Up", no green-vs-grey targets).
 *  - Wrong options are believable, so the child has to think.
 *  - Every task has `why`: a one/two-sentence explanation to show after success.
 */

export const XP_MAP = { visual: 100, logic: 125 };
export const ZONE_XP = 225;
export const XP_PER_LEVEL = 500;

export const TASK_TYPES = [
  { id: 'visual', label: 'Visual Task', icon: 'Paintbrush', color: '#EC4899', bg: '#FDF2F8', xp: 100, desc: 'Draw, Sort & Spot' },
  { id: 'logic',  label: 'Logic Task',  icon: 'Puzzle',     color: '#10B981', bg: '#F0FDF4', xp: 125, desc: 'Real-Life Logic Puzzle' },
];

// ── small helpers (keep the data below readable) ─────────────────────────────
const P = {
  good:   { color: '#DCFCE7', iconColor: '#16A34A' },
  bad:    { color: '#FEE2E2', iconColor: '#DC2626' },
  blue:   { color: '#DBEAFE', iconColor: '#2563EB' },
  pink:   { color: '#FCE7F3', iconColor: '#DB2777' },
  amber:  { color: '#FEF3C7', iconColor: '#D97706' },
  gray:   { color: '#F3F4F6', iconColor: '#4B5563' },
  purple: { color: '#EDE9FE', iconColor: '#7C3AED' },
};
const it   = (id, icon, label, type, p) => ({ id, icon, label, type, ...P[p] });          // sort item
const BL   = {
  blue:   { color: '#2563EB', bg: '#BFDBFE' }, amber: { color: '#D97706', bg: '#FDE68A' },
  green:  { color: '#16A34A', bg: '#BBF7D0' }, purple:{ color: '#7C3AED', bg: '#DDD6FE' },
  pink:   { color: '#DB2777', bg: '#FBCFE8' }, sky:   { color: '#0EA5E9', bg: '#BAE6FD' },
};
const blk  = (id, icon, label, p) => ({ id, icon, label, ...BL[p] });                    // order block
const cell = (id, icon, label, isTarget, color) => ({ id, icon, label, isTarget, color }); // find cell (same colour for all!)
const opt  = (id, icon, label) => ({ id, icon, label });                                   // select option
const pair = (id, li, ll, ri, rl) => ({ id, leftIcon: li, leftLabel: ll, rightIcon: ri, rightLabel: rl });
const rule = (id, ii, il, ti, tl) => ({ id, ifIcon: ii, ifLabel: il, thenIcon: ti, thenLabel: tl });
const bin  = (id, label, activeBg, borderColor) => ({ id, label, activeBg, borderColor });

const BINS_GOOD_BAD = (g, b) => [bin('good', g, '#DCFCE7', '#16A34A'), bin('bad', b, '#FEE2E2', '#DC2626')];

export const ZONE_CURRICULUM = {

  // ══════════ LEVEL 1: SMART TECH IN MY DAILY LIFE ══════════

  'zone-1': {
    visual: {
      type: 'sort', title: 'Smart AI or Normal? 🧠',
      instruction: 'Some things learn and make guesses (AI). Others just do one job. Sort them!',
      hint: 'AI learns from examples. Does the thing do that?',
      why: 'AI learns from lots of examples and makes smart guesses. A pencil or a bike only does what you make it do.',
      bins: [bin('smart', 'USES AI 🧠', '#E0E7FF', '#4F46E5'), bin('basic', 'NO AI ✏️', '#F3F4F6', '#9CA3AF')],
      items: [
        it('voice', 'Bot', 'Voice assistant', 'smart', 'blue'),
        it('rec', 'Tv', 'App that suggests videos', 'smart', 'blue'),
        it('face', 'ScanFace', 'Phone that opens with your face', 'smart', 'blue'),
        it('pencil', 'PenTool', 'Wooden pencil', 'basic', 'gray'),
        it('bike', 'Bike', 'Bicycle', 'basic', 'gray'),
        it('book', 'BookOpen', 'Paper book', 'basic', 'gray'),
      ],
    },
    logic: {
      type: 'match', title: 'What Do the Parts Do? 🔗',
      instruction: 'Match each part of a tablet to its job.',
      hint: 'Which part do you talk into?',
      why: 'These parts work like eyes, ears and a mouth. AI uses what they collect to help you.',
      pairs: [
        pair('p1', 'Camera', 'Camera 📷', 'ScanFace', 'Takes photos and sees faces'),
        pair('p2', 'Mic', 'Microphone 🎤', 'MessageCircle', 'Hears your voice'),
        pair('p3', 'Volume2', 'Speaker 🔊', 'Music', 'Plays music and sounds'),
      ],
    },
  },

  'zone-2': {
    visual: {
      type: 'sort', title: 'Tidy Up My Room! 🎒',
      instruction: 'Put each thing where it belongs.',
      hint: 'Where would you look for it tomorrow?',
      why: 'Putting things in the right place saves time. AI also works better when its information is sorted neatly.',
      bins: [bin('school', 'SCHOOL BAG 🎒', '#EFF6FF', '#2563EB'), bin('toybox', 'TOY BOX 🧸', '#FCE7F3', '#DB2777'), bin('laundry', 'LAUNDRY 👕', '#FEF3C7', '#D97706')],
      items: [
        it('b1', 'BookOpen', 'Math book', 'school', 'blue'), it('b2', 'Pen', 'Pencil case', 'school', 'blue'),
        it('t1', 'Gamepad2', 'Toy car', 'toybox', 'pink'), it('t2', 'Puzzle', 'Building blocks', 'toybox', 'pink'),
        it('c1', 'Shirt', 'Dirty shirt', 'laundry', 'amber'), it('c2', 'Footprints', 'Muddy socks', 'laundry', 'amber'),
      ],
    },
    logic: {
      type: 'find', title: 'Oops! Wrong Things in My Bag 🔍',
      instruction: 'Two things in this school bag do not belong at school. Tap them!',
      hint: 'Think about which room these things belong in.',
      why: 'Spotting what does not belong is how we clean up information, for kids and for AI.',
      targetCount: 2,
      grid: [
        cell('s1', 'Book', 'Notebook 📓', false, '#7C3AED'), cell('w1', 'Utensils', 'Soup spoon 🥄', true, '#7C3AED'),
        cell('s2', 'PenTool', 'Color pencils', false, '#7C3AED'), cell('s3', 'Ruler', 'Ruler 📏', false, '#7C3AED'),
        cell('w2', 'Flame', 'Hot frying pan 🍳', true, '#7C3AED'), cell('s4', 'Eraser', 'Eraser', false, '#7C3AED'),
      ],
    },
  },

  // ══════════ LEVEL 2: STEP-BY-STEP ROUTINES & PRACTICE ══════════

  'zone-3': {
    visual: {
      type: 'select', title: 'Pack a Brain-Power Lunchbox 🥪',
      instruction: 'Pick the 3 foods that give you steady energy for school.',
      hint: 'Some snacks give a quick rush, then you feel tired.',
      why: 'Fruit, water and proper food give energy that lasts. Sugary snacks give a quick boost and then a crash.',
      requiredCount: 3, correctIds: ['sandwich', 'apple', 'water'],
      items: [
        opt('sandwich', 'Sandwich', 'Egg sandwich 🥪'), opt('apple', 'Apple', 'Fresh apple 🍎'), opt('water', 'Droplets', 'Water bottle 💧'),
        opt('juice', 'CupSoda', 'Sweet fizzy drink 🥤'), opt('candy', 'Candy', 'Bag of candy 🍬'), opt('chips', 'Cookie', 'Big pack of chips 🍟'),
      ],
    },
    logic: {
      type: 'order', title: 'My Morning Algorithm ⏰',
      instruction: 'An algorithm is steps in the right order. Put your morning in order!',
      hint: 'What has to happen before the next step can start?',
      why: 'A list of steps in the right order is called an algorithm. Computers follow algorithms all day long.',
      targetOrder: ['wake', 'brush', 'eat', 'school'],
      blocks: [
        blk('eat', 'Apple', 'Eat breakfast', 'amber'), blk('school', 'GraduationCap', 'Go to school', 'green'),
        blk('wake', 'Sun', 'Wake up', 'sky'), blk('brush', 'Sparkles', 'Brush teeth', 'purple'),
      ],
    },
  },

  'zone-4': {
    visual: {
      type: 'draw', title: 'Train the AI by Practising ✏️',
      instruction: 'Draw the shape. The AI will guess what it is. Every try is practice!',
      hint: 'Draw big and clear. If the AI is wrong, try again.',
      why: 'AI gets better with practice too. The more examples it sees, the better its guesses.',
      targetDrawings: [{ id: 'circle', name: 'Circle', emoji: '⭕' }, { id: 'box', name: 'Box', emoji: '⬛' }],
    },
    logic: {
      type: 'select', title: 'Getting Better at Hard Things 💪',
      instruction: 'You keep getting a drawing wrong. What helps the most?',
      hint: 'Think about how you learned to ride a bike.',
      why: 'Mistakes are how we learn. Small practice every day beats one huge try. AI learns the same way.',
      requiredCount: 1, correctIds: ['daily'],
      items: [
        opt('daily', 'RefreshCw', 'Practise a little every day and learn from mistakes'),
        opt('once', 'Clock', 'Try once for a long time, then never again'),
        opt('quit', 'Frown', 'Stop, because it is too hard'),
        opt('watch', 'Eye', 'Only watch others do it'),
      ],
    },
  },

  // ══════════ LEVEL 3: SMART CAMERAS & KIND COMMUNICATION ══════════

  'zone-5': {
    visual: {
      type: 'find', title: 'Find My Homework Things! 🔍',
      instruction: 'You are late! Find the 2 things you need for homework.',
      hint: 'Look carefully. Some things are for relaxing, not for homework.',
      why: 'Looking carefully is a skill. A computer camera does the same: it finds things inside pictures.',
      targetCount: 2,
      grid: [
        cell('tv', 'Tv', 'Television', false, '#0F766E'), cell('book', 'BookOpen', 'Homework book 📘', true, '#0F766E'),
        cell('lamp', 'Lamp', 'Table lamp', false, '#0F766E'), cell('case', 'PenTool', 'Pencil case ✏️', true, '#0F766E'),
        cell('sofa', 'Armchair', 'Sofa', false, '#0F766E'), cell('cup', 'Coffee', 'Tea cup', false, '#0F766E'),
      ],
    },
    logic: {
      type: 'match', title: 'What Can a Smart Camera Do? 📷',
      instruction: 'Match what the camera sees to how it can help.',
      hint: 'Think about who or what is in each picture.',
      why: 'Computer vision lets machines understand pictures. They still need lots of examples to learn.',
      pairs: [
        pair('p1', 'Sprout', 'A plant in the park 🌿', 'Search', 'App tells you its name'),
        pair('p2', 'Globe', 'A sign in another language 🪧', 'MessageCircle', 'App translates the words'),
        pair('p3', 'ScanFace', 'Your face 🙂', 'Lock', 'Phone unlocks for you'),
      ],
    },
  },

  'zone-6': {
    visual: {
      type: 'sort', title: 'Kind or Unkind Messages? 💬',
      instruction: 'Words online can make people happy or sad. Sort these messages.',
      hint: 'How would you feel if someone sent it to you?',
      why: 'Words stay online for a long time. Kind words help people feel safe and included.',
      bins: BINS_GOOD_BAD('KIND 😊', 'UNKIND 🚫'),
      items: [
        it('k1', 'Heart', 'Nice try, you can do it!', 'good', 'good'), it('u1', 'ThumbsDown', 'You are so bad at this', 'bad', 'bad'),
        it('k2', 'Smile', 'Can I play too?', 'good', 'good'), it('u2', 'Angry', 'Nobody wants you here', 'bad', 'bad'),
        it('k3', 'Sparkles', 'Thanks for helping me!', 'good', 'good'), it('u3', 'Frown', 'Send this mean joke to everyone', 'bad', 'bad'),
      ],
    },
    logic: {
      type: 'select', title: 'A Mean Comment in the Group Chat 🤝',
      instruction: 'Someone writes a mean comment about your classmate. What is the best thing to do?',
      hint: 'Think about helping the classmate AND getting help.',
      why: 'You do not have to fight back. Being kind to the person and telling a trusted grown-up is brave.',
      requiredCount: 1, correctIds: ['kind'],
      items: [
        opt('join', 'Angry', 'Join in so nobody laughs at me'),
        opt('ignore', 'EyeOff', 'Say nothing and look away'),
        opt('kind', 'Heart', 'Send my classmate a kind message and tell a trusted grown-up'),
        opt('meaner', 'ThumbsDown', 'Write an even meaner reply'),
      ],
    },
  },

  // ══════════ LEVEL 4: AI HELPER & SCREEN-TIME BALANCE ══════════

  'zone-7': {
    visual: {
      type: 'sort', title: 'Learning or Copying? 📚',
      instruction: 'Some ways of using AI help your brain grow. Others do the work for you. Sort them!',
      hint: 'Who does the thinking: you or the AI?',
      why: 'AI is great for explaining and quizzing you. If it does all the thinking, your brain does not grow.',
      bins: [bin('learn', 'I LEARN 🧠', '#DCFCE7', '#16A34A'), bin('copy', 'AI DOES IT FOR ME 🚫', '#FEE2E2', '#DC2626')],
      items: [
        it('a1', 'HelpCircle', 'Ask AI to explain a topic', 'learn', 'good'), it('a2', 'Lightbulb', 'Ask AI for a hint', 'learn', 'good'),
        it('a3', 'CheckCircle2', 'Try first, then check my answer', 'learn', 'good'), it('b1', 'Copy', 'Copy the answer without reading', 'copy', 'bad'),
        it('b2', 'FileText', 'Hand in a story AI wrote', 'copy', 'bad'), it('b3', 'Bot', 'Ask AI to do the whole homework', 'copy', 'bad'),
      ],
    },
    logic: {
      type: 'select', title: 'Ask a Smart Question 💡',
      instruction: 'You do not understand fractions. Which question to your AI tutor will help you learn the most?',
      hint: 'A good question says what you need and how you want to learn.',
      why: 'A clear question gets a better answer. Asking AI to teach you beats asking it to do your work.',
      requiredCount: 1, correctIds: ['good'],
      items: [
        opt('do', 'Bot', 'Do my fractions homework'),
        opt('good', 'Sparkles', 'Explain fractions with pizza slices, then give me 2 practice questions'),
        opt('word', 'HelpCircle', 'Fractions'),
        opt('write', 'FileText', 'Write 200 words about fractions for me'),
      ],
    },
  },

  'zone-8': {
    visual: {
      type: 'sort', title: 'Healthy or Unhealthy Screen Habits ⚖️',
      instruction: 'Screens are fun, but balance matters. Sort these habits.',
      hint: 'Think about your eyes, your sleep and your friends.',
      why: 'Screens are fine in a balanced day. Too much, or too late at night, hurts sleep and eyes.',
      bins: BINS_GOOD_BAD('HEALTHY ✅', 'UNHEALTHY ❌'),
      items: [
        it('g1', 'Bike', 'Playing outside after screen time', 'good', 'good'), it('b1', 'Smartphone', 'Phone in bed at 1 AM', 'bad', 'bad'),
        it('g2', 'BookOpen', 'Reading before sleep', 'good', 'good'), it('b2', 'Tv', 'Watching without a break for hours', 'bad', 'bad'),
        it('g3', 'Clock', 'Using a timer for game time', 'good', 'good'), it('b3', 'Gamepad2', 'Skipping dinner to keep playing', 'bad', 'bad'),
      ],
    },
    logic: {
      type: 'select', title: 'Rest Your Eyes 👀',
      instruction: 'Eyes get tired when you look at a screen. When should you rest them?',
      hint: 'Rest before your eyes start to hurt.',
      why: 'Eye doctors suggest the 20-20-20 rule: every 20 minutes, look at something far away for 20 seconds.',
      requiredCount: 1, correctIds: ['often'],
      items: [
        opt('often', 'Eye', 'Often: every 20 minutes, look far away for a moment'),
        opt('hurt', 'Frown', 'Only when my eyes hurt a lot'),
        opt('never', 'Smartphone', 'Never. Eyes do not get tired'),
        opt('bed', 'Moon', 'Once a day, before bed'),
      ],
    },
  },

  // ══════════ LEVEL 5: ROAD SAFETY & HEALTHY BODY ══════════

  'zone-9': {
    visual: {
      type: 'find', title: 'Stay Safe Near the Road 🚦',
      instruction: 'Find the 2 things that keep you safe near roads.',
      hint: 'Look for things that protect you or show a safe place to cross.',
      why: 'A helmet protects your head, and a zebra crossing is the safest place to cross.',
      targetCount: 2,
      grid: [
        cell('helmet', 'ShieldCheck', 'Bike helmet 🪖', true, '#4F46E5'), cell('text', 'Smartphone', 'Texting while walking', false, '#4F46E5'),
        cell('zebra', 'Footprints', 'Zebra crossing 🚸', true, '#4F46E5'), cell('phones', 'Headphones', 'Loud headphones', false, '#4F46E5'),
        cell('run', 'Zap', 'Running between parked cars', false, '#4F46E5'), cell('hood', 'EyeOff', 'Hood pulled over eyes', false, '#4F46E5'),
      ],
    },
    logic: {
      type: 'condition', title: 'What Do I Do? 🚦',
      instruction: 'Connect each street situation to the safe action.',
      hint: 'Safe means stopping first and looking first.',
      why: 'Stop, look, listen, and only go when it is safe. Never run after something into the road.',
      rules: [
        rule('r1', 'Circle', 'Red light for cars... and for me 🔴', 'Hand', 'Stop and wait on the sidewalk'),
        rule('r2', 'Footprints', 'Green walking sign 🟢', 'Eye', 'Look both ways, then cross'),
        rule('r3', 'Circle', 'My ball rolls into the road ⚽', 'Users', 'Do not chase it. Ask a grown-up'),
      ],
    },
  },

  'zone-10': {
    visual: {
      type: 'find', title: 'First-Aid Helper 🩹',
      instruction: 'Your friend scraped their knee. Find the 2 things that help.',
      hint: 'First clean it, then cover it.',
      why: 'Clean the scrape with clean water, cover it with a plaster, and always tell a grown-up.',
      targetCount: 2,
      grid: [
        cell('plaster', 'HeartPulse', 'Plaster / bandage 🩹', true, '#0F766E'), cell('game', 'Gamepad2', 'Video game', false, '#0F766E'),
        cell('water', 'Droplets', 'Clean water 💧', true, '#0F766E'), cell('pizza', 'Pizza', 'Pizza slice', false, '#0F766E'),
        cell('ball', 'Trophy', 'Football', false, '#0F766E'), cell('sweet', 'Candy', 'Sweets', false, '#0F766E'),
      ],
    },
    logic: {
      type: 'condition', title: 'Listen to My Body 🩺',
      instruction: 'Connect each body signal to the best action.',
      hint: 'Some signals mean: tell an adult now.',
      why: 'Your body sends signals. Listen to them and tell a trusted grown-up when something feels wrong.',
      rules: [
        rule('r1', 'HeartPulse', 'I feel sick or dizzy 🤒', 'Users', 'Tell a grown-up right away'),
        rule('r2', 'Sun', 'It is hot and I am thirsty 🥵', 'Droplets', 'Drink water'),
        rule('r3', 'Moon', 'I keep yawning at night 😴', 'Home', 'Go to bed. Kids need lots of sleep'),
      ],
    },
  },

  // ══════════ LEVEL 6: TIME MANAGEMENT & TEAMWORK ══════════

  'zone-11': {
    visual: {
      type: 'select', title: 'Never Lose My Project! 💾',
      instruction: 'You made a great drawing on the computer. Pick the 3 ways to keep it safe.',
      hint: 'Safe means saved, and saved in more than one place.',
      why: 'Saving often, and in more than one place, means you never lose your work.',
      requiredCount: 3, correctIds: ['save', 'folder', 'cloud'],
      items: [
        opt('save', 'Save', 'Click Save often 💾'), opt('folder', 'FolderCheck', 'Put it in my school folder 📁'), opt('cloud', 'Cloud', 'Also back it up online ☁️'),
        opt('close', 'X', 'Close it without saving'), opt('delete', 'Trash2', 'Delete the file to make space'), opt('guess', 'HelpCircle', 'Hope the computer remembers'),
      ],
    },
    logic: {
      type: 'sort', title: 'A Balanced Afternoon ⚖️',
      instruction: 'A good day has time to study, play and rest. Sort the activities.',
      hint: 'Which activities wake the body? Which calm it down?',
      why: 'A balanced day keeps your brain and body happy. Planning ahead makes mornings less stressful.',
      bins: [bin('study', 'STUDY 📚', '#DBEAFE', '#2563EB'), bin('play', 'PLAY ⚽', '#DCFCE7', '#16A34A'), bin('rest', 'REST & FAMILY 😴', '#FEF9C3', '#CA8A04')],
      items: [
        it('s1', 'Calculator', 'Math homework', 'study', 'blue'), it('s2', 'BookOpen', 'Reading a book', 'study', 'blue'),
        it('p1', 'Trophy', 'Football with friends', 'play', 'good'), it('p2', 'Puzzle', 'Building with blocks', 'play', 'good'),
        it('r1', 'Moon', 'Sleeping early', 'rest', 'amber'), it('r2', 'Heart', 'Dinner with family', 'rest', 'amber'),
      ],
    },
  },

  'zone-12': {
    visual: {
      type: 'sort', title: 'Human Superpowers vs. Computer Skills 🌟',
      instruction: 'People and computers are good at different things. Sort them!',
      hint: 'Computers are fast. People feel and imagine.',
      why: 'Computers are fast at maths and searching. Only people care about friends and invent new ideas with feelings.',
      bins: [bin('human', 'HUMAN SUPERPOWER ❤️', '#F5F3FF', '#7C3AED'), bin('robot', 'COMPUTER SKILL 🤖', '#EFF6FF', '#2563EB')],
      items: [
        it('h1', 'Heart', 'Caring about a sad friend', 'human', 'purple'), it('h2', 'Sparkles', 'Dreaming up a brand-new game', 'human', 'purple'),
        it('h3', 'Smile', 'Being brave and kind', 'human', 'purple'), it('r1', 'Calculator', 'Adding huge numbers fast', 'robot', 'blue'),
        it('r2', 'Search', 'Searching a million pages in a second', 'robot', 'blue'), it('r3', 'Clock', 'Working without getting tired', 'robot', 'blue'),
      ],
    },
    logic: {
      type: 'match', title: 'Where Should I Check? 📚',
      instruction: 'Match each question to the most trustworthy place to find the answer.',
      hint: 'AI can be wrong. A trusted source or a real expert is safer.',
      why: 'AI sometimes makes mistakes and sounds sure. For important things, check a trusted book, teacher or expert.',
      pairs: [
        pair('p1', 'HelpCircle', 'What does a word mean? 📖', 'BookOpen', 'Dictionary'),
        pair('p2', 'HelpCircle', 'How big is Jupiter? 🪐', 'FlaskConical', 'Science book'),
        pair('p3', 'HelpCircle', 'My tooth really hurts 🦷', 'Stethoscope', 'A real dentist'),
        pair('p4', 'HelpCircle', 'Is this strange online claim true? 🤨', 'GraduationCap', 'Ask a teacher and check trusted sources'),
      ],
    },
  },

  // ══════════ LEVEL 7: HOW MY GADGETS WORK & SAFETY OUTSIDE ══════════

  'zone-13': {
    visual: {
      type: 'sort', title: 'Apps or Parts? 💻',
      instruction: 'Parts you can touch are HARDWARE. Programs inside are SOFTWARE.',
      hint: 'Can you hold it in your hand?',
      why: 'Hardware is the body of a device. Software is the instructions that tell it what to do.',
      bins: [bin('software', 'SOFTWARE (APPS) 📱', '#DBEAFE', '#2563EB'), bin('hardware', 'HARDWARE (PARTS) ⌨️', '#F3F4F6', '#6B7280')],
      items: [
        it('s1', 'Gamepad2', 'Drawing app', 'software', 'blue'), it('s2', 'Globe', 'Web browser', 'software', 'blue'),
        it('s3', 'Bot', 'Voice assistant program', 'software', 'blue'), it('h1', 'Monitor', 'Touch screen', 'hardware', 'gray'),
        it('h2', 'Headphones', 'Headphones', 'hardware', 'gray'), it('h3', 'BatteryFull', 'Battery', 'hardware', 'gray'),
      ],
    },
    logic: {
      type: 'order', title: 'My Tablet Will Not Turn On ⚡',
      instruction: 'The battery is empty. Put the steps in the right order.',
      hint: 'A tablet needs energy before it can start.',
      why: 'Fixing problems step by step is called troubleshooting. Start with the simplest cause.',
      targetOrder: ['plug', 'wait', 'power', 'app'],
      blocks: [
        blk('power', 'Power', 'Press the power button', 'sky'), blk('app', 'BookOpen', 'Open my study app', 'purple'),
        blk('plug', 'Zap', 'Plug in the charger', 'amber'), blk('wait', 'Clock', 'Wait a few minutes', 'green'),
      ],
    },
  },

  'zone-14': {
    visual: {
      type: 'sort', title: 'Lost in the Mall: Who Can Help? 🧭',
      instruction: 'You cannot find your family. Sort who is safe to ask and who to stay away from.',
      hint: 'Safe helpers wear a uniform or work behind a counter.',
      why: 'Safe helpers are workers in uniform, police, or a parent with children. Never go with someone who offers a ride, treats or a secret.',
      bins: [bin('safe', 'SAFE TO ASK 🙋', '#DCFCE7', '#16A34A'), bin('unsafe', 'DO NOT GO WITH 🚫', '#FEE2E2', '#DC2626')],
      items: [
        it('s1', 'ShieldCheck', 'Security guard in uniform', 'safe', 'good'), it('s2', 'Users', 'Worker at a shop counter', 'safe', 'good'),
        it('s3', 'Heart', 'A parent with children', 'safe', 'good'), it('u1', 'Candy', 'Stranger offering sweets to follow', 'unsafe', 'bad'),
        it('u2', 'Car', 'Stranger offering a ride', 'unsafe', 'bad'), it('u3', 'Lock', 'Someone who says "keep this a secret"', 'unsafe', 'bad'),
      ],
    },
    logic: {
      type: 'select', title: 'What Is My First Step? 🧭',
      instruction: 'You cannot see your family in a busy mall. What do you do first?',
      hint: 'Staying calm and staying in a safe place comes first.',
      why: 'Stay calm, stay inside, and ask a worker in uniform. Try to learn your parent\'s phone number by heart.',
      requiredCount: 1, correctIds: ['calm'],
      items: [
        opt('calm', 'ShieldCheck', 'Stay calm, stay inside, and ask a worker in uniform for help'),
        opt('run', 'Footprints', 'Run outside to look for them'),
        opt('leave', 'Car', 'Go with a friendly stranger who offers to help'),
        opt('hide', 'EyeOff', 'Hide in a corner and wait'),
      ],
    },
  },

  // ══════════ LEVEL 8: CURIOSITY & CRITICAL THINKING ══════════

  'zone-15': {
    visual: {
      type: 'sort', title: 'Fact or Rumor? 🕵️',
      instruction: 'Some things are checked facts. Some are rumors. Sort them!',
      hint: 'Could you check it in a trusted book or with a teacher?',
      why: 'A fact can be checked. A rumor spreads without proof. Smart kids ask: "Where is the proof?"',
      bins: [bin('fact', 'CHECKED FACT ✅', '#DCFCE7', '#16A34A'), bin('rumor', 'RUMOR 🤨', '#FEE2E2', '#DC2626')],
      items: [
        it('f1', 'Sun', 'The Earth goes around the Sun', 'fact', 'good'), it('f2', 'Sprout', 'Plants need light to grow', 'fact', 'good'),
        it('f3', 'Droplets', 'Water boils when it gets very hot', 'fact', 'good'), it('r1', 'Zap', 'Eating chalk lets you fly', 'rumor', 'bad'),
        it('r2', 'Gift', '"Share this to win a free tablet"', 'rumor', 'bad'), it('r3', 'AlertTriangle', 'A shocking video with no source', 'rumor', 'bad'),
      ],
    },
    logic: {
      type: 'condition', title: 'Fact-Checker Brain 🧠',
      instruction: 'Connect each message you see to the smartest action.',
      hint: 'Ask: who said it, and can it be checked?',
      why: 'Check before you believe or share. Chain messages and shocking claims are often not true.',
      rules: [
        rule('r1', 'AlertTriangle', 'A shocking claim with no source 🛸', 'Search', 'Check a trusted source first'),
        rule('r2', 'BookOpen', 'A lesson from my teacher or school book 📚', 'CheckCircle2', 'Learn it and share it'),
        rule('r3', 'MessageCircle', '"Forward this to 10 friends or bad luck!" 📨', 'X', 'Do not forward it'),
      ],
    },
  },

  'zone-16': {
    visual: {
      type: 'select', title: 'Great Research Habits 🔬',
      instruction: 'Halfway there! Pick the 3 habits of a smart researcher.',
      hint: 'A good researcher asks, checks, and uses their own words.',
      why: 'Good research means asking a question, using trusted sources, and writing in your own words.',
      requiredCount: 3, correctIds: ['ask', 'trusted', 'own'],
      items: [
        opt('ask', 'HelpCircle', 'Start with a clear question'), opt('trusted', 'BookOpen', 'Read trusted books and websites'),
        opt('own', 'PenTool', 'Write in my own words'), opt('first', 'Search', 'Believe the first thing I see'),
        opt('paste', 'Copy', 'Copy and paste everything'), opt('guess', 'Dices', 'Guess the answer'),
      ],
    },
    logic: {
      type: 'order', title: 'A Great School Project 🔗',
      instruction: 'Put the steps of a school science project in the best order.',
      hint: 'You cannot write about something before you have learned it.',
      why: 'Question, research, write, share: scientists and students use the same steps.',
      targetOrder: ['question', 'read', 'write', 'present'],
      blocks: [
        blk('write', 'PenTool', 'Write it in my own words', 'pink'), blk('question', 'HelpCircle', 'Ask a question', 'blue'),
        blk('present', 'Award', 'Share my project', 'green'), blk('read', 'BookOpen', 'Read trusted sources', 'purple'),
      ],
    },
  },

  // ══════════ LEVEL 9: TAKING CARE OF HOME & PLANET ══════════

  'zone-17': {
    visual: {
      type: 'sort', title: 'Recycle, Compost or Trash? ♻️',
      instruction: 'Put each thing in the right bin.',
      hint: 'Can it be used again, will it rot into soil, or neither?',
      why: 'Recycling reuses materials, and compost turns food scraps into soil. Rules differ between places, so check yours.',
      bins: [bin('recycle', 'RECYCLE ♻️', '#DBEAFE', '#2563EB'), bin('compost', 'COMPOST 🌱', '#DCFCE7', '#16A34A'), bin('trash', 'TRASH 🗑️', '#F3F4F6', '#6B7280')],
      items: [
        it('r1', 'Package', 'Plastic bottle', 'recycle', 'blue'), it('r2', 'FileText', 'Old newspaper', 'recycle', 'blue'),
        it('c1', 'Banana', 'Banana peel', 'compost', 'good'), it('c2', 'Apple', 'Apple core', 'compost', 'good'),
        it('t1', 'Trash2', 'Used tissue', 'trash', 'gray'), it('t2', 'Candy', 'Chip packet', 'trash', 'gray'),
      ],
    },
    logic: {
      type: 'order', title: 'The Journey of a Bottle ♻️',
      instruction: 'Put the steps of recycling a plastic bottle in order.',
      hint: 'It cannot be melted before it is collected and cleaned.',
      why: 'Recycling turns old bottles into new things, so less waste ends up in nature.',
      targetOrder: ['bin', 'truck', 'sort', 'new'],
      blocks: [
        blk('sort', 'ScanSearch', 'Factory cleans and sorts it', 'amber'), blk('new', 'Sparkles', 'It becomes something new', 'green'),
        blk('bin', 'Trash2', 'I put it in the recycling bin', 'blue'), blk('truck', 'Truck', 'A truck collects it', 'purple'),
      ],
    },
  },

  'zone-18': {
    visual: {
      type: 'find', title: 'Energy and Water Wasters 💡💧',
      instruction: 'Before leaving home, find the 2 things that waste water or electricity.',
      hint: 'One is running, and one is on for nobody.',
      why: 'Small habits add up. Turning off taps and lights saves money and protects the planet.',
      targetCount: 2,
      grid: [
        cell('plant', 'Sprout', 'Indoor plant 🪴', false, '#B45309'), cell('tap', 'Droplets', 'Tap running into the sink 🚰', true, '#B45309'),
        cell('book', 'Book', 'Closed book 📕', false, '#B45309'), cell('chair', 'Armchair', 'Tidy chair 🪑', false, '#B45309'),
        cell('light', 'Lightbulb', 'Light on in an empty room 💡', true, '#B45309'), cell('clock', 'Clock', 'Wall clock 🕒', false, '#B45309'),
      ],
    },
    logic: {
      type: 'condition', title: 'Smart Home Habits 🏠',
      instruction: 'Connect each situation to the habit that saves energy or water.',
      hint: 'Ask: is anybody using it right now?',
      why: 'Using only what you need saves energy and water for everyone.',
      rules: [
        rule('r1', 'DoorOpen', 'Nobody is in the room 🚪', 'Power', 'Switch the lights and fan off'),
        rule('r2', 'Sun', 'It is a bright, sunny day ☀️', 'Sparkles', 'Open the curtains and use daylight'),
        rule('r3', 'Droplets', 'I am brushing my teeth 🪥', 'Hand', 'Turn the tap off while I brush'),
      ],
    },
  },

  // ══════════ LEVEL 10: APPS, ALGORITHMS & MONEY SMART ══════════

  'zone-19': {
    visual: {
      type: 'sort', title: 'Brain Builder or Time Waster? 📺',
      instruction: 'Apps want you to keep watching. Sort what is worth your time.',
      hint: 'After watching, do you know or make something new?',
      why: 'Video apps use AI to pick what keeps you watching. YOU decide when to stop.',
      bins: [bin('build', 'BRAIN BUILDER 🧠', '#DCFCE7', '#16A34A'), bin('waste', 'TIME WASTER 🌀', '#FEE2E2', '#DC2626')],
      items: [
        it('b1', 'FlaskConical', 'Fun science experiment', 'build', 'good'), it('b2', 'Paintbrush', 'How to draw a dragon', 'build', 'good'),
        it('b3', 'Cpu', 'Learning to code a game', 'build', 'good'), it('w1', 'Repeat', 'Hours of random shorts', 'waste', 'bad'),
        it('w2', 'Tv', 'Letting the next video autoplay again and again', 'waste', 'bad'), it('w3', 'Flame', 'Clickbait pranks', 'waste', 'bad'),
      ],
    },
    logic: {
      type: 'match', title: 'What You Click Is What You Get 🔄',
      instruction: 'The app shows more of what you click. Match each click to what the feed fills with.',
      hint: 'The algorithm guesses: "You liked that, so you will like more of it."',
      why: 'A recommendation algorithm learns from your clicks. You can steer it, and you can set a timer to stop.',
      pairs: [
        pair('p1', 'Rocket', 'Watch space videos 🚀', 'Globe', 'More planets and rockets'),
        pair('p2', 'Paintbrush', 'Watch art and crafts 🎨', 'Sparkles', 'More drawing and DIY ideas'),
        pair('p3', 'Trophy', 'Watch football skills ⚽', 'Medal', 'More sports videos'),
      ],
    },
  },

  'zone-20': {
    visual: {
      type: 'select', title: 'Needs, Not Wants 🪙',
      instruction: 'Ads try to make you buy things. Pick the 3 real NEEDS.',
      hint: 'A need keeps you healthy, safe or learning.',
      why: 'Needs keep us healthy, safe and learning. Wants are nice, but they can wait.',
      requiredCount: 3, correctIds: ['food', 'home', 'books'],
      items: [
        opt('food', 'Apple', 'Healthy food and water 🍎'), opt('home', 'Home', 'A safe, warm home 🏠'), opt('books', 'BookOpen', 'School books and shoes 👟'),
        opt('skin', 'Sparkles', 'A $50 game skin 🎮'), opt('toy', 'ShoppingBag', 'A 10th toy robot 🤖'), opt('case', 'Smartphone', 'A new shiny phone case 📱'),
      ],
    },
    logic: {
      type: 'select', title: 'My Pocket Money Plan 🐷',
      instruction: 'You get $10 pocket money. Which plan is the smartest?',
      hint: 'A good plan has more than one part.',
      why: 'Saving some for a goal, spending a little and sharing a little builds smart money habits. Never spend real money inside games without a grown-up.',
      requiredCount: 1, correctIds: ['plan'],
      items: [
        opt('plan', 'Coins', 'Save some for a goal, spend a little, share a little'),
        opt('all', 'ShoppingBag', 'Spend it all today'),
        opt('gems', 'Gamepad2', 'Buy game gems with it'),
        opt('hide', 'Lock', 'Hide it and never use it'),
      ],
    },
  },

  // ══════════ LEVEL 11: ONLINE SAFETY & PRIVACY ══════════

  'zone-21': {
    visual: {
      type: 'find', title: 'Spot the Game Traps! 🎮🕵️',
      instruction: 'Scammers hide in games and chats. Tap the 2 traps.',
      hint: 'Scams offer things that sound too good, or ask for private things.',
      why: 'Free coins and requests for photos or passwords are classic traps. Block, do not click, and tell a grown-up.',
      targetCount: 2,
      grid: [
        cell('f1', 'Gift', '"FREE 10,000 coins!" link 🎁', true, '#2563EB'), cell('r1', 'Users', 'Invite from a school friend', false, '#2563EB'),
        cell('f2', 'Camera', 'Stranger asks for your photo 📸', true, '#2563EB'), cell('r2', 'BookOpen', 'Official school portal', false, '#2563EB'),
        cell('r3', 'ShieldCheck', 'Game update from the official store', false, '#2563EB'), cell('r4', 'Home', 'Parent-approved purchase', false, '#2563EB'),
      ],
    },
    logic: {
      type: 'condition', title: 'Online Safety Rules 🛡️',
      instruction: 'Connect each online situation to the safest action.',
      hint: 'When unsure: do not click, do not answer, tell a grown-up.',
      why: 'Never share private details with strangers, never click suspicious links, and always tell a trusted adult.',
      rules: [
        rule('r1', 'AlertTriangle', 'A stranger asks where you live ⚠️', 'ShieldAlert', 'Block them and tell a grown-up'),
        rule('r2', 'Gift', 'A pop-up says "You won free coins!" 🎁', 'X', 'Do not click. Close it'),
        rule('r3', 'Users', 'A real school friend invites you to play 🤝', 'Gamepad2', 'Fine to play together'),
      ],
    },
  },

  'zone-22': {
    visual: {
      type: 'sort', title: 'Private or OK to Share? 🔐',
      instruction: 'Online, some things must stay private. Sort them!',
      hint: 'Could a stranger use it to find or trick you?',
      why: 'Your address, phone number and passwords are private. Favorite colors and snacks are safe to share.',
      bins: [bin('private', 'KEEP PRIVATE 🔒', '#FEE2E2', '#DC2626'), bin('ok', 'OK TO SHARE 😊', '#DCFCE7', '#16A34A')],
      items: [
        it('p1', 'Home', 'My home address', 'private', 'bad'), it('p2', 'KeyRound', 'My password', 'private', 'bad'),
        it('p3', 'Smartphone', 'My phone number', 'private', 'bad'), it('o1', 'Palette', 'My favorite color', 'ok', 'good'),
        it('o2', 'Pizza', 'My favorite food', 'ok', 'good'), it('o3', 'Tv', 'My favorite cartoon', 'ok', 'good'),
      ],
    },
    logic: {
      type: 'select', title: 'Which Password Is Strongest? 🔑',
      instruction: 'Pick the password that is the hardest to guess.',
      hint: 'Long and unusual beats short and guessable.',
      why: 'Long passwords made of random words are hard to guess. Share passwords only with your parents.',
      requiredCount: 1, correctIds: ['long'],
      items: [
        opt('123', 'Lock', '123456'),
        opt('name', 'User', 'emma2015 (name and birth year)'),
        opt('long', 'KeyRound', 'BlueTiger-Eats-Pizza-77'),
        opt('qwerty', 'Keyboard', 'qwerty'),
      ],
    },
  },

  // ══════════ LEVEL 12: PLANTS, PETS & GRADUATION ══════════

  'zone-23': {
    visual: {
      type: 'select', title: 'What Do Plants Need? 🌱',
      instruction: 'Pick the 3 things a plant needs to grow.',
      hint: 'Think of what you would put in a flower pot.',
      why: 'Plants need sunlight, water and good soil. Fizzy drinks and darkness do not help them grow.',
      requiredCount: 3, correctIds: ['sun', 'water', 'soil'],
      items: [
        opt('sun', 'Sun', 'Sunlight ☀️'), opt('water', 'Droplets', 'Water 💧'), opt('soil', 'Mountain', 'Healthy soil 🌍'),
        opt('soda', 'CupSoda', 'Fizzy drink 🥤'), opt('dark', 'Moon', 'Total darkness 🌑'), opt('candy', 'Candy', 'Candy 🍬'),
      ],
    },
    logic: {
      type: 'condition', title: 'Plant Care Rules 🪴',
      instruction: 'Connect each clue to the right plant care.',
      hint: 'Look at what the plant is telling you.',
      why: 'Plants give clues. Dry soil means water, weak leaves need light, and rain already waters the garden.',
      rules: [
        rule('r1', 'Droplet', 'The soil feels dry 🏜️', 'Droplets', 'Give it some water'),
        rule('r2', 'Sprout', 'The plant is pale and leaning 🌿', 'Sun', 'Move it near a sunny window'),
        rule('r3', 'Cloud', 'It is already raining on the garden 🌧️', 'Hand', 'No need to water it'),
      ],
    },
  },

  'zone-24': {
    visual: {
      type: 'sort', title: 'Kind to Animals 🐾',
      instruction: 'Animals feel too. Sort the kind actions and the unkind ones.',
      hint: 'Would the animal feel safe and cared for?',
      why: 'Animals need food, water, safety and gentle hands. If an animal is hurt, tell an adult instead of handling it yourself.',
      bins: BINS_GOOD_BAD('KIND ❤️', 'NOT KIND 🚫'),
      items: [
        it('k1', 'Droplets', 'Fresh water for a thirsty bird', 'good', 'good'), it('k2', 'Users', 'Telling an adult about a hurt animal', 'good', 'good'),
        it('k3', 'Heart', 'Feeding a pet the right food', 'good', 'good'), it('u1', 'Angry', 'Pulling a cat\'s tail', 'bad', 'bad'),
        it('u2', 'Footprints', 'Chasing birds to scare them', 'bad', 'bad'), it('u3', 'Car', 'Leaving a dog in a hot car', 'bad', 'bad'),
      ],
    },
    logic: {
      type: 'match', title: 'Graduation: My Quest Superpowers 🎓',
      instruction: 'You made it! Match each superpower to what it means.',
      hint: 'Remember what you learned in the zones.',
      why: 'Be curious, stay safe, use AI wisely and be kind. You now know how to do all four!',
      pairs: [
        pair('p1', 'BookOpen', 'Be curious 🔍', 'HelpCircle', 'Ask questions and keep learning'),
        pair('p2', 'ShieldCheck', 'Stay safe online 🛡️', 'KeyRound', 'Keep passwords and private details secret'),
        pair('p3', 'Cpu', 'Use AI wisely 🤖', 'Lightbulb', 'Let it teach me, not do it for me'),
        pair('p4', 'Heart', 'Be kind ❤️', 'Users', 'Help people and animals'),
      ],
    },
  },
};

// Optional conversation starters for the AI Buddy hub (written in the child's voice).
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
  { id: 'zone-16', order: 16, label: 'Smart Researcher',    sublabel: 'Mid-Journey Quest',    color: '#06B6D4', glow: 'rgba(6,182,212,0.28)',  side: 'right' },
  { id: 'zone-17', order: 17, label: 'Zero-Waste Home',     sublabel: 'Recycling & Compost',  color: '#F59E0B', glow: 'rgba(245,158,11,0.28)', side: 'left' },
  { id: 'zone-18', order: 18, label: 'Energy & Water Saver',sublabel: 'Smart Home Habits',    color: '#EF4444', glow: 'rgba(239,68,68,0.28)',  side: 'right' },
  { id: 'zone-19', order: 19, label: 'How Apps Hook Us',    sublabel: 'Outsmart Algorithms',  color: '#6366F1', glow: 'rgba(99,102,241,0.28)', side: 'left' },
  { id: 'zone-20', order: 20, label: 'Needs vs. Wants',     sublabel: 'Smart Pocket Money',   color: '#14B8A6', glow: 'rgba(20,184,166,0.28)', side: 'right' },
  { id: 'zone-21', order: 21, label: 'Game Scam Detector',  sublabel: 'Avoid Online Traps',   color: '#3B82F6', glow: 'rgba(59,130,246,0.28)', side: 'left' },
  { id: 'zone-22', order: 22, label: 'Password & Privacy',  sublabel: 'Protect Your Secrets', color: '#8B5CF6', glow: 'rgba(139,92,246,0.28)', side: 'right' },
  { id: 'zone-23', order: 23, label: 'Growing Plants',      sublabel: 'Nature & Gardening',   color: '#0EA5E9', glow: 'rgba(14,165,233,0.28)', side: 'left' },
  { id: 'zone-24', order: 24, label: 'Kindness to Animals', sublabel: 'Grand Finale',         color: '#EC4899', glow: 'rgba(236,72,153,0.28)', side: 'right' },
];

// One source of truth for name/colour: ZONES_LIST (fixes label mismatch between map and mission page),
// plus the optional Buddy starter for each zone.
for (const z of ZONES_LIST) {
  Object.assign(ZONE_CURRICULUM[z.id], { label: z.label, sublabel: z.sublabel, color: z.color, glow: z.glow, buddyStarter: BUDDY_STARTERS[z.id] || null });
}

export const zoneComplete = (id, done) => TASK_TYPES.every(t => done.includes(`${id}_${t.id}`));
export const zoneUnlocked = (zone, done) => {
  if (zone.order === 1) return true;
  const prev = ZONES_LIST.find(z => z.order === zone.order - 1);
  return zoneComplete(prev.id, done);
};