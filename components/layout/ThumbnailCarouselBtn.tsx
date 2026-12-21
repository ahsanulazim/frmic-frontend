import Image from "next/image";
import { ProductImagesType } from "./ThumbnailCarousel";

type PropType = {
  selected: boolean;
  thumb: ProductImagesType;
  onClick: () => void;
};

const ThumbnailCarouselBtn = ({ selected, thumb, onClick }: PropType) => {
  return (
    <div
      className={"embla-thumbs__slide".concat(
        selected ? " embla-thumbs__slide--selected" : "",
      )}
    >
      <button
        onClick={onClick}
        type="button"
        className="embla-thumbs__slide__number rounded-box"
      >
        <Image
          src={thumb.image}
          alt={thumb.title}
          width={100}
          height={100}
          unoptimized
          className="rounded-box aspect-square object-cover"
        />
      </button>
    </div>
  );
};

export default ThumbnailCarouselBtn;
