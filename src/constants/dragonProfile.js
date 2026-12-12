const baseUrl = import.meta.env.BASE_URL;

export const COMPANION_STATES = [
  'curious',
  'thinking',
  'happy',
  'confused',
  'celebrating',
  'level-up',
];

export const DRAGON_EVOLUTION_STAGES = [
  {
    name: 'Hatchling',
    snacks: 0,
    image: `${baseUrl}images/dragons/hatchling.webp`,
  },
  {
    name: 'Curious',
    snacks: 75,
    image: `${baseUrl}images/dragons/curious.webp`,
  },
  {
    name: 'Quick Learner',
    snacks: 200,
    image: `${baseUrl}images/dragons/quick-learner.webp`,
  },
  {
    name: 'Clever Thinker',
    snacks: 400,
    image: `${baseUrl}images/dragons/clever-thinker.webp`,
  },
  {
    name: 'Rising Star',
    snacks: 700,
    image: `${baseUrl}images/dragons/rising-star.webp`,
  },
  {
    name: 'Chess Champion',
    snacks: 1000,
    image: `${baseUrl}images/dragons/chess-champion.webp`,
  },
];

export const COMPANION_MESSAGES = [
  {
    curious: "Ooh! What's happening? I want to know! 🥚",
    thinking: 'Umm... my brain is still hatching! 🥚',
    happy: 'I did a move! Was it a good move? ✨',
    confused: 'Oops! I think my paw moved before my brain! 🐾',
    celebrating: 'Yay! Can we celebrate with a snack? 🍪',
    'level-up': 'Look! I grew another brain cell! 🌟',
  },
  {
    curious: "Ooh! A new puzzle! What's the secret? 🤔",
    thinking: 'Wait... let me think with my whole head! 💭',
    happy: 'That move was paw-some! 🐾',
    confused: "Hmm... things aren't going quite as planned! 🤔",
    celebrating: "Hooray! I wonder if there's a victory snack! 🍪",
    'level-up':
      'My brain got a little bigger! Does that mean bigger snacks? 🧠',
  },
  {
    curious: 'Ready for a pawn-derful puzzle? ♟️',
    thinking: 'I have a plan! ...I think. 👀',
    happy: 'Hey! I knew that move! Mostly! ✨',
    confused: 'Oopsie! My brain did a little tumble! 💫',
    celebrating: 'We rook! High five! 🎉',
    'level-up': "I'm getting cleverer! It's almost suspicious! 😏",
  },
  {
    curious: 'Ooh! A puzzle! I shall inspect it with my nose! 🐉',
    thinking: "Let's see... what is this puzzle hiding? 🔍",
    happy: 'Check! That was pretty clever, if I do say so myself! ✨',
    confused: 'My brilliant plan has encountered a tiny bump! 💜',
    celebrating: 'We found the sneaky solution! Hee-hee! 🎉',
    'level-up':
      'A bigger brain means bigger ideas! And probably a bigger appetite! 🧠',
  },
  {
    curious: "Ooh! Let's make this puzzle sparkle! ⭐",
    thinking: 'I have a tiny, brilliant suspicion... 💭',
    happy: 'That move was fire! Did you see that? 🔥',
    confused: 'Whoopsie! Even stars have wobbly moments! 💫',
    celebrating: 'Ta-da! A star-worthy victory! Please hold your applause! 🎉',
    'level-up': "I'm shining brighter! Somebody get me tiny sunglasses! 😎",
  },
  {
    curious: 'Another puzzle? I was born ready! Mostly. 👑',
    thinking: 'Shhh... my royal brain is thinking. 🧠',
    happy: 'Aha! That was a check-mate-ical move! ✨',
    confused: 'Oh! My royal brain had a tiny hiccup! 💜',
    celebrating: 'Victory! I demand a tiny parade! 🎉',
    'level-up':
      "I'm a grand... little dragon! Now, where are my royal snacks? 🍪",
  },
];

export const COMPANION_MESSAGE_DURATION = 5000;
