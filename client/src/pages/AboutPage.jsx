import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="page-transition">
      <section className="bg-[#EFE4D8]/60 border-b border-[#D8BEA3] py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#AF8B5C] font-medium">
            The Maison
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#382923]">
            Crafted for Quiet Confidence
          </h1>
          <p className="text-sm sm:text-base text-[#765548] leading-relaxed max-w-2xl mx-auto">
            Founded with a reverence for natural fibers and sculptural tailoring, Maa Boutique
            creates small-batch womenswear that bridges contemporary global minimalism with
            heritage Indian craftsmanship.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        <div className="aspect-[4/3] overflow-hidden border border-[#EFE4D8]">
          <img
            src="/images/featured-editorial.jpg"
            alt="Maa Boutique Atelier"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="space-y-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#AF8B5C]">
            Our Philosophy
          </p>
          <h2 className="font-serif text-3xl text-[#382923]">
            Slow Fashion, Impeccable Drape
          </h2>
          <p className="text-sm text-[#765548] leading-relaxed">
            Every silhouette begins on the dress form in our Mumbai atelier. We work directly with
            Chanderi weavers, Belgian linen mills, and master patternmakers to ensure each garment
            moves fluidly and endures across seasons.
          </p>
          <p className="text-sm text-[#765548] leading-relaxed">
            Whether you are stepping into an intimate celebration in hand-embroidered Punjabi suits
            and silk sarees or a sunlit brunch in tailored linen co-ords, our pieces are designed to
            feel unmistakably yours.
          </p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3.5 bg-[#382923] text-[#FAF7F2] text-xs uppercase tracking-[0.2em] hover:bg-[#AF8B5C] transition-colors"
          >
            Explore the Collection
          </Link>
        </div>
      </section>
    </div>
  );
}
