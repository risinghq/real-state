import CategoryPage, {
  categoryMetadata,
} from "@/components/shared/CategoryPage";

export const generateMetadata = () => categoryMetadata("luxury");

export default function Page() {
  return <CategoryPage category="luxury" />;
}
