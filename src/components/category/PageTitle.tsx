/** Category-style page title (design: category.html): bold uppercase Archivo, 44px (30px on phone). */
export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="flex flex-col items-center gap-3 px-10 pt-14 pb-7 text-center phone:px-5 phone:pt-9 phone:pb-5">
      <h1 className="m-0 text-[44px] leading-[1.05] font-extrabold tracking-[0.01em] uppercase phone:text-[30px]">{title}</h1>
      {intro && <p className="m-0 max-w-[520px] text-[15px] leading-[1.6] text-muted">{intro}</p>}
    </section>
  );
}
