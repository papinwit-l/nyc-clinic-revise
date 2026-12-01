import JsonLd from "@/components/shared/JsonLd";
import { serviceLd } from "@/lib/structured-data";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, getParentService, getServiceSlugs } from "@/data/services";
import { getCasesForService } from "@/data/cases";
import { getRevealsForService } from "@/data/reveal";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { LineIcon } from "@/components/shared/SocialIcons";
import SectionIntro from "@/components/shared/SectionIntro";
import InView from "@/components/shared/InView";
import FaqAccordion from "@/components/shared/FaqAccordion";
import RevealCarousel from "@/components/before-after/RevealCarousel";
import PageHeaderEnhance from "@/components/shared/PageHeaderEnhance";
import { getHero } from "@/data/hero";
import TrustBar from "@/components/home/TrustBar";
import PromotionsBanner from "@/components/home/PromotionsBanner";
import { getActivePromotions, pickPromotionFor } from "@/data/promotions";
import { getDoctors } from "@/data/doctors";
import ServicesDoctor from "@/components/shared/ServicesDoctor";
import InstagramFeed from "@/components/home/InstagramFeed";
import { getInstagramPosts } from "@/data/instagram";
import GoogleReviews from "@/components/home/GoogleReviews";
import { getGoogleReviews } from "@/data/google-reviews";
import { getSiteSettings } from "@/data/site-settings";
import { getPostsByIds } from "@/data/posts";

/**
 * One service category.
 *
 * Deliberately WITHOUT doctor and FAQ blocks — both have homes elsewhere, and
 * repeating them on five service pages is padding.
 *
 * The closing CTA is a line, not a band: the site already has navy CTA bands
 * on /doctors and /about, and a fourth identical one here would read as
 * repetition. It is also service-specific rather than generic, which is what
 * keeps it from feeling like furniture.
 *
 * Treatments are ANCHORED SECTIONS, not pages. See the routing note at the
 * top of src/data/services.ts — that decision is marked for revisiting.
 */

export async function generateStaticParams() {
  return (await getServiceSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = await getService(locale, slug);
  if (!service) return {};
  return pageMeta(locale, `/services/${slug}`, {
    title: service.seoTitle || service.title,
    description: service.seoDesc || service.summary,
    image: service.image || undefined,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getDictionary(locale as Locale);
  const isTH = locale === "th";

  const service = await getService(locale, slug);
  if (!service) notFound();

  // const cases = await getCasesForService(locale, slug, 3);
  const [cases, reveals, promos, igPosts, doctors, reviews, site, hero, articles] =
    await Promise.all([
      getCasesForService(locale, slug, 3),
      getRevealsForService(locale, slug),
      getActivePromotions(locale),
      getInstagramPosts(8),
      getDoctors(),
      getGoogleReviews(locale),
      getSiteSettings(),
      getHero(),
      getPostsByIds(locale, service.detail?.articleIds ?? []),
    ]);

  const bodyFont = isTH ? "var(--font-thai-body)" : "var(--font-body)";
  const titleFont = isTH ? "var(--font-thai-head)" : "var(--font-display)";
  const children = service.children ?? [];
  // A child service — one of the fourteen treatments — gets a breadcrumb back
  // to its parent. Without it a visitor arriving from search has no route up.
  const parent = service.parent
    ? await getParentService(locale, service.parent)
    : null;
  const detail = service.detail;
  const showcase = detail?.showcase ?? [];
  const structured = serviceLd(service, locale, [
    { name: t.nav.home, path: "" },
    { name: t.nav.services, path: "/services" },
    ...(parent
      ? [{ name: parent.title, path: `/services/${parent.slug}` }]
      : []),
    { name: service.title, path: `/services/${service.slug}` },
  ]);

  const headFont = isTH ? "var(--font-thai-head)" : "var(--font-display)";

  return (
    <>
      <JsonLd data={structured} />
      <PageHeaderEnhance
        label={service.subtitle}
        heading={service.title}
        description={service.summary}
        locale={locale}
        lineUrl={site.lineUrl}
        slides={hero.serviceSlides}
      />
      <TrustBar locale={locale} />

      {/* Doctors */}
      <ServicesDoctor t={t.home.doctors} locale={locale} data={doctors} />

      {parent && (
        <div className="bg-[var(--color-surface)] pt-8">
          <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
            <Link
              href={`/${locale}/services/${parent.slug}`}
              className="inline-flex items-center gap-2 text-xs tracking-[0.08em] uppercase text-[var(--color-text-subtle)] hover:text-[var(--color-accent)] transition-colors"
              style={{ fontFamily: bodyFont }}
            >
              <span aria-hidden>&larr;</span>
              {t.services.detail.backTo} {parent.title}
            </Link>
          </div>
        </div>
      )}

      {/* Overview — the hero image and the description list. For the two leaf
          services this is the whole page body, so it carries more weight. */}
      <section className="bg-[var(--color-surface)] py-[var(--section-py)]">
        <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 lg:items-center">
            <InView variant="rise">
              <div className="relative aspect-[4/3] w-full overflow-hidden radius-soft bg-[var(--color-surface-dim)]">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </InView>

            <div>
              <SectionIntro
                label={t.services.detail.overview}
                heading={service.title}
                locale={locale}
              />
              <p
                className={`text-[var(--color-text-warm)] text-[1.05rem] mt-6 max-w-[56ch] ${
                  isTH ? "leading-[2]" : "leading-[1.9]"
                }`}
                style={{ fontFamily: bodyFont, fontWeight: 300 }}
              >
                {service.desc}
              </p>
              <ul className="mt-6 max-w-[56ch] space-y-3">
                {service.points.map((item) => (
                  <li key={item} className="flex gap-3.5 items-start">
                    <span
                      aria-hidden
                      className={`shrink-0 w-[7px] h-[7px] rotate-45 border border-[var(--color-accent)] ${
                        isTH ? "mt-[0.85em]" : "mt-[0.75em]"
                      }`}
                    />
                    <span
                      className={`text-[var(--color-text-warm)] text-[1.05rem] ${
                        isTH ? "leading-[1.9]" : "leading-[1.75]"
                      }`}
                      style={{ fontFamily: bodyFont, fontWeight: 300 }}
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Detail — intro, facts, who it suits, benefits. A deliberate subset
          of what the old site publishes; see the note on ServiceDetail. */}
      {detail && (
        <section className="bg-[var(--color-surface-dim)] py-[var(--section-py)]">
          <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
            {/* Two columns: prose and facts left, the lists right. Stacked,
                each block sat alone in a full-width container with the right
                half empty — the text can't simply widen, because a 58ch
                measure is what keeps it readable. */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
              <div>
                {detail.intro?.length ? (
                  <div className="max-w-[58ch] space-y-5">
                    {detail.intro.map((p, i) => (
                      <InView key={i} variant="fade" index={i}>
                        <p
                          className={`text-[var(--color-text-warm)] text-[1.05rem] ${
                            isTH ? "leading-[2]" : "leading-[1.9]"
                          }`}
                          style={{ fontFamily: bodyFont, fontWeight: 300 }}
                        >
                          {p}
                        </p>
                      </InView>
                    ))}
                  </div>
                ) : null}

                {detail.facts?.length ? (
                  <div className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
                    {detail.facts.map((f) => (
                      <div key={f.label}>
                        <p
                          className="text-[11px] tracking-[0.18em] uppercase text-[var(--color-text-subtle)]"
                          style={{ fontFamily: bodyFont }}
                        >
                          {f.label}
                        </p>
                        <p
                          className={`text-[var(--color-primary)] mt-1.5 ${
                            isTH ? "text-[1.15rem]" : "text-[1.25rem]"
                          }`}
                          style={{
                            fontFamily: titleFont,
                            fontWeight: isTH ? 600 : 400,
                          }}
                        >
                          {f.value}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* "Read more articles" picked on the service in WordPress.
                    A short list of links, not cards — Dr. Jing wanted the
                    depth in the article, not a longer service page. The
                    title's font follows the ARTICLE's language (a Thai-only
                    article on /en still sets in the Thai face). */}
                {articles.length ? (
                  <nav
                    aria-label={t.services.detail.readMore}
                    className="mt-10 pt-8 border-t border-[var(--color-accent-border)] max-w-[58ch]"
                  >
                    <p
                      className={`text-[var(--color-text-subtle)] ${
                        isTH ? "text-[0.85rem]" : "text-[11px] tracking-[0.18em] uppercase"
                      }`}
                      style={{ fontFamily: bodyFont }}
                    >
                      {t.services.detail.readMore}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {articles.map((a) => (
                        <li key={a.slug}>
                          <Link
                            href={`/${locale}/blog/${a.slug}`}
                            className="group inline-flex items-baseline gap-2.5 text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors"
                          >
                            <span
                              aria-hidden
                              className="shrink-0 text-[var(--color-accent)] transition-transform duration-200 group-hover:translate-x-0.5"
                            >
                              &rarr;
                            </span>
                            <span
                              className={`text-[1rem] underline decoration-[var(--color-accent-border)] underline-offset-4 group-hover:decoration-[var(--color-accent)] ${
                                a.lang === "th" ? "leading-[1.9]" : "leading-[1.7]"
                              }`}
                              style={{
                                fontFamily:
                                  a.lang === "th" ? "var(--font-thai-body)" : "var(--font-body)",
                              }}
                            >
                              {a.title}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}
              </div>

              {/* Right column. goodFor and benefits STACK here rather than
                  sitting in their own two-column grid — Rhinoplasty has no
                  benefits, and a half-filled grid left a visibly empty cell. */}
              <div className="space-y-10">
                {detail.goodFor?.length ? (
                  <div>
                    <h2
                      className={`text-[var(--color-primary)] ${
                        isTH ? "text-[1.2rem]" : "text-[1.3rem]"
                      }`}
                      style={{
                        fontFamily: titleFont,
                        fontWeight: isTH ? 600 : 500,
                      }}
                    >
                      {t.services.detail.goodFor}
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                      {detail.goodFor.map((item) => (
                        <li key={item} className="flex gap-3 items-start">
                          <span
                            aria-hidden
                            className="shrink-0 w-1.5 h-1.5 rotate-45 border border-[var(--color-accent)] mt-2"
                          />
                          <span
                            className={`text-[var(--color-text-warm)] text-[0.95rem] ${
                              isTH ? "leading-[1.9]" : "leading-[1.75]"
                            }`}
                            style={{ fontFamily: bodyFont }}
                          >
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {detail.benefits?.length ? (
                  <div>
                    <h2
                      className={`text-[var(--color-primary)] ${
                        isTH ? "text-[1.2rem]" : "text-[1.3rem]"
                      }`}
                      style={{
                        fontFamily: titleFont,
                        fontWeight: isTH ? 600 : 500,
                      }}
                    >
                      {t.services.detail.benefits}
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                      {detail.benefits.map((item) => (
                        <li key={item} className="flex gap-3 items-start">
                          <span
                            aria-hidden
                            className="shrink-0 w-1.5 h-1.5 rotate-45 border border-[var(--color-accent)] mt-2"
                          />
                          <span
                            className={`text-[var(--color-text-warm)] text-[0.95rem] ${
                              isTH ? "leading-[1.9]" : "leading-[1.75]"
                            }`}
                            style={{ fontFamily: bodyFont }}
                          >
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Service-specific FAQ. Distinct from the general /faq page —
                these questions are about this treatment only. */}
            {/* {detail.faq?.length ? (
              <div className="mt-14 max-w-[70ch]">
                <h2
                  className={`text-[var(--color-primary)] ${
                    isTH ? "text-[1.2rem]" : "text-[1.3rem]"
                  }`}
                  style={{
                    fontFamily: titleFont,
                    fontWeight: isTH ? 600 : 500,
                  }}
                >
                  {t.services.detail.faq}
                </h2>
                <dl className="mt-5 divide-y divide-[var(--color-border)]">
                  {detail.faq.map((item) => (
                    <div key={item.q} className="py-5">
                      <dt
                        className={`text-[var(--color-primary)] ${
                          isTH ? "text-[1rem]" : "text-[1.05rem]"
                        }`}
                        style={{ fontFamily: bodyFont, fontWeight: 600 }}
                      >
                        {item.q}
                      </dt>
                      <dd
                        className={`text-[var(--color-text-warm)] text-[0.95rem] mt-2 ${
                          isTH ? "leading-[1.95]" : "leading-[1.8]"
                        }`}
                        style={{ fontFamily: bodyFont, fontWeight: 300 }}
                      >
                        {item.a}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null} */}
          </div>
        </section>
      )}

      {/* Children — cards linking to their own pages. Until the Sept 2026
          flatten these were anchored sections on this page; see the note on
          ServiceCard. A parent page is now a hub, not a long scroll. */}
      {children.length > 0 && (
        <section className="bg-[var(--color-surface-dim)] py-[var(--section-py)]">
          <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
            <SectionIntro
              label={t.services.detail.treatments}
              heading={t.services.detail.treatmentsHeading}
              locale={locale}
              className="mb-10"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {children.map((child, i) => (
                <InView key={child.slug} variant="rise" index={i % 3}>
                  <Link
                    href={`/${locale}/services/${child.slug}`}
                    className="group block h-full bg-white radius-soft ring-1 ring-[var(--color-border)] p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(26,31,58,0.14)]"
                  >
                    <h2
                      className={`text-[var(--color-primary)] leading-tight transition-colors group-hover:text-[var(--color-accent)] ${
                        isTH ? "text-[1.15rem]" : "text-[1.25rem]"
                      }`}
                      style={{
                        fontFamily: titleFont,
                        fontWeight: isTH ? 600 : 500,
                      }}
                    >
                      {child.title}
                    </h2>
                    <p
                      className={`text-[var(--color-text-warm)] text-sm mt-2.5 ${
                        isTH ? "leading-[1.9]" : "leading-[1.75]"
                      }`}
                      style={{ fontFamily: bodyFont, fontWeight: 300 }}
                    >
                      {child.desc}
                    </p>
                  </Link>
                </InView>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Real results — reuses case data that already exists, so a service
          page gains substance without new copy. A drag-to-compare reveal
          leads when this service has one (same carousel as
          /before-after/[treatment]); the showcase grid follows. Renders
          nothing when the service has neither. */}
      {(reveals.length > 0 || showcase.length > 0) && (
        <section className="bg-[var(--color-surface)] py-[var(--section-py)]">
          <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
            <SectionIntro
              label={t.services.detail.results}
              heading={service.title}
              locale={locale}
              className="mb-10"
            />

            {reveals.length > 0 && (
              <InView variant="rise">
                <div className="max-w-3xl mx-auto">
                  <RevealCarousel
                    reveals={reveals}
                    locale={locale}
                    treatmentTitle={service.title}
                  />
                </div>
              </InView>
            )}

            {/* Showcase — the shapes / concerns this service handles, one
                photo each (detail.showcase). Replaces the three small case
                thumbnails. Cards without a photo yet show a placeholder. */}
            {showcase.length > 0 && (
              <>
                <p
                  className={`text-[var(--color-primary)] mt-3 ${
                    isTH ? "text-[1.35rem]" : "text-[1.5rem]"
                  }`}
                  style={{ fontFamily: headFont, fontWeight: isTH ? 600 : 500 }}
                >
                  {isTH ? "ช่วยอะไรได้บ้าง" : "Key Benefits"}
                </p>
                <div
                  className={`grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8 sm:gap-x-6 sm:gap-y-10 ${
                    reveals.length > 0 ? "mt-14" : ""
                  }`}
                >
                  {showcase.map((item, i) => (
                    <InView key={item.title} variant="rise" index={i % 3}>
                      <div className="relative aspect-[4/3] overflow-hidden radius-soft bg-[var(--color-surface-dim)] ring-1 ring-[var(--color-border)]">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={`${service.title} — ${item.title}`}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 50vw, 33vw"
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="absolute inset-0 grid place-items-center"
                          >
                            <span className="w-5 h-5 rotate-45 border border-[var(--color-accent)] opacity-60" />
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[var(--color-primary)] mt-3 leading-tight ${
                          isTH ? "text-[1rem]" : "text-[1.05rem]"
                        }`}
                        style={{
                          fontFamily: titleFont,
                          fontWeight: isTH ? 600 : 500,
                        }}
                      >
                        {item.title}
                      </p>
                    </InView>
                  ))}
                </div>
              </>
            )}

            {(cases.length > 0 || reveals.length > 0) && (
              <div
                className={showcase.length > 0 ? "mt-10" : "mt-8 text-center"}
              >
                <Link
                  href={`/${locale}/before-after/${service.slug}`}
                  className="text-sm font-semibold tracking-[0.1em] uppercase text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
                  style={{ fontFamily: bodyFont }}
                >
                  {t.services.detail.resultsCta}
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* IG Feed */}
      <InstagramFeed locale={locale} data={igPosts} />

      {/* Promotion Banner */}
      <PromotionsBanner
        t={t.home.promotion}
        locale={locale}
        data={pickPromotionFor(promos, [slug, parent?.slug])}
        total={promos.length}
      />

      {/* Reviews */}
      <GoogleReviews t={t.home.reviews} locale={locale} data={reviews} />

      {/* Service FAQ — treatment-specific questions; the general ones are on
          /faq. Intro left (sticky on desktop), accordion right, so the
          section doesn't sit as one narrow column with the right half empty.
          Skipped entirely when the service has no questions. */}
      {detail?.faq?.length ? (
        <section className="bg-[var(--color-surface-dim)] py-[var(--section-py)]">
          <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16">
              <div className="lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:self-start">
                <SectionIntro
                  label={t.services.detail.faqLabel}
                  heading={t.services.detail.faq}
                  locale={locale}
                />
                <p
                  className={`text-[var(--color-text-warm)] text-[0.95rem] mt-5 max-w-[42ch] ${
                    isTH ? "leading-[1.95]" : "leading-[1.8]"
                  }`}
                  style={{ fontFamily: bodyFont, fontWeight: 300 }}
                >
                  {t.services.detail.faqIntro.replace(
                    "{service}",
                    service.title,
                  )}
                </p>
                <Link
                  href={`/${locale}/faq`}
                  className={`inline-block mt-6 text-sm font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors ${
                    isTH ? "" : "tracking-[0.1em] uppercase"
                  }`}
                  style={{ fontFamily: bodyFont }}
                >
                  {t.services.detail.faqAll}
                </Link>
              </div>

              <FaqAccordion
                items={detail.faq}
                locale={locale}
                group={`faq-${service.slug}`}
                variant="card"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing line, not a band — see the note at the top of this file. */}
      <section className="bg-[var(--color-surface-dim)] py-14">
        <div className="max-w-[var(--container-max)] mx-auto px-6 sm:px-12 text-center">
          <p
            className={`text-[var(--color-primary)] ${
              isTH ? "text-[1.15rem]" : "text-[1.25rem]"
            }`}
            style={{ fontFamily: titleFont, fontWeight: isTH ? 600 : 400 }}
          >
            {t.services.detail.consult}
          </p>
          <a
            href={site.lineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-line mt-5 inline-flex"
            style={{ fontFamily: bodyFont }}
          >
            <LineIcon className="w-5 h-5" />
            {t.services.detail.ctaLine}
          </a>
        </div>
      </section>
    </>
  );
}
