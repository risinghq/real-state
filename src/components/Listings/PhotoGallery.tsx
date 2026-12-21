"use client";

import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useRef, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarouselSelection,
  type CarouselApi,
} from "@/components/ui/carousel";
import { fill } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { cn } from "@/lib/utils";

type GalleryText = Dictionary["property"]["gallery"];

const PREVIEW_COUNT = 4;

// The layout of the photos beside the cover, by how many there are.
const sideLayouts: Record<number, string[]> = {
  0: [],
  1: ["col-span-12 lg:col-span-4 lg:row-span-2"],
  2: ["col-span-6 lg:col-span-4", "col-span-6 lg:col-span-4"],
  3: [
    "col-span-4 lg:col-span-4",
    "col-span-4 lg:col-span-2",
    "col-span-4 lg:col-span-2",
  ],
};

const viewerButton =
  "flex size-11 items-center justify-center rounded-full bg-white/15 text-white duration-150 hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function PhotoGallery({
  images,
  name,
  t,
}: {
  images: string[];
  name: string;
  t: GalleryText;
}) {
  // The index of the photo the viewer opens at. Null while it is closed.
  const [openAt, setOpenAt] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const alt = (index: number) => fill(t.photo, { number: index + 1, name });
  const preview = images.slice(0, PREVIEW_COUNT);
  const sides = sideLayouts[preview.length - 1] ?? [];

  return (
    <Dialog.Root
      open={openAt !== null}
      onOpenChange={(open) => setOpenAt(open ? 0 : null)}
    >
      <div className="relative mt-8 grid grid-cols-12 gap-2 sm:gap-4 lg:h-540 lg:grid-rows-2 lg:gap-8">
        {preview.map((image, index) => (
          <button
            key={image}
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              opener.current = event.currentTarget;
              setOpenAt(index);
            }}
            className={cn(
              "focus-visible:outline-primary relative cursor-zoom-in overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2",
              index === 0
                ? "col-span-12 h-80 sm:h-540 lg:row-span-2 lg:h-auto"
                : "h-24 sm:h-44 lg:h-auto",
              index === 0 && sides.length > 0 && "lg:col-span-8",
              index > 0 && sides[index - 1],
            )}
          >
            <Image
              src={image}
              alt={alt(index)}
              fill
              sizes={
                index === 0
                  ? "(max-width: 1024px) 100vw, 66vw"
                  : "(max-width: 1024px) 50vw, 33vw"
              }
              preload={index === 0}
              className="object-cover"
            />
          </button>
        ))}
        {images.length > 1 && (
          <Dialog.Trigger
            onClick={(event) => {
              opener.current = event.currentTarget;
            }}
            className="text-dark focus-visible:outline-primary absolute right-3 bottom-29 flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium shadow-lg duration-150 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 sm:right-4 sm:bottom-52 lg:bottom-4"
          >
            <Images size={18} aria-hidden="true" />
            {fill(t.viewAll, { count: images.length })}
          </Dialog.Trigger>
        )}
      </div>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          // Radix returns focus to the trigger, which is only one of the
          // buttons that open the viewer.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="fixed inset-0 z-100 bg-black text-white outline-none"
        >
          <Dialog.Title className="sr-only">
            {fill(t.title, { name })}
          </Dialog.Title>
          <Viewer images={images} startIndex={openAt ?? 0} alt={alt} t={t} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Viewer({
  images,
  startIndex,
  alt,
  t,
}: {
  images: string[];
  startIndex: number;
  alt: (index: number) => string;
  t: GalleryText;
}) {
  const [api, setApi] = useState<CarouselApi | undefined>(undefined);
  // The carousel options are read once, so a later change of page state cannot
  // move the viewer.
  const [opts] = useState({
    loop: true,
    startIndex,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const { selected } = useCarouselSelection(api);

  return (
    <Carousel
      aria-label={t.label}
      opts={opts}
      onApiChange={setApi}
      className="flex h-dvh flex-col py-0!"
    >
      <div className="flex items-center justify-between p-4">
        <p aria-live="polite" className="text-sm tabular-nums">
          {fill(t.position, {
            number: (api ? selected : startIndex) + 1,
            count: images.length,
          })}
        </p>
        <Dialog.Close className={viewerButton} aria-label={t.close}>
          <X size={22} aria-hidden="true" />
        </Dialog.Close>
      </div>
      <div className="min-h-0 flex-1">
        <CarouselContent>
          {images.map((image, index) => (
            <CarouselItem
              key={image}
              aria-label={alt(index)}
              className="relative"
            >
              <Image
                src={image}
                alt={alt(index)}
                fill
                sizes="100vw"
                className="object-contain sm:px-20"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-4 p-4">
          <button
            type="button"
            className={viewerButton}
            aria-label={t.previous}
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={viewerButton}
            aria-label={t.next}
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
      )}
    </Carousel>
  );
}
