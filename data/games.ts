
import type { Game } from "@/types/game";

export const games: Game[] = [
  {
    id: "game-001",
    slug: "snake",
    title: "Snake Game",
    description:
      "Guide a baby snake through an endless neon jungle.",

    longDescription:
      "Guide a friendly baby snake through the Endless Cyber Jungle. Collect red and golden apples, discover temporary power-ups, dodge jungle hazards and portals, and survive an endless sequence of increasingly challenging stages.",

    type: "2d",
    engine: "canvas",
    category: "arcade",
    difficulty: "easy",
    status: "published",

    thumbnail: "/games/snake/thumbnail.webp",
    tags: ["snake", "arcade", "classic"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Control the direction of the snake.",
      "Collect food to increase your score.",
      "Avoid your own body and hazards. Walls become dangerous from level 5.",
      "Collect Golden Apples and special power-ups for temporary advantages.",
      "Avoid rocks, cyber vines and active energy barriers; use portals carefully.",
      "The game has no time limit or final level. Difficulty increases as you survive.",
      "Try to achieve a new high score.",
    ],

    controls: [
      { input: "Arrow Keys", action: "Move snake" },
      { input: "W A S D", action: "Alternative movement" },
      { input: "Swipe", action: "Mobile movement, including diagonal directions" },
      { input: "Space / Escape", action: "Pause or resume" },
      { input: "R", action: "Restart after confirmation" },
    ],

    features: [
      "Endless progressive survival and five evolving jungle themes",
      "Eight-direction keyboard and swipe movement",
      "Red and Golden Apples plus five special power-ups",
      "Jungle Rocks, Cyber Vines, Energy Barriers and Mystery Portals",
      "Smooth animated snake with connected head, body and tail",
      "Combo scoring, evolution, local high scores and sound effects",
    ],
  },

  {
    id: "game-002",
    slug: "2048",
    title: "2048",
    description:
      "Merge matching number tiles to reach 2048.",

    longDescription:
      "Challenge your logical thinking with a number-merging puzzle. Combine matching tiles, plan your moves carefully and try to create the legendary 2048 tile.",

    type: "2d",
    engine: "dom",
    category: "puzzle",
    difficulty: "easy",
    status: "coming-soon",

    thumbnail: "/games/2048/thumbnail.webp",
    tags: ["numbers", "puzzle", "2048"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Move all tiles in one direction.",
      "Merge two tiles with the same number.",
      "Continue merging to create larger numbers.",
      "Reach the 2048 tile to complete the main goal.",
    ],

    controls: [
      { input: "Arrow Keys", action: "Move tiles" },
      { input: "Swipe", action: "Move tiles on mobile" },
    ],

    features: [
      "Number-based puzzle gameplay",
      "Local best score",
      "Responsive game board",
      "Keyboard and touch controls",
    ],
  },

  {
    id: "game-003",
    slug: "block-puzzle",
    title: "Block Puzzle",
    description:
      "Arrange blocks and clear rows and columns.",

    longDescription:
      "Place different block shapes on a puzzle board. Complete full rows or columns to clear space and earn points. Plan ahead to keep the board from filling up.",

    type: "2d",
    engine: "phaser",
    category: "puzzle",
    difficulty: "medium",
    status: "coming-soon",

    thumbnail: "/games/block-puzzle/thumbnail.webp",
    tags: ["blocks", "puzzle", "casual"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Select an available block.",
      "Place the block on an empty area.",
      "Complete rows or columns to clear blocks.",
      "Keep enough space for upcoming shapes.",
    ],

    controls: [
      { input: "Mouse", action: "Drag and place blocks" },
      { input: "Touch", action: "Drag blocks on mobile" },
    ],

    features: [
      "Strategic puzzle gameplay",
      "Drag-and-drop controls",
      "Local high scores",
      "Relaxing gameplay",
    ],
  },

  {
    id: "game-004",
    slug: "rolling-ball-3d",
    title: "Rolling Ball 3D",
    description:
      "Roll across a 3D platform, collect coins and beat the 90-second timer.",

    longDescription:
      "Control a rolling ball across a three-dimensional platform. Collect all eight coins before the 90-second timer runs out, while keeping the ball inside the platform boundaries. Every coin increases your score, and your best score is saved on this device.",

    type: "3d",
    engine: "threejs",
    category: "casual",
    difficulty: "medium",
    status: "published",

    thumbnail: "/games/rolling-ball-3d/thumbnail.webp",
    tags: ["3d", "ball", "obstacles"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Move the ball using the WASD keys or Arrow Keys.",
      "On mobile, use the virtual joystick to control direction and speed.",
      "Collect all eight coins to finish the game.",
      "Collecting each coin adds 10 points to your score.",
      "Stay inside the platform boundaries and finish before the 90-second timer expires.",
    ],

    controls: [
      { input: "W A S D", action: "Move the ball" },
      { input: "Arrow Keys", action: "Alternative movement" },
      { input: "Virtual Joystick", action: "Mobile direction and speed control" },
      { input: "P / Escape", action: "Pause or resume the game" },
    ],

    features: [
      "Three-dimensional platform gameplay",
      "Eight collectible coins",
      "90-second countdown timer",
      "Local high score",
      "Desktop keyboard and mobile joystick controls",
    ],
  },

  {
    id: "game-005",
    slug: "car-racing-3d",
    title: "Car Racing 3D",
    description:
      "Drive your car and avoid traffic obstacles.",

    longDescription:
      "Experience fast-paced browser racing in a three-dimensional environment. Control your vehicle, avoid traffic and obstacles, and try to achieve your best driving score.",

    type: "3d",
    engine: "threejs",
    category: "racing",
    difficulty: "medium",
    status: "coming-soon",

    thumbnail: "/games/car-racing-3d/thumbnail.webp",
    tags: ["3d", "car", "racing"],

    featured: true,
    popular: false,
    mobileSupported: true,
    desktopSupported: true,

    instructions: [
      "Control your car on the road.",
      "Avoid traffic and other obstacles.",
      "Stay within the playable road area.",
      "Try to achieve the highest score.",
    ],

    controls: [
      { input: "Left / Right", action: "Steer vehicle" },
      { input: "A / D", action: "Alternative steering" },
      { input: "Touch Controls", action: "Mobile steering" },
    ],

    features: [
      "3D racing environment",
      "Traffic avoidance gameplay",
      "Low-poly graphics",
      "Local best scores",
    ],
  },
];
