"use client";
import { EmblaOptionsType } from "embla-carousel";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import ThumbnailCarouselBtn from "./ThumbnailCarouselBtn";
import Image from "next/image";

export type ProductImagesType = {
  id: number;
  title: string;
  image: string;
};

type PropType = {
  slides: ProductImagesType[];
  options?: EmblaOptionsType;
  activeImageUrl?: string;
};

const ThumbnailCarousel = ({ slides, options, activeImageUrl }: PropType) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel(options);
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: "keepSnaps",
    dragFree: true,
  });

  const onThumbClick = useCallback(
    (index: number) => {
      if (!emblaMainApi || !emblaThumbsApi) return;
      emblaMainApi.scrollTo(index);
    },
    [emblaMainApi, emblaThumbsApi],
  );

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    setSelectedIndex(emblaMainApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap());
  }, [emblaMainApi, emblaThumbsApi]);

  useEffect(() => {
    if (!emblaMainApi) return;

    emblaMainApi.on("select", onSelect).on("reInit", onSelect);
    return () => {
      emblaMainApi.off("select", onSelect).off("reInit", onSelect);
    };
  }, [emblaMainApi, onSelect]);

  // Sync carousel when a variant with a specific image is selected
  useEffect(() => {
    if (!emblaMainApi || !activeImageUrl) return;
    const matchIndex = slides.findIndex((s) => s.image === activeImageUrl);
    if (matchIndex !== -1) {
      emblaMainApi.scrollTo(matchIndex);
    }
  }, [activeImageUrl, slides, emblaMainApi]);

  return (
    <div className="embla">
      <div className="embla__viewport" ref={emblaMainRef}>
        <div className="embla__container">
          {slides.map((slide) => (
            <div className="embla__slide" key={slide.id}>
              <Image
                className="rounded-xl w-full aspect-square object-cover"
                width={800}
                height={800}
                unoptimized
                src={slide.image}
                alt={slide.title}
              />
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="embla-thumbs">
          <div className="embla-thumbs__viewport" ref={emblaThumbsRef}>
            <div className="embla-thumbs__container">
              {slides.map((slide, idx) => (
                <ThumbnailCarouselBtn
                  key={slide.id}
                  onClick={() => onThumbClick(idx)}
                  selected={idx === selectedIndex}
                  thumb={slide}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThumbnailCarousel;
