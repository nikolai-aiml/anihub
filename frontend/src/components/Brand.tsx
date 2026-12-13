import { Link } from "react-router-dom";

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="AniHub — главная"
      className="inline-flex w-fit shrink-0 items-center gap-2.5 rounded-lg text-white"
    >
      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-base font-black text-[#171024]">
        A
      </span>
      <span aria-hidden="true" className="text-xl font-bold tracking-[-0.06em]">AniHub</span>
    </Link>
  );
}
