/** Shared frame for the tool pages (plan, map, translator, food, stay). */
export default function ToolsLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-20 pb-[calc(9rem+env(safe-area-inset-bottom))] md:px-8 md:pt-28 md:pb-16 lg:pr-24">
      {children}
    </div>
  );
}
