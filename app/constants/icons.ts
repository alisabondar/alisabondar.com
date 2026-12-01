/**
 * Floating hobby icons, positioned in % of the viewport. They ring the hero's content: the middle (the headshot
 * from ~38-62% across and ~15-50% down, then the heading, tagline and "Currently obsessed with" line down to
 * ~80%) stays clear so no icon hides behind the photo or crowds the text.
 */
export const icons = [
  { src: '/airplane.png', size: 42, delay: 0, duration: 9, x: 18, y: 18 },
  { src: '/alpine.png', size: 40, delay: 1.2, duration: 8, x: 34, y: 15 },
  { src: '/arctic-fox.png', size: 45, delay: 2.5, duration: 10, x: 49, y: 7 },
  { src: '/baking.png', size: 44, delay: 0.8, duration: 9.5, x: 64, y: 17 },
  { src: '/bouquet.png', size: 48, delay: 1.8, duration: 8.5, x: 78, y: 24 },
  { src: '/console.png', size: 43, delay: 3.2, duration: 10.5, x: 20, y: 34 },
  { src: '/cooking.png', size: 46, delay: 0.5, duration: 9.2, x: 24, y: 22 },
  { src: '/cross-stitch.png', size: 47, delay: 2.2, duration: 8.8, x: 71, y: 26 },
  { src: '/dumbbell.png', size: 44, delay: 2.8, duration: 10.2, x: 74, y: 38 },
  { src: '/hiking.png', size: 46, delay: 0.3, duration: 8.3, x: 18, y: 49 },
  { src: '/marathon.png', size: 43, delay: 1.5, duration: 9.8, x: 34, y: 83 },
  { src: '/open-book.png', size: 45, delay: 1.7, duration: 9.7, x: 58, y: 84 },
  { src: '/paddle.png', size: 44, delay: 0.6, duration: 9.4, x: 73, y: 54 },
  { src: '/pets.png', size: 41, delay: 2.3, duration: 8.6, x: 82, y: 51 },
  { src: '/plant.png', size: 43, delay: 2.9, duration: 8.7, x: 26, y: 66 },
  { src: '/playing-cards.png', size: 42, delay: 3.5, duration: 10.3, x: 46, y: 89 },
  { src: '/road-bike.png', size: 48, delay: 1.1, duration: 9.3, x: 66, y: 74 },
  { src: '/web-programming.png', size: 47, delay: 2.7, duration: 8.9, x: 74, y: 65 },
] as const;
