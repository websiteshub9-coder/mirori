import { ServiceCard } from "@/components/cards/service-card";
import type { ServiceCardContent } from "@/types/content";

type Props = {
  services: ServiceCardContent[];
};

export function ServiceRelated({ services }: Props) {
  if (services.length === 0) return null;

  return (
    <section className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <h2 className="font-heading text-3xl text-navy-900 sm:text-4xl">
          More Mirori experiences
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {services.slice(0, 3).map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
