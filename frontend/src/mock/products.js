import mizuImg from '../assets/products/mizu.jpg'
import mizuProImg from '../assets/products/mizu-pro.jpg'
import raijinImg from '../assets/products/raijin.jpg'
import coreDiagramImg from '../assets/products/core-diagram.jpg'
import raijinLifestyleImg from '../assets/products/raijin-lifestyle.jpg'

export const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'MIZU',
    brand: 'TANSO',
    category: 'Paddles',
    price: 2999,
    discount_price: 1300,
    stock: 10,
    description:
      'Power paddle with smooth surface and PP honeycomb core. Built for beginners looking for clean control and reliable power.',
    specs: {
      colour: 'Blue',
      materials: 'Fibreglass + PP honeycomb core',
      weight: '220 g',
      surface: 'Smooth',
      type: 'Power paddle',
      length: '417 mm',
      width: '191 mm',
      play_level: 'Beginner',
      core_thickness: '13 mm',
      grip_length: '140 mm',
      shape: 'Blast',
    },
    images: [
      { url: mizuImg, width: 400, height: 400 },
      { url: coreDiagramImg, width: 400, height: 400 },
    ],
    is_active: true,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'MIZU PRO',
    brand: 'TANSO',
    category: 'Paddles',
    price: 2999,
    discount_price: 1300,
    stock: 8,
    description:
      'Power paddle with high grit surface for added spin and precision. Beginner play level with a 13 mm PP honeycomb core.',
    specs: {
      colour: 'Blue',
      materials: 'Fibreglass + PP honeycomb core',
      weight: '220 g',
      surface: 'High grit',
      type: 'Power paddle',
      length: '417 mm',
      width: '191 mm',
      play_level: 'Beginner',
      core_thickness: '13 mm',
      grip_length: '140 mm',
      shape: 'Blast',
    },
    images: [
      { url: mizuProImg, width: 400, height: 400 },
      { url: coreDiagramImg, width: 400, height: 400 },
    ],
    is_active: true,
    created_at: '2026-12-01T11:00:00Z',
  },
  {
    id: 3,
    name: 'RAIJIN',
    brand: 'TANSO',
    category: 'Paddles',
    price: 2999,
    discount_price: 1300,
    stock: 3,
    description:
      'Lightweight, balanced pickleball paddle featuring a wider neck, venom 13 mm core, and DuraEdge guard — made for your first big swing.',
    specs: {
      colour: 'Red',
      materials: 'Venom 13 mm core, DuraEdge guard',
      weight: 'Not available',
      surface: 'Not available',
      type: 'Wider neck, light weight',
      length: 'Not available',
      width: 'Not available',
      play_level: 'Not available',
      core_thickness: '13 mm',
      grip_length: 'Not available',
      shape: 'Wider neck',
    },
    images: [
      { url: raijinImg, width: 400, height: 400 },
      { url: raijinLifestyleImg, width: 400, height: 400 },
    ],
    is_active: true,
    created_at: '2026-12-01T12:00:00Z',
  },
]
