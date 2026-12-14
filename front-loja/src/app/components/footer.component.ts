import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">Sandra Cakes</div>
          <p>Consulte o catálogo atualizado da loja.</p>
        </div>
        <div>
          <h3>Navegação</h3>
          <a routerLink="/">Início</a>
          <a routerLink="/catalogo">Cardápio</a>
          <a routerLink="/agendamento">Agendamento</a>
          <a routerLink="/encomendas">Encomendas</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Sandra Cakes</span>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
