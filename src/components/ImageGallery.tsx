import { useState } from 'react';
import { cn } from '../utils/helpers';
import { fallbackImage } from '../data/seedData';

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export default function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const validImages = images.length > 0 ? images : [fallbackImage];

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = fallbackImage;
  };

  return (
    <div className="space-y-3">
      <div className="aspect-video rounded-[20px] overflow-hidden bg-gray-50 flex items-center justify-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
        <img
          src={validImages[activeIndex]}
          alt={`${alt} ${activeIndex + 1}`}
          className="w-full h-full object-cover"
          onError={handleImageError}
        />
      </div>
      {validImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {validImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                'aspect-square rounded-xl overflow-hidden border-2 transition-all',
                activeIndex === index
                  ? 'border-red-accent'
                  : 'border-transparent hover:border-gray-200'
              )}
            >
              <img
                src={image}
                alt={`${alt} 缩略图 ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={handleImageError}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
