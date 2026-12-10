import CategoryPage, {
  categoryMetadata,
} from "@/components/shared/CategoryPage";

export const generateMetadata = () => categoryMetadata("office");

export default function Page() {
  return <CategoryPage category="office" />;
}
