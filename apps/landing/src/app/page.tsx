"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

type Feature = {
  title: string;
  text: string;
  icon: string;
  warm?: boolean;
};

const platformFeatures: Feature[] = [
  {
    title: "Reservas y agenda",
    text: "Calendario, disponibilidad y reservas en tiempo real.",
    icon: "M7 4h10M7 20h10M5 8h14v12H5zM8 2v4M16 2v4",
  },
  {
    title: "Clientes y documentación",
    text: "Información completa y documentos siempre organizados.",
    icon: "M5 5h14v14H5zM8 9h8M8 13h8M8 17h4",
  },
  {
    title: "Inmersiones y salidas",
    text: "Planifica inmersiones, barcos y guías sin complicaciones.",
    icon: "M3 15h18l-3 4H6zM6 11h12l-2 4H8z",
  },
  {
    title: "Cursos y formación",
    text: "Gestiona cursos, alumnos y certificaciones.",
    icon: "M4 9l8-4 8 4-8 4zM7 12v4c3 2 7 2 10 0v-4",
    warm: true,
  },
  {
    title: "Material y botellas",
    text: "Control de equipos, botellas y revisiones.",
    icon: "M9 4h6v16H9zM8 8h8M10 2h4",
  },
  {
    title: "Facturación y cobros",
    text: "Emite facturas, controla cobros y vencimientos.",
    icon: "M6 3h12v18H6zM9 9h6M9 13h6M9 17h4",
    warm: true,
  },
  {
    title: "Métricas y analítica",
    text: "Informes y KPIs para tomar mejores decisiones.",
    icon: "M5 19V9M12 19V5M19 19v-8",
  },
  {
    title: "Multidioma y permisos",
    text: "Trabaja en varios idiomas y con roles personalizados.",
    icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 4 3 14 0 18",
  },
  {
    title: "Venta, bonos y fidelización",
    text: "Bonos, packs y programas de fidelización.",
    icon: "M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15l-4.9 2.7.9-5.5-4-3.9 5.5-.8z",
    warm: true,
  },
  {
    title: "Actividades adicionales",
    text: "Snorkel, bautizos, turismo y servicios extra.",
    icon: "M4 14c4-5 12-5 16 0M6 17h12M9 11l3 6 3-6",
  },
  {
    title: "Stock y alquiler",
    text: "Inventario, tallas, alquileres y disponibilidad.",
    icon: "M4 8h16M7 8l5-4 5 4M6 8v11h12V8",
  },
  {
    title: "Gastos y proveedores",
    text: "Control de gastos, proveedores y pagos.",
    icon: "M4 7h16v10H4zM7 11h4M15 11h2",
  },
];

const aiFeatures: Feature[] = [
  {
    title: "Interpretación de informes",
    text: "Entiende tus datos clave y detecta tendencias al instante.",
    icon: "M6 18V8M12 18V4M18 18v-7",
  },
  {
    title: "Detección de necesidades",
    text: "Identifica carencias y oportunidades para tu centro.",
    icon: "M10 10a5 5 0 107.1 7.1L21 21",
  },
  {
    title: "Priorización de tareas",
    text: "Organiza lo importante y enfócate en lo que genera impacto.",
    icon: "M7 4h10v16H7zM9 9l2 2 4-4",
  },
  {
    title: "Generación de imágenes",
    text: "Crea imágenes para tu comunicación de forma rápida y fácil.",
    icon: "M4 6h16v12H4zM7 15l4-4 3 3 2-2 3 3",
  },
  {
    title: "Sugerencias operativas",
    text: "Recibe recomendaciones prácticas para optimizar tu día a día.",
    icon: "M12 3v3M7 7l-2-2M17 7l2-2M8 14a4 4 0 118 0c0 2-1 3-2 4H10c-1-1-2-2-2-4z",
    warm: true,
  },
];

const integrations = [
  "Stripe",
  "WhatsApp Business",
  "Google Calendar",
  "Google Drive",
  "Email",
  "Widget web",
];

const included = [
  "Funciones completas",
  "Actualizaciones incluidas",
  "Soporte especializado",
  "Multidioma",
  "Funciones con IA",
  "Migración gratuita",
  "1 mes gratis al registrarte",
  "Soporte recreativo y técnico",
];

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function CTAButton({
  children,
  variant = "primary",
  onClick,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "coral";
  onClick: () => void;
}) {
  return (
    <button className={`cta-button ${variant}`} type="button" onClick={onClick}>
      <span>{children}</span>
      {variant !== "secondary" && <span className="button-arrow">→</span>}
    </button>
  );
}

function EmailModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.includes("@")) return;
    setSent(true);
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="signup-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose}>
          Cerrar
        </button>
        <Image src="/assets/logo-divey.png" alt="Divey" width={180} height={64} className="modal-logo" />
        <h2 id="signup-title">Empieza con Divey</h2>
        {sent ? (
          <div className="modal-success">
            <p>Registro simulado listo para {email}.</p>
            <a href={`http://localhost:3000/register/continue?email=${encodeURIComponent(email)}&token=landing-dev`}>
              Continuar registro
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="landing-email">Email del centro</label>
            <input
              id="landing-email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="escribe@tuemail.com"
              required
            />
            <button type="submit">Solicitar acceso</button>
          </form>
        )}
      </section>
    </div>
  );
}

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const openSignup = () => setModalOpen(true);

  return (
    <main className="landing-page">
      <header className="site-header">
        <a href="#inicio" className="brand" aria-label="Divey">
          <Image src="/assets/logo-divey.png" alt="Divey" width={180} height={64} />
        </a>
        <nav aria-label="Principal">
          <a href="#producto">Producto</a>
          <a href="#funcionalidades">Funcionalidades</a>
          <a href="#ia">IA</a>
          <a href="#integraciones">Integraciones</a>
          <a href="#precio">Precio</a>
          <a href="#soporte">Soporte</a>
        </nav>
        <div className="header-actions">
          <CTAButton variant="secondary" onClick={openSignup}>
            Regístrate
          </CTAButton>
          <CTAButton onClick={openSignup}>Pruébalo ahora</CTAButton>
        </div>
      </header>

      <section id="inicio" className="hero section-shell">
        <div className="hero-copy">
          <p className="soft-badge">Software para centros de buceo</p>
          <h1>
            Todo tu centro
            <br />
            de buceo bajo
            <br />
            control<span>.</span>
          </h1>
          <p className="hero-lead">
            Gestiona reservas, cursos, clientes, salidas, cobros, stock,
            documentación y tareas desde una sola plataforma.
          </p>
          <p className="hero-proof">
            Menos papeleo, más control y mejores decisiones.
          </p>
          <div className="hero-actions">
            <CTAButton onClick={openSignup}>Pruébalo ahora</CTAButton>
            <CTAButton variant="secondary" onClick={openSignup}>
              Regístrate
            </CTAButton>
          </div>
        </div>
        <div className="hero-visual">
          <Image src="/assets/hero-dashboard.png" alt="Panel de control Divey" width={500} height={460} priority />
        </div>
        <div className="trust-strip" aria-label="Ventajas principales">
          {[
            "1 mes gratis al registrarte",
            "Multidioma",
            "Soporte especializado",
            "Migración gratuita",
            "Cumple con RGPD",
          ].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      <section id="producto" className="section-shell platform-section">
        <div className="section-heading">
          <p className="section-kicker">Todo en una plataforma</p>
          <h2>Todo lo que tu centro necesita, en un solo lugar</h2>
          <p>Centraliza y simplifica la operativa diaria de tu centro de buceo.</p>
        </div>
        <div className="feature-grid">
          {platformFeatures.map((feature) => (
            <article className={`feature-card ${feature.warm ? "warm" : ""}`} key={feature.title}>
              <div className="feature-icon">
                <Icon path={feature.icon} />
              </div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="split-section migration-section section-shell">
        <div>
          <p className="section-kicker">Fácil, rápido y sin coste</p>
          <h2>Migración e importación gratuita.</h2>
          <p>
            Importamos tus datos anteriores gratis, desde cualquier formato. Nos
            encargamos de todo.
          </p>
          <div className="format-row">
            {["Excel", "CSV", "XML", "Otros formatos"].map((format) => (
              <span key={format}>{format}</span>
            ))}
          </div>
          <CTAButton onClick={openSignup}>Regístrate</CTAButton>
        </div>
        <Image className="panel-image" src="/assets/import-assistant.png" alt="Asistente de importación" width={430} height={210} />
      </section>

      <section className="document-section section-shell">
        <article className="visual-card paper-card">
          <div>
            <h2>Convierte tu archivo en papel en una base de datos útil</h2>
            <p>
              Digitaliza declaraciones médicas, consentimientos, contratos y
              documentación de clientes en segundos.
            </p>
            <ul>
              <li>Menos papel</li>
              <li>Más seguridad</li>
              <li>Más control</li>
              <li>Documentación accesible</li>
            </ul>
          </div>
          <Image src="/assets/paper-stack.png" alt="Archivo físico de documentos" width={240} height={190} />
        </article>
        <article className="visual-card image-only">
          <Image src="/assets/client-docs.png" alt="Documentación de clientes" width={210} height={226} />
        </article>
        <article className="visual-card rgpd-card">
          <div>
            <h2>Cumple con RGPD</h2>
            <ul>
              <li>Almacenamiento cifrado</li>
              <li>Control de acceso por permisos</li>
              <li>Trazabilidad de accesos y cambios</li>
              <li>Documentación siempre accesible</li>
            </ul>
            <CTAButton variant="coral" onClick={openSignup}>
              Pruébalo ahora
            </CTAButton>
          </div>
          <Image src="/assets/rgpd-shield.png" alt="Seguridad RGPD" width={205} height={225} />
        </article>
      </section>

      <section className="wide-panels section-shell">
        <article>
          <Image src="/assets/bottles-maintenance.png" alt="Mantenimiento de material" width={440} height={165} />
          <div>
            <h2>Gastos, mantenimiento y estado del material</h2>
            <p>Gestiona compresores, inspecciones, retimbrados y revisiones.</p>
          </div>
        </article>
        <article>
          <Image src="/assets/stock-rental.png" alt="Control de stock y alquiler" width={430} height={165} />
          <div>
            <h2>Control de stock y alquiler</h2>
            <p>Inventario actualizado, tallas, disponibilidad y seguimiento.</p>
          </div>
        </article>
      </section>

      <section id="funcionalidades" className="activities-section section-shell">
        <div className="activities-copy">
          <p className="section-kicker coral">Expande tu oferta</p>
          <h2>Actividades adicionales para más experiencias</h2>
          <p>
            Snorkel, kayak, paddle surf y otras actividades que tus clientes
            recordarán más allá de la inmersión.
          </p>
        </div>
        <Image className="activities-grid-img" src="/assets/activities-grid.png" alt="Actividades adicionales" width={370} height={300} />
        <div className="activity-list-card">
          {[
            "Salidas de snorkel",
            "Kayak",
            "Paddle surf",
            "Actividades complementarias",
            "Reservas por actividad",
            "Control de participantes",
            "Ampliación de la oferta del centro",
            "Nuevas vías de ingresos",
          ].map((item) => (
            <span key={item}>{item}</span>
          ))}
          <CTAButton onClick={openSignup}>Ver actividades</CTAButton>
        </div>
      </section>

      <section className="sales-section section-shell">
        <div>
          <p className="section-kicker">Impulsa tus ingresos</p>
          <h2>Venta, bonos y fidelización</h2>
          <p>
            Bonos de inmersiones, packs, descuentos y sistemas de fidelización
            para aumentar la recurrencia y el valor de cada cliente.
          </p>
          <CTAButton variant="coral" onClick={openSignup}>
            Pruébalo ahora
          </CTAButton>
        </div>
        <Image className="panel-image" src="/assets/sales-dashboard.png" alt="Resumen de ventas y fidelización" width={335} height={246} />
        <div className="sales-list">
          {["Bonos y packs", "Descuentos", "Promociones", "Clientes recurrentes", "Control de ventas asociadas a clientes"].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      <section id="integraciones" className="integration-section section-shell">
        <div>
          <p className="section-kicker">Integración sin cambios</p>
          <h2>Conecta con tu web actual</h2>
          <p>
            Integra tu tienda, reservas, pagos online y solicitudes de actividad
            sin cambiar tu web existente.
          </p>
          <CTAButton onClick={openSignup}>Saber más</CTAButton>
        </div>
        <div className="steps">
          {[
            ["1. Tu web", "Tu sitio actual", "Experiencia de marca", "Catálogo de actividades"],
            ["2. Widget Divey", "Integración sencilla", "Reservas en tu web", "Pagos online seguros"],
            ["3. Divey", "Agenda y disponibilidad", "Gestión operativa", "Informes y control"],
          ].map(([title, ...items]) => (
            <article key={title}>
              <h3>{title}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="integration-row">
          {integrations.map((integration) => (
            <span key={integration}>{integration}</span>
          ))}
        </div>
      </section>

      <section id="ia" className="ai-section section-shell">
        <div className="ai-copy">
          <p className="section-kicker">Trabaja mejor, no más</p>
          <h2>IA útil para tu centro</h2>
          <p>
            Tu asistente inteligente para ahorrar tiempo y tomar mejores
            decisiones. La IA de Divey está pensada para ayudar en tareas
            prácticas del día a día.
          </p>
        </div>
        <div className="ai-grid">
          {aiFeatures.map((feature) => (
            <article className={`ai-card ${feature.warm ? "warm" : ""}`} key={feature.title}>
              <div className="feature-icon">
                <Icon path={feature.icon} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="precio" className="pricing-support section-shell">
        <article className="pricing-card">
          <p>Empieza por 19,95 € / mes + impuestos</p>
          <h2>
            19,95 € <span>/ mes + impuestos</span>
          </h2>
          <div className="price-tags">
            <span>Sin permanencia</span>
            <span>Cancela cuando quieras</span>
            <span>1 mes gratis al registrarte</span>
            <span>Migración gratuita</span>
          </div>
          <h3>Incluye</h3>
          <ul>
            {included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="price-actions">
            <CTAButton onClick={openSignup}>Regístrate</CTAButton>
            <CTAButton variant="secondary" onClick={openSignup}>
              Pruébalo ahora
            </CTAButton>
          </div>
        </article>
        <article id="soporte" className="support-card">
          <div>
            <h2>Soporte que conoce el sector</h2>
            <p>
              Nuestro equipo está formado por profesionales del buceo recreativo
              y técnico. Entendemos tu operativa.
            </p>
            <ul>
              <li>Soporte rápido y cercano</li>
              <li>Asistencia especializada</li>
              <li>Formación y onboarding</li>
              <li>Canales especializados</li>
              <li>Acompañamiento durante la implantación</li>
            </ul>
          </div>
          <Image src="/assets/support-agent.png" alt="Soporte Divey" width={245} height={225} />
        </article>
      </section>

      <section className="final-cta section-shell">
        <Image src="/assets/cta-ocean.png" alt="" aria-hidden="true" fill sizes="100vw" />
        <div>
          <h2>Empieza hoy con Divey</h2>
          <p>1 mes gratis. Migración gratuita. Gestión más clara para tu centro.</p>
          <div>
            <CTAButton variant="secondary" onClick={openSignup}>
              Regístrate
            </CTAButton>
            <CTAButton variant="coral" onClick={openSignup}>
              Pruébalo ahora
            </CTAButton>
          </div>
        </div>
      </section>

      <footer className="site-footer section-shell">
        <div>
          <Image src="/assets/logo-divey.png" alt="Divey" width={180} height={64} />
          <p>El software que entiende el día a día de tu centro de buceo.</p>
        </div>
        {[
          ["Producto", "Funcionalidades", "Precio", "Integraciones", "IA"],
          ["Soporte", "Centro de ayuda", "Soporte", "Formación", "Novedades"],
          ["Empresa", "Sobre Divey", "Blog", "Trabaja con nosotros", "Contacto"],
          ["Legal", "Términos y condiciones", "Privacidad", "Cookies"],
        ].map(([title, ...links]) => (
          <div key={title}>
            <h3>{title}</h3>
            {links.map((link) => (
              <a key={link} href="#inicio">
                {link}
              </a>
            ))}
          </div>
        ))}
      </footer>

      <EmailModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </main>
  );
}
