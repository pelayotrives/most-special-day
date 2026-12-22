interface CardProps {
  image: string;
  link: string;
  title: string;
  description: string;
}

const Card = ({ title, description, image, link }: CardProps) => (
  <a
    href={link}
    target="_blank"
    rel="noopener noreferrer"
    className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
  >
    <div className="overflow-hidden rounded-lg bg-muted">
      <img
        src={image}
        alt=""
        loading="lazy"
        className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
    </div>
    <h3 className="mt-4 font-display text-xl underline-offset-4 group-hover:underline">{title}</h3>
    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
  </a>
);

export default Card;
