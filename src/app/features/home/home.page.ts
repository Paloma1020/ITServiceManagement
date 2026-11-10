import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="home-shell">
      <header class="site-header">
        <a class="brand" routerLink="/" aria-label="Bitcare, inicio">
          <span class="brand-mark" aria-hidden="true">b</span>
          <span>bitcare</span>
        </a>
        <nav class="header-actions" aria-label="Acceso">
          <a class="button button-quiet" routerLink="/login">Iniciar sesión</a>
          <a class="button button-primary" routerLink="/register">Crear cuenta</a>
        </nav>
      </header>
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow"><span class="status-dot"></span> Cuidado conectado, equipos coordinados</span>
          <h1>Más tiempo para cuidar.<br /><span>Menos fricción para todos.</span></h1>
          <p>Un espacio sencillo para que pacientes y equipos de atención estén siempre en sintonía.</p>
          <div class="hero-actions">
            <a class="button button-primary button-large" routerLink="/register">Empezar ahora <span aria-hidden="true">→</span></a>
            <a class="text-link" routerLink="/login">Ya tengo una cuenta</a>
          </div>
          <div class="trust-note"><span aria-hidden="true">✦</span> Una experiencia más humana para el cuidado diario</div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="art-glow"></div>
          <div class="art-card art-card-main">
            <div class="art-card-head"><span class="art-icon">+</span><span class="art-menu">•••</span></div>
            <div class="art-avatar"></div>
            <span class="art-line art-line-wide"></span>
            <span class="art-line art-line-short"></span>
            <div class="art-pill">Todo en orden <span>✓</span></div>
          </div>
          <div class="art-card art-card-float"><span class="float-icon">✳</span><div><b>Atención coordinada</b><small>Un equipo, un mismo espacio</small></div></div>
          <span class="art-sparkle sparkle-one">✦</span><span class="art-sparkle sparkle-two">✳</span>
        </div>
      </section>
      <footer class="home-footer"><span>Bitcare</span><span>Un espacio hecho para cuidar mejor.</span></footer>
    </main>
  `,
})
export class HomePage {}
