"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import {
  articleSections,
  coworkingPlans,
  experiences,
  gallery,
  heroSlides,
  privatePlans,
} from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);

const textRevealEase = CustomEase.create("text-reveal", "0.23, 1, 0.32, 1");

const navItems = [
  ["about", "Hello!"],
  ["experience", "The Experience"],
  ["tariffs", "Tariffs"],
  ["gallery", "Gallery"],
  ["thoughts", "Our Thoughts"],
];

const socialLinks = [
  ["Instagram", "https://www.instagram.com/thebackyardclan/"],
  ["Facebook", "https://www.facebook.com/thebackyardclan"],
  ["X", "https://x.com/TheBackyardClan"],
  ["LinkedIn", "https://www.linkedin.com/company/thebackyardclan/"],
];

function Logo({ white = false }) {
  return (
    <Image
      className="brand-logo"
      src={white ? "/images/logo-white.png" : "/images/logo-color.png"}
      alt="Backyard"
      width="160"
      height="105"
      priority
    />
  );
}

function MenuIcon({ open }) {
  return (
    <span className={`menu-icon ${open ? "is-open" : ""}`} aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

export default function BackyardSite() {
  const root = useRef(null);
  const articleDialog = useRef(null);
  const galleryDialog = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeExperience, setActiveExperience] = useState(0);
  const [tariffMode, setTariffMode] = useState("coworking");
  const [selectedPlan, setSelectedPlan] = useState(coworkingPlans[0]);
  const [galleryItem, setGalleryItem] = useState(null);
  const [articleOpen, setArticleOpen] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const plans = tariffMode === "coworking" ? coworkingPlans : privatePlans;
  const experience = experiences[activeExperience];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const splits = new Set();
        const textTweens = new Set();
        const textTriggers = [];
        let cancelled = false;

        const revealText = (element, delay = 0) => {
          if (cancelled) return;
          const split = SplitText.create(element, {
            type: "lines",
            mask: "lines",
            linesClass: "text-reveal-line",
            autoSplit: true,
          });
          splits.add(split);
          const tween = gsap.from(split.lines, {
            yPercent: 110,
            duration: 0.85,
            stagger: 0.08,
            delay,
            ease: textRevealEase,
            onComplete: () => {
              split.revert();
              splits.delete(split);
              textTweens.delete(tween);
            },
          });
          textTweens.add(tween);
        };

        document.fonts.ready.then(() => {
          if (cancelled) return;
          revealText(document.getElementById("hero-title"), 0.1);
          document.querySelectorAll("main > section h2").forEach((element) => {
            textTriggers.push(
              ScrollTrigger.create({
                trigger: element,
                start: "top 88%",
                once: true,
                onEnter: () => revealText(element),
              }),
            );
          });
          ScrollTrigger.refresh();
        });

        gsap.from("[data-hero-intro] > *:not(h1)", {
          y: 28,
          opacity: 0,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          delay: 0.12,
        });

        gsap.to(".hero-media", {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        const reveals = gsap.utils.toArray("[data-reveal]");
        reveals.forEach((element) => {
          if (element.getBoundingClientRect().top < window.innerHeight) return;
          gsap.from(element, {
            y: 24,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          });
        });

        const failsafe = gsap.delayedCall(2.5, () => {
          gsap.set(reveals, { clearProps: "opacity,visibility,transform" });
        });

        return () => {
          cancelled = true;
          textTriggers.forEach((trigger) => trigger.kill());
          textTweens.forEach((tween) => tween.kill());
          splits.forEach((split) => split.revert());
          failsafe.kill();
        };
      });

      let refreshTimer;
      const observer = new ResizeObserver(() => {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      observer.observe(document.body);

      return () => {
        observer.disconnect();
        window.clearTimeout(refreshTimer);
        media.revert();
      };
    },
    { scope: root },
  );

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const onScroll = () => {
      const contact = document.getElementById("contact");
      setNearEnd(contact ? contact.getBoundingClientRect().top <= 90 : false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((section) => {
      sectionObserver.observe(section);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      sectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer;
    const hero = document.querySelector(".hero");
    const stop = () => {
      window.clearInterval(timer);
      timer = undefined;
    };
    const start = () => {
      if (!timer && !document.hidden) {
        timer = window.setInterval(() => {
          setActiveSlide((slide) => (slide + 1) % heroSlides.length);
        }, 6500);
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0.2 },
    );
    observer.observe(hero);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (galleryItem && !galleryDialog.current.open) {
      galleryDialog.current.showModal();
    }
    if (!galleryItem && galleryDialog.current.open) {
      galleryDialog.current.close();
    }
  }, [galleryItem]);

  useEffect(() => {
    if (articleOpen && !articleDialog.current.open) {
      articleDialog.current.showModal();
    }
    if (!articleOpen && articleDialog.current.open) {
      articleDialog.current.close();
    }
  }, [articleOpen]);

  const closeMenu = () => setMenuOpen(false);

  const switchTariff = (mode) => {
    setTariffMode(mode);
    setSelectedPlan(mode === "coworking" ? coworkingPlans[0] : privatePlans[0]);
    setWhatsappUrl("");
  };

  const handleEnquiry = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      "Hello Backyard! I’d like to enquire about a visit.",
      `Name: ${data.get("firstName")} ${data.get("lastName")}`.trim(),
      `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email")}`,
      `Plan: ${selectedPlan.name} — ${selectedPlan.price} for ${selectedPlan.duration}`,
      `Message: ${data.get("message") || "I’d like to know more."}`,
    ].join("\n");
    const url = `https://wa.me/917358458117?text=${encodeURIComponent(message)}`;
    setWhatsappUrl(url);
    const newWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (newWindow) newWindow.opener = null;
  };

  return (
    <div ref={root} className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className={`site-header ${nearEnd ? "is-hidden" : ""}`}>
        <a href="#top" className="header-logo" aria-label="Backyard home" onClick={closeMenu}>
          <Logo />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "is-active" : ""}
              aria-current={activeSection === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="button button--coral header-cta" href="#contact">Contact us</a>
        <button
          className="menu-button"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MenuIcon open={menuOpen} />
        </button>
      </header>

      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">
          {navItems.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>
              {label}
            </a>
          ))}
          <a href="#contact" onClick={closeMenu} tabIndex={menuOpen ? 0 : -1}>Contact us</a>
        </nav>
        <div className="mobile-socials">
          {socialLinks.slice(0, 2).map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" tabIndex={menuOpen ? 0 : -1}>
              {label}
            </a>
          ))}
        </div>
      </div>

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-main">
            <div className="hero-copy" data-hero-intro>
              <h1 id="hero-title">Whatever your idea needs.</h1>
              <p className="hero-lead">How ever. How much ever.</p>
              <p>
                Chennai’s first anti-café and its most resounding hello to a place that brings people,
                ideas, and the often-overlooked joy of their intersection together.
              </p>
              <div className="hero-actions">
                <a className="button button--ink" href="#experience">Find your corner</a>
                <a className="button button--outline" href="#tariffs">See space tariffs</a>
              </div>
            </div>
            <div className="hero-media" aria-live="off">
              {heroSlides.map((slide, index) => (
                <div
                  className={`hero-slide ${index === activeSlide ? "is-active" : ""}`}
                  key={slide.src}
                  aria-hidden={index !== activeSlide}
                >
                  <div className="hero-zoom">
                    <Image
                      src={slide.src}
                      alt={index === activeSlide ? slide.alt : ""}
                      fill
                      sizes="(max-width: 760px) 100vw, 58vw"
                      priority={index === 0}
                    />
                  </div>
                </div>
              ))}
              <div className="hero-dots" aria-label="Choose hero photograph">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.src}
                    type="button"
                    className={index === activeSlide ? "is-active" : ""}
                    aria-label={`Show photograph ${index + 1}`}
                    aria-pressed={index === activeSlide}
                    onClick={() => setActiveSlide(index)}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="hero-facts" aria-label="What Backyard offers">
            <div><strong>Unlimited coffee & tea</strong><span>Yes, it’s on us.</span></div>
            <div><strong>Wi-Fi that behaves</strong><span>Mostly yes.</span></div>
            <div><strong>Books & board games</strong><span>For a proper pause.</span></div>
            <div><strong>Adyar, Chennai</strong><span>Your third place.</span></div>
          </div>
        </section>

        <section className="panel about" id="about" aria-labelledby="about-title">
          <div className="about-grid">
            <div className="about-copy" data-reveal>
              <h2 id="about-title">People and ideas meet here.</h2>
              <p className="section-lead">
                Backyard is a space made for co-ideation, conversations, and simply… being.
              </p>
              <p>
                Born from the need for a place where ideas didn’t need permission and people didn’t
                need to “order something,” Backyard has grown into a community home: for sketchers
                in corners, founders scribbling on napkins, teams rehearsing, dreamers drifting,
                and anyone seeking stillness, caffeine, and connection.
              </p>
              <blockquote>
                A space that feels like a hug? <strong>Always.</strong>
              </blockquote>
              <p className="founder-note">
                For founder Akshaya, Backyard is a love letter to co-creation, human connection,
                and the magic that happens when people feel free to simply be themselves.
              </p>
            </div>
            <div className="about-collage" data-reveal>
              <div className="about-photo about-photo--main">
                <Image src="/images/courtyard.webp" alt="Backyard’s green outdoor courtyard" fill sizes="(max-width: 760px) 86vw, 34vw" />
              </div>
              <div className="about-photo about-photo--inset">
                <Image src="/images/work-table.webp" alt="A communal table inside Backyard" fill sizes="(max-width: 760px) 62vw, 24vw" />
              </div>
              <div className="about-note">
                <span>Not a café.</span>
                <span>Not just a coworking space.</span>
                <strong>A third place.</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="panel experience" id="experience" aria-labelledby="experience-title">
          <div className="section-heading section-heading--split" data-reveal>
            <h2 id="experience-title">Make yourself at home.</h2>
            <p>For who you are today, and who you want to be tomorrow.</p>
          </div>
          <div className="experience-explorer" data-reveal>
            <div className="experience-tabs" role="tablist" aria-label="Ways to use Backyard">
              {experiences.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={activeExperience === index}
                  aria-controls="experience-panel"
                  className={activeExperience === index ? "is-active" : ""}
                  onClick={() => setActiveExperience(index)}
                >
                  <span>{item.label}</span>
                  <span className="tab-plus" aria-hidden="true">+</span>
                </button>
              ))}
            </div>
            <div
              className={`experience-stage experience-stage--${experience.color}`}
              role="tabpanel"
              id="experience-panel"
              aria-labelledby={`tab-${experience.id}`}
            >
              <div className="experience-photo" key={experience.image}>
                <Image src={experience.image} alt={experience.alt} fill sizes="(max-width: 760px) 100vw, 38vw" />
              </div>
              <div className="experience-text" key={experience.id}>
                <h3>{experience.title}</h3>
                <p>{experience.text}</p>
                <a href="#contact" className="text-link">Tell us what you’re planning</a>
              </div>
            </div>
          </div>
        </section>

        <section className="panel tariffs" id="tariffs" aria-labelledby="tariffs-title">
          <div className="tariff-visual" data-reveal>
            <div className="tariff-photo">
              <Image src="/images/event-decor.webp" alt="Backyard arranged for a special gathering" fill sizes="(max-width: 760px) 100vw, 34vw" />
            </div>
            <div className="tariff-note">
              <h2 id="tariffs-title">Pay for time. <br />The rest’s on us.</h2>
              <p>Wi-Fi, unlimited caffeine, books, board games, and the possibility of good company.</p>
            </div>
          </div>
          <div className="tariff-content" data-reveal>
            <div className="tariff-switch" role="tablist" aria-label="Space access tariffs">
              <button
                type="button"
                role="tab"
                aria-selected={tariffMode === "coworking"}
                className={tariffMode === "coworking" ? "is-active" : ""}
                onClick={() => switchTariff("coworking")}
              >
                For the coworker
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tariffMode === "private"}
                className={tariffMode === "private" ? "is-active" : ""}
                onClick={() => switchTariff("private")}
              >
                For the private floor
              </button>
            </div>
            <div className="plan-list" role="tabpanel" aria-label={tariffMode === "coworking" ? "Coworking plans" : "Private floor tariffs"}>
              {plans.map((plan) => (
                <button
                  className={`plan-row ${selectedPlan.name === plan.name ? "is-selected" : ""}`}
                  type="button"
                  key={plan.name}
                  onClick={() => {
                    setSelectedPlan(plan);
                    setWhatsappUrl("");
                  }}
                  aria-pressed={selectedPlan.name === plan.name}
                >
                  <span className="plan-name">{plan.name}</span>
                  <span className="plan-duration">{plan.duration}</span>
                  <strong>{plan.price}</strong>
                  <span className="plan-check" aria-hidden="true">{selectedPlan.name === plan.name ? "Selected" : "Choose"}</span>
                </button>
              ))}
            </div>
            <div className="selection-bar" aria-live="polite">
              <div>
                <span>Your pick</span>
                <strong>{selectedPlan.name}</strong>
              </div>
              <a className="button button--ink" href="#contact">Ask about this plan</a>
            </div>
          </div>
        </section>

        <section className="panel gallery-section" id="gallery" aria-labelledby="gallery-title">
          <div className="section-heading section-heading--split" data-reveal>
            <h2 id="gallery-title">This is what “being” looks like.</h2>
            <p>Big gatherings, quiet tables, bright corners, and everything that grows gently in between.</p>
          </div>
          <div className="gallery-grid" data-reveal>
            {gallery.map((item, index) => (
              <button
                type="button"
                className="gallery-tile"
                key={item.src}
                onClick={() => setGalleryItem(item)}
                aria-label={`Open photograph: ${item.alt}`}
              >
                <Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 50vw, 33vw" />
                <span>{item.caption}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel thoughts" id="thoughts" aria-labelledby="thoughts-title">
          <div className="thoughts-copy" data-reveal>
            <h2 id="thoughts-title">Why time is the only thing on our menu.</h2>
            <p>
              Ever walked into a café and felt that tiny pinch of guilt for camping at a table too
              long with just one lonely cup of coffee? At Backyard, the real currency isn’t coffee.
              It’s time itself.
            </p>
            <button className="button button--yellow" type="button" onClick={() => setArticleOpen(true)}>
              Read the thought
            </button>
          </div>
          <div className="thoughts-visual" data-reveal>
            <div className="thoughts-photo thoughts-photo--coffee">
              <Image src="/images/coffee.webp" alt="Coffee and tea at Backyard" fill sizes="(max-width: 760px) 54vw, 22vw" />
            </div>
            <div className="thoughts-photo thoughts-photo--friends">
              <Image src="/images/friends.webp" alt="Friends taking a break together at Backyard" fill sizes="(max-width: 760px) 42vw, 18vw" />
            </div>
            <blockquote>You don’t buy drinks. <br /><strong>You buy time.</strong></blockquote>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="contact-grid">
            <div className="contact-info" data-reveal>
              <h2 id="contact-title">Come over. <br />Bring your jam.</h2>
              <p>Your cab, your date, your big idea—whatever your reason, our doors are a good place to arrive at.</p>
              <address>
                <strong>Backyard, Adyar</strong>
                53/23, 3rd Main Road, Gandhi Nagar,<br />
                Adyar, Chennai, Tamil Nadu 600020, India
              </address>
              <a className="contact-phone" href="tel:+917358458117">+91 73584 58117</a>
              <a
                className="button button--cyan"
                href="https://chat.whatsapp.com/CLXWrKlmLD57Amptm9e4X1"
                target="_blank"
                rel="noreferrer"
              >
                Join our WhatsApp community
              </a>
              <p className="community-note">It’s a close second for people who love us in person.</p>
            </div>
            <form className="enquiry-form" onSubmit={handleEnquiry} onChange={() => setWhatsappUrl("")} data-reveal>
              <h3>What are you thinking?</h3>
              <div className="form-row">
                <label>
                  <span>First name *</span>
                  <input name="firstName" type="text" autoComplete="given-name" required />
                </label>
                <label>
                  <span>Last name</span>
                  <input name="lastName" type="text" autoComplete="family-name" />
                </label>
              </div>
              <div className="form-row">
                <label>
                  <span>Phone *</span>
                  <input name="phone" type="tel" autoComplete="tel" required />
                </label>
                <label>
                  <span>Email *</span>
                  <input name="email" type="email" autoComplete="email" required />
                </label>
              </div>
              <label>
                <span>Your plan</span>
                <select
                  name="plan"
                  value={selectedPlan.name}
                  onChange={(event) => {
                    const plan = [...coworkingPlans, ...privatePlans].find((item) => item.name === event.target.value);
                    if (plan) setSelectedPlan(plan);
                  }}
                >
                  <optgroup label="For the coworker">
                    {coworkingPlans.map((plan) => <option key={plan.name} value={plan.name}>{plan.name} — {plan.price}</option>)}
                  </optgroup>
                  <optgroup label="For the private floor">
                    {privatePlans.map((plan) => <option key={plan.name} value={plan.name}>{plan.name} — {plan.price}</option>)}
                  </optgroup>
                </select>
              </label>
              <label>
                <span>Write a message</span>
                <textarea name="message" rows="3" placeholder="A workshop, a workday, a world-domination plan…" />
              </label>
              <button className="button button--coral form-submit" type="submit">Continue in WhatsApp</button>
              <p className="form-note">Your message opens in WhatsApp, ready for you to send. Nothing is sent automatically.</p>
              {whatsappUrl && (
                <a className="text-link whatsapp-fallback" href={whatsappUrl} target="_blank" rel="noreferrer">
                  Open your prepared WhatsApp message
                </a>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href="#top" className="footer-logo" aria-label="Back to the top"><Logo white /></a>
        <nav aria-label="Footer navigation">
          <a href="#experience">The Experience</a>
          <a href="#tariffs">Tariffs</a>
          <a href="#gallery">Gallery</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="footer-socials">
          {socialLinks.map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>{label}</a>
          ))}
        </div>
        <p>© {new Date().getFullYear()} Backyard</p>
      </footer>

      <a
        className={`floating-whatsapp ${nearEnd ? "is-hidden" : ""}`}
        href="https://wa.me/917358458117"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Backyard on WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .2 5.3.2 11.9c0 2.1.6 4.2 1.6 6L0 24l6.3-1.7a12 12 0 0 0 5.8 1.5C18.7 23.8 24 18.5 24 11.9c0-3.2-1.2-6.1-3.5-8.4Zm-8.4 18.3c-1.8 0-3.6-.5-5.2-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.9 9.9 0 1 1 8.5 4.6Zm5.4-7.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.2l-1 1.2c-.2.2-.4.2-.7.1-1.7-.8-3-1.8-4.2-4.1-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.6c.1.2 2.4 3.7 5.9 5.2 2.2.9 3 .9 4.1.8.7-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4Z" />
        </svg>
      </a>

      <dialog
        className="gallery-dialog"
        ref={galleryDialog}
        aria-label="Backyard photo viewer"
        onClose={() => setGalleryItem(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setGalleryItem(null);
        }}
      >
        {galleryItem && (
          <div className="gallery-dialog-inner">
            <button className="dialog-close" type="button" onClick={() => setGalleryItem(null)} aria-label="Close photograph">×</button>
            <div className="lightbox-image">
              <Image src={galleryItem.src} alt={galleryItem.alt} fill sizes="90vw" />
            </div>
            <p>{galleryItem.caption}</p>
            <div className="lightbox-dots" aria-label="Choose a photograph">
              {gallery.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  className={galleryItem.src === item.src ? "is-active" : ""}
                  onClick={() => setGalleryItem(item)}
                  aria-label={item.alt}
                  aria-pressed={galleryItem.src === item.src}
                />
              ))}
            </div>
          </div>
        )}
      </dialog>

      <dialog
        className="article-dialog"
        ref={articleDialog}
        aria-labelledby="article-title"
        onClose={() => setArticleOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setArticleOpen(false);
        }}
      >
        <article>
          <button className="dialog-close" type="button" onClick={() => setArticleOpen(false)} aria-label="Close article">×</button>
          <h2 id="article-title">Why Time Is the Only Thing on Our Menu</h2>
          <p className="article-intro">
            Ever walked into a café and felt that tiny pinch of guilt for camping at a table too long
            with just one lonely cup of coffee? We’ve all done it, stretching a cappuccino over three
            hours, giving it slow-motion sips, all while furiously typing like our lives depended on it.
            It’s a dance between productivity and pastry, and honestly, it gets awkward.
          </p>
          {articleSections.map((section) => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              <p>{section.text}</p>
            </section>
          ))}
          <p>And once you do, trust us: you’ll never look at a “regular café” the same way again.</p>
          <a className="button button--coral" href="#contact" onClick={() => setArticleOpen(false)}>Find your corner</a>
        </article>
      </dialog>
    </div>
  );
}
