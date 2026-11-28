import Link from "next/link";

type DemoCardProps = {
  name: string;
  desc: string;
  href?: string;
};

export default function DemoCard({ name, desc, href }: DemoCardProps) {
  const body = (
    <>
      <h2 className="demo-item__name">{name}</h2>
      <p className="demo-item__desc">{desc}</p>
    </>
  );

  if (!href) {
    return <div className="demo-item">{body}</div>;
  }

  if (href.startsWith("/")) {
    return (
      <Link className="demo-item" href={href}>
        {body}
      </Link>
    );
  }

  return (
    <a className="demo-item" href={href} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  );
}
