import { pageMetadata, SITE_URL } from "@/lib/seo";

const post = {
  title: "Kenat 4.1: Muslim Mode with Hijri Dates, More Orthodox Fasts, and More Accurate Holidays",
  description: "Ethiopian and Hijri dates side by side, Islamic observances from Ramadan to Arafah, Gahad, Lent's three parts and Tsome Tsige, holiday dates Ethiopia actually observed, and a shared test suite across all five Kenat libraries.",
  path: "/blog/kenat-4-1-muslim-mode-hijri-fasts",
  image: "/ogimage.jpg",
  date: "2026-12-17",
};

export const metadata = pageMetadata({ ...post, type: "article", publishedTime: post.date });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  image: `${SITE_URL}${post.image}`,
  datePublished: post.date,
  dateModified: post.date,
  url: `${SITE_URL}${post.path}`,
  mainEntityOfPage: `${SITE_URL}${post.path}`,
  author: { "@type": "Person", name: "Melaku Demeke", url: "https://github.com/MelakuDemeke" },
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function Layout({ children }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
