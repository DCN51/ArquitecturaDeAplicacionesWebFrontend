import { Component, OnDestroy, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FraseDTO } from '../../models/FraseDTO';
import { Fraseservice } from '../../services/fraseservice';
import { Loginservice } from '../../services/loginservice';

@Component({
  selector: 'app-frasediacomponent',
  templateUrl: './frasediacomponent.html',
  styleUrl: './frasediacomponent.css',
})
export class Frasediacomponent implements OnInit, OnDestroy {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private frases: FraseDTO[] = [];
  private indice = 0;
  private intervalo: ReturnType<typeof setInterval> | null = null;
  private cambio: ReturnType<typeof setTimeout> | null = null;

  frase = signal<FraseDTO | null>(null);
  visible = signal(true);

  constructor(private fraseService: Fraseservice, private loginService: Loginservice) { }

  ngOnInit(): void {
    if (!this.isBrowser || !this.loginService.hasAnyRole(['PACIENTE'])) {
      return;
    }
    this.fraseService.list().subscribe({
      next: (data) => {
        this.frases = (data ?? []).filter((f) => !!f?.texto);
        if (this.frases.length === 0) {
          return;
        }
        this.indice = 0;
        this.frase.set(this.frases[0]);
        if (this.frases.length > 1) {
          this.intervalo = setInterval(() => this.siguiente(), 10000);
        }
      },
      error: () => {
        this.frase.set(null);
      },
    });
  }

  ngOnDestroy(): void {
    if (this.intervalo) {
      clearInterval(this.intervalo);
    }
    if (this.cambio) {
      clearTimeout(this.cambio);
    }
  }

  private siguiente(): void {
    this.visible.set(false);
    this.cambio = setTimeout(() => {
      this.indice = (this.indice + 1) % this.frases.length;
      this.frase.set(this.frases[this.indice]);
      this.visible.set(true);
    }, 500);
  }
}
