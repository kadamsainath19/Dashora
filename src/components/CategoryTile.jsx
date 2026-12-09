import { motion } from 'framer-motion';

export default function CategoryTile({ category, selected, onClick }) {
  return (
    <motion.button
      className={`category-tile ${selected ? 'category-selected' : ''}`}
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.96 }}
      aria-pressed={selected}
    >
      <span className={`category-art tone-${category.tone}`}>{category.emoji}</span>
      <span className="category-name">{category.name}</span>
    </motion.button>
  );
}
