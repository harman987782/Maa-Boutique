import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5 page-transition">
      <p className="text-[11px] uppercase tracking-[0.28em] text-[#AF8B5C]">404 — Page Not Found</p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#382923]">
        This Page Could Not Be Found
      </h1>
      <p className="text-sm text-[#765548] leading-relaxed">
        The silhouette or editorial page you are looking for may have moved. Explore our curated
        collections below.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-7 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
        >
          Return Home
        </Link>
        <Link
          to="/shop"
          className="px-7 py-3.5 border border-[#382923] text-[#382923] text-xs uppercase tracking-[0.2em] hover:bg-[#EFE4D8] transition-colors"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
