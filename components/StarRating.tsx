
import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  label: string;
  rating: number;
  onChange: (rating: number) => void;
  required?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({ label, rating, onChange, required = false }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="flex space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="focus:outline-none transform transition-transform active:scale-95"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star
              size={32}
              className={`${
                (hover || rating) >= star
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-gray-300'
              } transition-colors duration-150`}
            />
          </button>
        ))}
        {rating > 0 && (
            <span className="ml-2 text-sm text-gray-500 self-center">
                {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating - 1]}
            </span>
        )}
      </div>
    </div>
  );
};

export default StarRating;
