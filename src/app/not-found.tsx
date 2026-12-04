import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-xl font-semibold">Lehte ei leitud</h1>
      <p className="mt-2 text-zinc-400">See kirje võib olla kustutatud või on link vale.</p>
      <Link href="/proovid" className="btn-secondary mt-6">
        Tagasi proovide juurde
      </Link>
    </div>
  );
}
