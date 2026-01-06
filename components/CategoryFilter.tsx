"use client";

import { SoupCategory } from "@/types/soup";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  categories: { value: SoupCategory; label: string }[];
  selectedCategory: SoupCategory;
  onCategoryChange: (category: SoupCategory) => void;
}

export default function CategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {categories.map((category) => (
        <motion.button
          key={category.value}
          onClick={() => onCategoryChange(category.value)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            "rounded-full px-6 py-2 text-sm font-semibold transition-all duration-200",
            selectedCategory === category.value
              ? "bg-orange-500 text-white shadow-lg"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          )}
        >
          {category.label}
        </motion.button>
      ))}
    </div>
  );
}

