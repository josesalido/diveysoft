"use client";

import Image from "next/image";
import React from "react";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="divey-login-shell">
      <div className="divey-login-grid">
        {children}
        <section className="divey-hero" aria-label="Divey">
          <div className="divey-hero-content">
            <Image
              src="/assets/divey/CirculoCoralTransparent.png"
              alt=""
              width={74}
              height={60}
              className="divey-hero-emblem"
              style={{ height: "auto" }}
              priority
            />
            <Image
              src="/assets/divey/LogotipoDiveyTransparent.png"
              alt="Divey"
              width={300}
              height={107}
              className="divey-hero-logo"
              style={{ height: "auto" }}
              priority
            />
            <Image
              src="/assets/divey/SeparadorTransparent.png"
              alt=""
              width={222}
              height={15}
              className="divey-hero-separator"
              style={{ width: 222, height: 15 }}
              priority
            />
            <p className="divey-hero-copy">
              ¿Harto de aplicaciones genéricas adaptadas?
              <br />
              Por fin, alguien ha pensado en nosotros,
              <br />
              los centros de buceo. Desarrollado por buceadores
              <br />y profesionales del sector.
            </p>
          </div>
        </section>
      </div>
      <button className="divey-floating-brand" aria-label="Divey">
        <Image
          src="/assets/divey/CirculoCoralTransparent.png"
          alt=""
          width={34}
          height={28}
          style={{ height: "auto" }}
        />
      </button>
    </main>
  );
}
