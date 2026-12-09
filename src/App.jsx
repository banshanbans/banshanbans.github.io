import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  CrosshairSimple,
  EnvelopeSimple,
  GithubLogo,
  MagnifyingGlassPlus,
  X,
} from "@phosphor-icons/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import content from "./data/portfolio-content.json";

gsap.registerPlugin(ScrollTrigger);

const ui = {
  en: {
    skip: "Skip to content",
    navigation: "Primary navigation",
    index: "Index",
    about: "About",
    language: "中文",
    languageLabel: "View this page in Chinese",
    fieldNote: "Field Note · 2026.12",
    fieldIndex: "Project field notes",
    selectedWork: "Selected Work",
    fourSystems: "Four systems. One way of thinking.",
    selectedWorkAction: "Selected Work",
    openProject: "Open project",
    viewRepository: "View repository",
    privateBuild: "Private build · public code is not linked",
    sourceUnavailable: "Research materials are not published as a code repository",
    alsoBuilt: "Also built",
    aboutTitle: "I like software that leaves the reasoning visible.",
    aboutBody:
      "Across campus cafés, home safety, policy experiments, and native AI learning tools, I keep returning to the same question: can a complex system show people what happened, why it happened, and what they can do next?",
    github: "GitHub",
    back: "Back to index",
    role: "Role",
    status: "Status",
    caseStudy: "Case study",
    problem: "Problem",
    built: "What I built",
    why: "Why it matters",
    systemNotes: "System notes",
    tools: "Tools",
    recognition: "Recognition",
    visualRecord: "Visual record",
    frames: "frames",
    inspectFrame: "Inspect full size",
    closeLightbox: "Close",
    prevFrame: "Previous frame",
    nextFrame: "Next frame",
    lightboxHint: "← / → navigate · ESC close",
    copyEmail: "Copy",
    copiedEmail: "Copied",
    copyEmailLabel: "Copy email address",
    copiedAnnouncement: "Email address copied to clipboard",
    nextProject: "Next project",
    footer: "Built as a bilingual field index.",
    visualAlt: (project) => `${project.name} project visual`,
  },
  zh: {
    skip: "跳到主要内容",
    navigation: "主要导航",
    index: "索引",
    about: "关于",
    language: "EN",
    languageLabel: "View this page in English",
    fieldNote: "现场记录 · 2026.12",
    fieldIndex: "项目现场记录",
    selectedWork: "精选项目",
    fourSystems: "四个系统，一种思考方式。",
    selectedWorkAction: "精选项目",
    openProject: "打开项目",
    viewRepository: "查看仓库",
    privateBuild: "私有项目 · 不提供公开代码链接",
    sourceUnavailable: "研究材料暂未作为代码仓库公开",
    alsoBuilt: "其他项目",
    aboutTitle: "我喜欢让推理过程保持可见的软件。",
    aboutBody:
      "从校园咖啡店、居家安全、政策推演到原生 AI 课堂工具，我反复追问同一个问题：复杂系统能否让人看见发生了什么、为什么发生，以及下一步能做什么？",
    github: "GitHub",
    back: "返回索引",
    role: "角色",
    status: "状态",
    caseStudy: "项目案例",
    problem: "问题",
    built: "我构建了什么",
    why: "为什么重要",
    systemNotes: "系统要点",
    tools: "工具",
    recognition: "荣誉",
    visualRecord: "视觉记录",
    frames: "张",
    inspectFrame: "查看大图",
    closeLightbox: "关闭",
    prevFrame: "上一张",
    nextFrame: "下一张",
    lightboxHint: "← / → 切换 · ESC 关闭",
    copyEmail: "复制",
    copiedEmail: "已复制",
    copyEmailLabel: "复制邮箱地址",
    copiedAnnouncement: "邮箱地址已复制到剪贴板",
    nextProject: "下一个项目",
    footer: "一个双语的现场索引。",
    visualAlt: (project) => `${project.name} 项目视觉资料`,
  },
};

function languageFromPath(pathname) {
  return pathname === "/zh" || pathname.startsWith("/zh/") ? "zh" : "en";
}

function pathWithoutLanguage(pathname) {
  if (pathname === "/zh" || pathname === "/zh/") return "/";
  return pathname.startsWith("/zh/") ? pathname.slice(3) : pathname;
}

function localizedPath(pathname, language) {
  const bare = pathWithoutLanguage(pathname) || "/";
  return language === "zh" ? `/zh${bare === "/" ? "/" : bare}` : bare;
}

function homePath(language) {
  return language === "zh" ? "/zh/" : "/";
}

function projectPath(project, language) {
  return `${homePath(language)}work/${project.slug}/`;
}

function t(value, language) {
  return value?.[language] ?? value?.en ?? value;
}

function imageData(image) {
  return typeof image === "string" ? { src: image } : image;
}

function externalLinkProps(url) {
  return url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
}

function publicLinkLabel(label, language) {
  if (language === "en") return label;
  return { Resume: "简历", Email: "邮箱" }[label] ?? label;
}

function emailFromLinks(links) {
  const emailLink = (links ?? []).find((link) => link.url?.startsWith("mailto:"));
  return emailLink ? emailLink.url.slice("mailto:".length) : null;
}

function CopyEmailButton({ email, language, compact = false }) {
  const labels = ui[language];
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement("textarea");
        input.value = email;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }, [email]);

  return (
    <button
      type="button"
      className={`copy-email-btn${compact ? " is-compact" : ""}${copied ? " is-copied" : ""}`}
      onClick={handleCopy}
      aria-label={`${labels.copyEmailLabel}: ${email}`}
      title={email}
    >
      {copied ? <Check aria-hidden="true" weight="bold" /> : <Copy aria-hidden="true" />}
      <span>{copied ? labels.copiedEmail : labels.copyEmail}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? labels.copiedAnnouncement : ""}
      </span>
    </button>
  );
}

function ResponsiveImage({ image, language, alt = "", priority = false, decorative = false }) {
  const source = imageData(image);
  const resolvedAlt = decorative ? "" : t(source.alt, language) || alt;

  return (
    <picture>
      {source.srcset?.avif && <source type="image/avif" srcSet={source.srcset.avif} sizes={source.sizes} />}
      {source.srcset?.webp && <source type="image/webp" srcSet={source.srcset.webp} sizes={source.sizes} />}
      <img
        src={source.src}
        srcSet={source.srcset?.webp}
        sizes={source.sizes}
        alt={resolvedAlt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}

function Lightbox({ project, activeIndex, onClose, onStep, language }) {
  const labels = ui[language];
  const closeButtonRef = useRef(null);
  const image = project.images[activeIndex];
  const source = imageData(image);
  const total = project.images.length;
  const caption = source.caption ? t(source.caption, language) : `${project.name} · ${activeIndex + 1}`;
  const alt = t(source.alt, language) || `${labels.visualAlt(project)} ${activeIndex + 1}`;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (total > 1 && event.key === "ArrowRight") {
        event.preventDefault();
        onStep(1);
      } else if (total > 1 && event.key === "ArrowLeft") {
        event.preventDefault();
        onStep(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, onStep, total]);

  return (
    <div
      className={`lightbox-backdrop accent-${project.accent}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} — ${caption}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox-shell">
        <div className="lightbox-header">
          <div className="lightbox-meta">
            <span className="lightbox-index">
              {project.index}.{String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <span className="lightbox-caption">{caption}</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="lightbox-btn"
            onClick={onClose}
            aria-label={labels.closeLightbox}
          >
            <span>{labels.closeLightbox}</span>
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="lightbox-stage">
          <ResponsiveImage image={image} language={language} alt={alt} priority />
        </div>

        <div className="lightbox-footer">
          <span className="lightbox-hint">{total > 1 ? labels.lightboxHint : "ESC"}</span>
          {total > 1 && (
            <div className="lightbox-nav">
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => onStep(-1)}
                aria-label={labels.prevFrame}
              >
                <ArrowLeft aria-hidden="true" />
                <span>{labels.prevFrame}</span>
              </button>
              <button
                type="button"
                className="lightbox-btn"
                onClick={() => onStep(1)}
                aria-label={labels.nextFrame}
              >
                <span>{labels.nextFrame}</span>
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function useEntranceMotion(rootRef, routeKey) {
  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .from("[data-hero-name]", { y: 20, autoAlpha: 0, duration: 0.56 })
        .from("[data-hero-copy]", { y: 14, autoAlpha: 0, duration: 0.46 }, "-=0.34");

      const fieldPanels = gsap.utils.toArray("[data-field-panel]");
      if (fieldPanels.length) {
        timeline.from(fieldPanels, { y: 16, autoAlpha: 0, stagger: 0.055, duration: 0.4 }, "-=0.22");
      }

      const diagonal = gsap.utils.toArray("[data-diagonal]");
      if (diagonal.length) {
        timeline.from(diagonal, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.54 }, "-=0.45");
      }

      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 18,
          autoAlpha: 0,
          duration: 0.46,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 92%", once: true },
        });
      });
    }, rootRef);

    return () => context.revert();
  }, [rootRef, routeKey]);
}

function SiteNav({ language, pathname }) {
  const labels = ui[language];
  const alternate = language === "en" ? "zh" : "en";
  const root = homePath(language);

  return (
    <header className="site-nav">
      <a className="brand-mark" href={root} aria-label="Jin Dian home">JD</a>
      <nav className="nav-links" aria-label={labels.navigation}>
        <a href={`${root}#work`}>{labels.index}</a>
        <a href={`${root}#about`}>{labels.about}</a>
      </nav>
      <a
        className="language-switch"
        href={localizedPath(pathname, alternate)}
        hrefLang={alternate === "zh" ? "zh-CN" : "en"}
        aria-label={labels.languageLabel}
      >
        <span className={language === "en" ? "is-active" : ""}>EN</span>
        <span aria-hidden="true"> / </span>
        <span className={language === "zh" ? "is-active" : ""}>中文</span>
      </a>
    </header>
  );
}

function FieldPanel({ project, language, priority = false }) {
  const labels = ui[language];
  return (
    <a
      className={`field-panel accent-${project.accent}`}
      href={projectPath(project, language)}
      data-field-panel
      aria-label={`${labels.openProject}: ${project.name}`}
    >
      <div className="field-panel-label">
        <span>{project.index}</span>
        <span>// {t(project.domain, language)}</span>
      </div>
      <figure className={`field-visual visual-${project.slug}`}>
        <ResponsiveImage
          image={project.images[0]}
          language={language}
          priority={priority}
          decorative
        />
      </figure>
      <span className="field-open" aria-hidden="true"><ArrowDownRight weight="regular" /></span>
    </a>
  );
}

function ProjectCard({ project, language }) {
  const labels = ui[language];
  return (
    <article className={`project-card accent-${project.accent}`}>
      <a href={projectPath(project, language)} className="project-card-link">
        <div className="project-card-heading">
          <span className="project-number">{project.index}</span>
          <ArrowUpRight aria-hidden="true" />
        </div>
        <h3>{project.name}</h3>
        <p className="project-card-eyebrow">{t(project.eyebrow, language)}</p>
        <p className="project-card-summary">{t(project.shortCopy, language)}</p>
        {project.recognitionShort ? (
          <span className="project-card-recognition">{t(project.recognitionShort, language)}</span>
        ) : project.milestoneShort ? (
          <span className="project-card-milestone">{t(project.milestoneShort, language)}</span>
        ) : null}
        <div className={`project-card-image card-visual-${project.slug}`}>
          <ResponsiveImage image={project.images[0]} language={language} decorative />
        </div>
        <span className="project-card-cta">
          {labels.openProject}
          <ArrowRight aria-hidden="true" />
        </span>
      </a>
    </article>
  );
}

function HomePage({ language, pathname }) {
  const labels = ui[language];
  const { profile, projects, alsoBuilt } = content;
  const email = emailFromLinks(profile.publicLinks);
  const headline = language === "zh" ? (profile.headlineZh ?? profile.headline) : profile.headline;
  const rootRef = useRef(null);
  useEntranceMotion(rootRef, `home-${language}`);

  return (
    <div className="site-frame" ref={rootRef}>
      <a className="skip-link" href="#main">{labels.skip}</a>
      <SiteNav language={language} pathname={pathname} />
      <main id="main">
        <section className="field-hero" aria-labelledby="hero-title">
          <div className="identity-block" data-hero-name>
            <h1 id="hero-title">
              <span>{profile.name.toUpperCase()} /</span>
              <span lang="zh-CN">{profile.nameZh}</span>
            </h1>
            <p className="headline">{headline}</p>
            <p className="field-note">{labels.fieldNote}</p>
            <CrosshairSimple className="registration-mark registration-one" aria-hidden="true" />
            <CrosshairSimple className="registration-mark registration-two" aria-hidden="true" />
          </div>

          <div className="thesis-block" data-hero-copy>
            {language === "zh" ? (
              <>
                <p className="thesis-primary thesis-zh-primary" lang="zh-CN">{profile.heroThesis.zh}</p>
                <p className="thesis-secondary thesis-en-secondary" lang="en">{profile.heroThesis.en}</p>
              </>
            ) : (
              <>
                <p className="thesis-primary thesis-en">{profile.heroThesis.en}</p>
                <p className="thesis-secondary thesis-zh" lang="zh-CN">{profile.heroThesis.zh}</p>
              </>
            )}
            <div className="current-note">
              <ArrowRight aria-hidden="true" />
              <p>{t(profile.currentNote, language)}</p>
            </div>
            <div className="hero-actions" aria-label={labels.navigation}>
              <a href="#work">
                {labels.selectedWorkAction}<ArrowDownRight aria-hidden="true" />
              </a>
              {(profile.publicLinks ?? []).map((link) => (
                <span key={link.url} className="hero-action-group">
                  <a href={link.url} {...externalLinkProps(link.url)}>
                    {publicLinkLabel(link.label, language)}<ArrowUpRight aria-hidden="true" />
                  </a>
                  {link.url.startsWith("mailto:") && email && (
                    <CopyEmailButton email={email} language={language} compact />
                  )}
                </span>
              ))}
            </div>
            <div className="time-scale" aria-hidden="true">
              <span>09:00</span><span>13:10</span><span>17:30</span><span>21:00</span>
            </div>
          </div>
          <span className="hero-diagonal" data-diagonal aria-hidden="true" />
        </section>

        <section className="field-stage" aria-label={labels.fieldIndex}>
          {projects.map((project, index) => (
            <FieldPanel key={project.id} project={project} language={language} priority={index === 0} />
          ))}
        </section>

        <section className="selected-work" id="work" aria-labelledby="selected-work-title">
          <div className="section-rule">
            <span className="bracket" aria-hidden="true">[</span>
            <h2 id="selected-work-title">{labels.selectedWork}</h2>
            <ArrowRight aria-hidden="true" />
          </div>
          <p className="section-thesis">{labels.fourSystems}</p>
          <div className="project-grid">
            {projects.map((project) => <ProjectCard key={project.id} project={project} language={language} />)}
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-index" data-reveal>
            <span>05</span><span>// {labels.about}</span>
          </div>
          <div className="about-copy" data-reveal>
            <h2 id="about-title">{labels.aboutTitle}</h2>
            <p>{labels.aboutBody}</p>
          </div>
          <div className="also-built" data-reveal>
            <h3>{labels.alsoBuilt}</h3>
            <ul>
              {alsoBuilt.map((project) => (
                <li key={project.name}>
                  {project.repository ? (
                    <a href={project.repository} target="_blank" rel="noreferrer">
                      <span><strong>{project.name}</strong><small>{t(project.description, language)}</small></span>
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : (
                    <span><strong>{project.name}</strong><small>{t(project.description, language)}</small></span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter language={language} />
    </div>
  );
}

function SiteFooter({ language }) {
  const labels = ui[language];
  const email = emailFromLinks(content.profile.publicLinks);

  return (
    <footer className="site-footer">
      <p>{labels.footer}</p>
      <div className="footer-links">
        {(content.profile.publicLinks ?? []).map((link) => (
          <span key={link.url} className="footer-link-group">
            <a href={link.url} {...externalLinkProps(link.url)}>
              {link.label === "GitHub" && <GithubLogo aria-hidden="true" />}
              {link.label === "Email" && <EnvelopeSimple aria-hidden="true" />}
              {publicLinkLabel(link.label, language)}
            </a>
            {link.url.startsWith("mailto:") && email && (
              <CopyEmailButton email={email} language={language} compact />
            )}
          </span>
        ))}
      </div>
    </footer>
  );
}

function ProjectPage({ project, language, pathname }) {
  const labels = ui[language];
  const rootRef = useRef(null);
  const triggerRefs = useRef([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const projects = content.projects;
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const nextProject = projects[(currentIndex + 1) % projects.length];
  useEntranceMotion(rootRef, `${project.id}-${language}`);

  const closeLightbox = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev !== null) {
        window.requestAnimationFrame(() => triggerRefs.current[prev]?.focus());
      }
      return null;
    });
  }, []);

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + project.images.length) % project.images.length;
      });
    },
    [project.images.length],
  );

  return (
    <div className={`site-frame project-page accent-${project.accent}`} ref={rootRef}>
      <a className="skip-link" href="#main">{labels.skip}</a>
      <SiteNav language={language} pathname={pathname} />
      <main id="main">
        <section className="project-hero">
          <a className="back-link" href={`${homePath(language)}#work`}>
            <ArrowLeft aria-hidden="true" />{labels.back}
          </a>
          <div className="project-hero-index" data-hero-name>
            <span>{project.index}</span><span>// {t(project.domain, language)}</span>
          </div>
          <div className="project-hero-copy" data-hero-copy>
            <p>{t(project.eyebrow, language)}</p>
            <h1>{project.name}</h1>
            <p className="project-intro">{t(project.detailIntro, language)}</p>
          </div>
          <div className="project-meta" data-hero-copy>
            <dl>
              <div><dt>{labels.role}</dt><dd>{t(project.role, language)}</dd></div>
              <div><dt>{labels.status}</dt><dd>{t(project.status, language)}</dd></div>
              {project.recognition && (
                <div>
                  <dt>{labels.recognition}</dt>
                  <dd className="meta-recognition">{t(project.recognition, language)}</dd>
                </div>
              )}
            </dl>
            {project.repository ? (
              <a className="repository-link" href={project.repository} target="_blank" rel="noreferrer">
                <GithubLogo aria-hidden="true" />{labels.viewRepository}<ArrowUpRight aria-hidden="true" />
              </a>
            ) : (
              <p className="repository-note">
                {project.id === "socialdog" || project.id === "classecho" ? labels.privateBuild : labels.sourceUnavailable}
              </p>
            )}
          </div>
        </section>

        <section className="case-study" aria-labelledby="case-study-title">
          <div className="case-study-heading" data-reveal>
            <span>{project.index}A</span>
            <h2 id="case-study-title">{labels.caseStudy}</h2>
          </div>
          <dl className="case-study-grid">
            {[
              [labels.problem, project.caseStudy.problem],
              [labels.built, project.caseStudy.built],
              [labels.why, project.caseStudy.why],
            ].map(([label, copy], index) => (
              <div key={label} data-reveal>
                <dt><span>{String(index + 1).padStart(2, "0")}</span>{label}</dt>
                <dd>{t(copy, language)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`project-gallery gallery-${project.slug}`} aria-labelledby="visual-record-title">
          <div className="gallery-heading" data-reveal>
            <h2 id="visual-record-title">{labels.visualRecord}</h2>
            <span>{String(project.images.length).padStart(2, "0")} {labels.frames}</span>
          </div>
          <div className="gallery-grid">
            {project.images.map((image, index) => (
              <figure key={imageData(image).src} data-reveal>
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  type="button"
                  className="gallery-trigger"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`${labels.inspectFrame}: ${t(imageData(image).caption, language) || `${project.name} ${index + 1}`}`}
                >
                  <ResponsiveImage
                    image={image}
                    language={language}
                    alt={`${labels.visualAlt(project)} ${index + 1}`}
                    priority={index === 0}
                  />
                  <span className="gallery-zoom-badge" aria-hidden="true">
                    <MagnifyingGlassPlus />
                    <span>{labels.inspectFrame}</span>
                  </span>
                </button>
                <figcaption>
                  <span>{project.index}.{String(index + 1).padStart(2, "0")}</span>
                  {imageData(image).caption && <span>{t(imageData(image).caption, language)}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="project-system" aria-labelledby="system-notes-title">
          <div className="system-heading" data-reveal>
            <h2 id="system-notes-title">{labels.systemNotes}</h2>
            <p>{t(project.shortCopy, language)}</p>
          </div>
          <ol className="feature-list">
            {t(project.features, language).map((feature, index) => (
              <li key={feature} data-reveal>
                <span>{String(index + 1).padStart(2, "0")}</span><p>{feature}</p>
              </li>
            ))}
          </ol>
          <div className="tool-list" data-reveal>
            <h3>{labels.tools}</h3>
            <ul>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
          </div>
          {project.recognition && (
            <div className="recognition-note" data-reveal>
              <span>{labels.recognition}</span><p>{t(project.recognition, language)}</p>
            </div>
          )}
        </section>

        <a className="next-project" href={projectPath(nextProject, language)} data-reveal>
          <span>{labels.nextProject}</span>
          <strong>{nextProject.index} {nextProject.name}</strong>
          <ArrowRight aria-hidden="true" />
        </a>
      </main>
      <SiteFooter language={language} />
      {lightboxIndex !== null && (
        <Lightbox
          project={project}
          activeIndex={lightboxIndex}
          onClose={closeLightbox}
          onStep={stepLightbox}
          language={language}
        />
      )}
    </div>
  );
}

export function App() {
  const pathname = window.location.pathname;
  const language = languageFromPath(pathname);
  const projectSlug = useMemo(() => {
    const match = pathWithoutLanguage(pathname).match(/^\/work\/([^/]+)\/?$/);
    return match?.[1] ?? null;
  }, [pathname]);
  const project = projectSlug ? content.projects.find((item) => item.slug === projectSlug) : null;

  useLayoutEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    const homeTitle = language === "zh"
      ? "金典 — AI 产品构建者与软件工程师"
      : "Jin Dian — AI Product Builder & Software Engineer";
    const homeDescription = language === "zh"
      ? "金典是一名计算机科学本科生，构建让复杂决策变得可见、可用的 AI 产品与软件系统。"
      : "Jin Dian is a Computer Science undergraduate building AI products and software systems that make complex decisions visible.";
    document.title = project ? `${project.name} — ${language === "zh" ? "金典" : "Jin Dian"}` : homeTitle;
    const description = project ? t(project.detailIntro, language) : homeDescription;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [language, project]);

  if (projectSlug && !project) {
    window.location.replace(homePath(language));
    return null;
  }

  return project ? (
    <ProjectPage project={project} language={language} pathname={pathname} />
  ) : <HomePage language={language} pathname={pathname} />;
}
