"use client";

import * as React from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarouselSelection,
  type CarouselApi,
} from "@/components/ui/carousel";
import { fill } from "@/i18n/config";
import { cn } from "@/lib/utils";

export default function DotCarousel({
  label,
  slideLabel,
  dotsClassName,
  itemClassName,
  slides,
}: {
  label: string;
  // Holds a {number} placeholder.
  slideLabel: string;
  dotsClassName: string;
  itemClassName?: string;
  slides: { key: string; content: React.ReactNode }[];
}) {
  const [api, setApi] = React.useState<CarouselApi | undefined>(undefined);
  const { selected, count } = useCarouselSelection(api);

  return (
    <>
      <Carousel aria-label={label} onApiChange={setApi} opts={{ loop: true }}>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.key} className={itemClassName}>
              {slide.content}
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className={cn("flex gap-2.5 rounded-full p-2.5", dotsClassName)}>
        {Array.from({ length: count }, (_, dot) => dot).map((dot) => (
          <button
            key={dot}
            type="button"
            onClick={() => api?.scrollTo(dot)}
            className={cn(
              "size-2.5 rounded-full",
              selected === dot ? "bg-white" : "bg-white/50",
            )}
            aria-label={fill(slideLabel, { number: dot + 1 })}
            aria-current={selected === dot}
          />
        ))}
      </div>
    </>
  );
}
