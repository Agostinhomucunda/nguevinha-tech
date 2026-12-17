import Link from "next/link";
import { publicPath } from "@/lib/paths";

export function ReferralCoin() {
  return (
    <Link href="/convites" aria-label="Abrir carteira de convites" className="referral-coin group absolute right-2 top-2 z-30 flex h-[4.6rem] w-[4.25rem] flex-col items-center justify-start gap-0.5 rounded-2xl border border-[#f7dd83]/70 bg-[#3a1a68]/80 px-1 py-1.5 backdrop-blur-sm sm:right-4 sm:top-3 sm:h-[5rem] sm:w-[4.6rem]">
      <span className="referral-coin-ring flex h-10 w-10 items-center justify-center rounded-full border border-[#ffe69a]/50 bg-[#241047]/70 sm:h-11 sm:w-11" aria-hidden="true">
        <img src={publicPath("/assets/referrals/coin-transparent.webp")} alt="" aria-hidden="true" className="referral-coin-image" />
      </span>
      <span className="relative z-10 whitespace-nowrap rounded-full bg-[#f4b900] px-2 py-0.5 text-[9px] font-extrabold leading-none text-brand-deep shadow-[0_2px_6px_rgba(0,0,0,.22)]">Ganhar</span>
    </Link>
  );
}
