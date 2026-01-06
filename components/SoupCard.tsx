"use client";

import { Soup } from "@/types/soup";
import { motion } from "framer-motion";
import { Flame, Snowflake, MapPin } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SoupCardProps {
  soup: Soup;
  index: number;
}

export default function SoupCard({ soup, index }: SoupCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="group relative overflow-hidden rounded-2xl bg-white shadow-lg transition-all duration-300 hover:shadow-2xl dark:bg-gray-800"
    >
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={soup.imgUrl}
          alt={soup.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          {soup.hot ? (
            <div className="flex items-center gap-1 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
              <Flame className="h-3 w-3" />
              <span>داغ</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
              <Snowflake className="h-3 w-3" />
              <span>سرد</span>
            </div>
          )}
        </div>
        <div className="absolute bottom-4 right-4">
          <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-gray-900 dark:bg-gray-900/90 dark:text-white">
            {soup.price.toLocaleString("fa-IR")} تومان
          </span>
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
          {soup.name}
        </h3>
        <p className="mb-4 text-sm text-gray-600 line-clamp-2 dark:text-gray-300">
          {soup.description}
        </p>
        
        {soup.origin && (
          <div className="mb-4 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <MapPin className="h-4 w-4" />
            <span>
              {soup.origin.region && soup.origin.country
                ? `${soup.origin.region}, ${soup.origin.country}`
                : soup.origin.country || soup.origin.region || "نامشخص"}
            </span>
          </div>
        )}
        
        <div className="mb-4">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
            دسته‌بندی:
          </span>
          <span className="mr-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
            {soup.category}
          </span>
        </div>
        
        <div>
          <span className="mb-2 block text-xs font-semibold text-gray-500 dark:text-gray-400">
            مواد اولیه:
          </span>
          <div className="flex flex-wrap gap-2">
            {soup.ingredients.slice(0, 3).map((ingredient, idx) => (
              <span
                key={idx}
                className="rounded-lg bg-orange-100 px-2 py-1 text-xs text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
              >
                {ingredient}
              </span>
            ))}
            {soup.ingredients.length > 3 && (
              <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                +{soup.ingredients.length - 3} بیشتر
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

