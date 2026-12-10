import CategoryPage, {
  categoryMetadata,
} from "@/components/shared/CategoryPage";

export const generateMetadata = () => categoryMetadata("residential");

export default function Page() {
  return <CategoryPage category="residential" />;
}
