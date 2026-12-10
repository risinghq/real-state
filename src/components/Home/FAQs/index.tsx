import Image from "next/image";

import SectionHeading from "@/components/shared/SectionHeading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getI18n } from "@/i18n/server";

export default async function FAQ() {
  const { t } = await getI18n();

  return (
    <section id="faqs">
      <div className="max-w-8xl container mx-auto grid gap-10 px-5 lg:grid-cols-2 2xl:px-0">
        <div className="mx-auto lg:mx-0">
          <Image
            src="/images/faqs/faq-image.png"
            alt=""
            width={680}
            height={644}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="h-auto lg:w-full"
          />
        </div>
        <div className="lg:px-12">
          <SectionHeading
            badge={t.home.faqBadge}
            title={t.home.faqTitle}
            text={t.home.faqText}
          />
          <div className="my-8">
            <Accordion
              type="single"
              defaultValue="item-0"
              collapsible
              className="flex w-full flex-col gap-6"
            >
              {t.home.faq.map(({ question, answer }, index) => (
                <AccordionItem key={question} value={`item-${index}`}>
                  <AccordionTrigger>{question}</AccordionTrigger>
                  <AccordionContent>{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
