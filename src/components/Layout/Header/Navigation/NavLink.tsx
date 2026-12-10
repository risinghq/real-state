import clsx from "clsx";
import Link from "next/link";

export default function NavLink({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li className="group flex w-fit items-center">
      <span
        className={clsx(
          "bg-primary h-0.5 group-hover:mr-4 group-hover:w-6",
          active ? "mr-4 w-6" : "w-0",
        )}
      />
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        className={clsx(
          "group-hover:text-primary rounded-full py-3 text-3xl font-medium sm:text-5xl",
          active ? "text-primary" : "text-white/40",
        )}
      >
        {label}
      </Link>
    </li>
  );
}
