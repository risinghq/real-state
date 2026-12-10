"use client";

// Submits the surrounding form once the person confirms.
export default function DeleteButton({
  label,
  name,
  prompt,
}: {
  label: string;
  name: string;
  prompt: string;
}) {
  return (
    <button
      type="submit"
      className="cursor-pointer text-sm text-red-600 underline-offset-4 hover:underline"
      aria-label={`${label} ${name}`}
      onClick={(event) => {
        if (!window.confirm(prompt)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
