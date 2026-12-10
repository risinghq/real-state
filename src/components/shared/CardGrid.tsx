// The columns that listing cards sit in.
export default function CardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-10 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {children}
      </div>
    </div>
  );
}
