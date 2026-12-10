import CategoryPage, {
  categoryMetadata,
} from "@/components/shared/CategoryPage";

export const generateMetadata = () => categoryMetadata("apartment");

export default function Page() {
  return <CategoryPage category="apartment" />;
}
