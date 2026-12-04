import soldOutImg from "@/assets/sold-out.png";
import rentedOutImg from "@/assets/rented-out.png";

interface SoldOverlayProps {
  size?: "sm" | "md" | "lg";
  tag?: string;
}

const SoldOverlay = ({ size = "md", tag }: SoldOverlayProps) => {
  const sizeClasses = {
    sm: "w-28 h-28",
    md: "w-44 h-44",
    lg: "w-56 h-56",
  };

  const isRental = tag === "For Rent";
  const stampImg = isRental ? rentedOutImg : soldOutImg;
  const altText = isRental ? "Rented Out" : "Sold Out";

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
      <img
        src={stampImg}
        alt={altText}
        className={`${sizeClasses[size]} object-contain rotate-[-12deg] drop-shadow-[0_4px_12px_rgba(255,0,0,0.5)]`}
      />
    </div>
  );
};

export default SoldOverlay;
