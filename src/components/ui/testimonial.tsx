export interface TestimonialData {
  quote: string;
  name: string;
  role: string;
  agency: string;
  /** Written permission on file. Without it the testimonial never renders. */
  permission: true;
}

/**
 * Testimonial from a real person, with name, role and agency (benchmark: social proof only when
 * real and permitted). Renders nothing when there is no data.
 */
export function Testimonial({ data }: { data: TestimonialData | undefined }) {
  if (!data) return null;
  return (
    <figure className="max-w-3xl">
      <blockquote className="display text-3xl normal-case sm:text-4xl">“{data.quote}”</blockquote>
      <figcaption className="text-ink-300 mt-4">
        <span className="text-ink-50 font-semibold">{data.name}</span>, {data.role} · {data.agency}
      </figcaption>
    </figure>
  );
}
