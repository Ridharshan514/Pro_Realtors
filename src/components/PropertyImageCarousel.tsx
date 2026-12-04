import { useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import placeholderImg from "/placeholder.svg";

interface PropertyImageCarouselProps {
  images: string[];
  imgUrl: string | null;
  alt: string;
  className?: string;
  showControls?: boolean;
}

const PropertyImageCarousel = ({
  images,
  imgUrl,
  alt,
  className = "",
  showControls = true,
}: PropertyImageCarouselProps) => {
  const allImages = [...new Set([...(imgUrl ? [imgUrl] : []), ...(images || [])])].filter(Boolean);
  const [validImages, setValidImages] = useState<string[]>(allImages.length > 0 ? allImages : [placeholderImg]);
  const [current, setCurrent] = useState(0);

  // Reset when props change
  useEffect(() => {
    const imgs = [...new Set([...(imgUrl ? [imgUrl] : []), ...(images || [])])].filter(Boolean);
    setValidImages(imgs.length > 0 ? imgs : [placeholderImg]);
    setCurrent(0);
  }, [imgUrl, images]);

  const handleImageError = useCallback(() => {
    setValidImages((prev) => {
      const next = prev.filter((_, i) => i !== current);
      if (next.length === 0) return [placeholderImg];
      return next;
    });
    setCurrent((i) => Math.min(i, validImages.length - 2 < 0 ? 0 : validImages.length - 2));
  }, [current, validImages.length]);

  const prev = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((i) => (i - 1 + validImages.length) % validImages.length);
  }, [validImages.length]);

  const next = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrent((i) => (i + 1) % validImages.length);
  }, [validImages.length]);

  const hasMultiple = validImages.length > 1;

  return (
    <div className={`relative w-full h-full ${className}`}>
      <img
        src={validImages[current]}
        alt={`${alt} - ${current + 1}`}
        className="w-full h-full object-cover"
        loading="lazy"
        onError={handleImageError}
      />

      {hasMultiple && showControls && (
        <>
          <button
            onClick={prev}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white"
            aria-label="Previous image"
          >
            <ChevronLeft size={16} className="text-gray-800" />
          </button>
          <button
            onClick={next}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white"
            aria-label="Next image"
          >
            <ChevronRight size={16} className="text-gray-800" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1">
            {validImages.slice(0, 7).map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrent(idx); }}
                className={`rounded-full transition-all duration-200 ${
                  current === idx
                    ? "w-2 h-2 bg-white shadow-sm"
                    : "w-1.5 h-1.5 bg-white/60"
                }`}
                aria-label={`Image ${idx + 1}`}
              />
            ))}
            {validImages.length > 7 && (
              <span className="text-white/80 text-[8px] font-bold ml-0.5">
                +{validImages.length - 7}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PropertyImageCarousel;
