// Sample reviews. Replace them with real ones.
import type { Locale } from "@/i18n/config";

export const testimonials: {
  name: string;
  image: string;
  review: Record<Locale, string>;
}[] = [
  {
    name: "Emily & John Smith",
    image: "/images/testimonial/smiths.jpg",
    review: {
      en: "We found our ideal home in no time. The listings were detailed, the photos were accurate and the team answered all our questions.",
      es: "Encontramos nuestra casa ideal en muy poco tiempo. Los avisos eran detallados, las fotos fieles y el equipo respondió todas nuestras preguntas.",
    },
  },
  {
    name: "Sam & Mickay John",
    image: "/images/testimonial/johns.jpg",
    review: {
      en: "The whole process was smooth, from the first visit to the signature. We would work with them again.",
      es: "Todo el proceso fue sencillo, desde la primera visita hasta la firma. Volveríamos a trabajar con ellos.",
    },
  },
];
