export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-10 text-center">
      <p className="text-xs font-semibold text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight md:text-[2rem]">{title}</h2>
    </div>
  );
}
