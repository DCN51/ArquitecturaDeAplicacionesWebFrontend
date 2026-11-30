import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { Chatservice } from '../../../services/chatservice';
import { MensajeChatDTO } from '../../../models/MensajeChatDTO';
import { MensajeDTO } from '../../../models/MensajeDTO';
import { ChatRequestDTO } from '../../../models/ChatRequestDTO';

@Component({
  selector: 'app-sesionclinicachatcomponent',
  imports: [FormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './sesionclinicachatcomponent.html',
  styleUrl: './sesionclinicachatcomponent.css',
})
export class Sesionclinicachatcomponent implements OnInit {
  @ViewChild('conversacion') conversacion?: ElementRef<HTMLDivElement>;

  idSesion: number = 0;
  mensajes: MensajeChatDTO[] = [];   // la conversación vive solo en la pantalla
  texto: string = '';                // lo que el paciente está escribiendo
  escribiendo: boolean = false;      // la IA está respondiendo
  bloqueado: boolean = false;        // la sesión no existe o ya terminó
  mensaje: string = '';

  constructor(
    private scS: Sesionclinicaservice,
    private cS: Chatservice,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.idSesion = Number(this.route.snapshot.paramMap.get('id'));

    // Revisar que la sesión exista y siga en curso
    this.scS.listId(this.idSesion).subscribe({
      next: (data) => {
        if (data.estado !== 'en_curso') {
          this.bloquear('Esta sesión ya fue finalizada');
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.bloquear(err.status === 404 ? 'No existe la sesión' : 'Ocurrió un error al cargar la sesión');
        this.cdr.detectChanges();
      }
    });
  }

  enviarMensaje(): void {
    const texto = this.texto.trim();
    if (!texto || this.escribiendo || this.bloqueado) {
      return;
    }

    this.mensajes.push({ rol: 'paciente', texto: texto });
    this.texto = '';
    this.mensaje = '';
    this.escribiendo = true;
    this.bajarConversacion();

    const request: ChatRequestDTO = {
      mensajes: this.mensajes.slice(-20).map((m): MensajeDTO => ({
        rol: m.rol === 'ia' ? 'assistant' : 'user',
        texto: m.texto
      }))
    };

    this.cS.enviar(request).subscribe({
      next: (data) => {
        const respuesta = data?.respuesta?.trim();
        this.escribiendo = false;
        if (respuesta) {
          this.mensajes.push({ rol: 'ia', texto: respuesta });
        } else {
          this.devolverMensaje(texto);
          this.mensaje = 'El asistente no pudo responder ese mensaje. Intenta escribirlo de otra forma.';
        }
        this.bajarConversacion();
      },
      error: (err) => {
        console.log(err);
        this.escribiendo = false;
        this.devolverMensaje(texto);
        if (err.name === 'TimeoutError') {
          this.mensaje = 'El asistente está tardando más de lo normal. Intenta de nuevo en unos segundos.';
        } else if (err.status === 0) {
          this.mensaje = 'No pudimos conectarnos con el asistente. Revisa tu conexión e intenta de nuevo.';
        } else if (err.status === 401 || err.status === 403) {
          this.mensaje = 'Tu sesión expiró o no tienes permiso para usar el chat. Vuelve a iniciar sesión.';
        } else if (err.status === 429) {
          this.mensaje = 'Enviaste muchos mensajes seguidos. Espera un momento e intenta de nuevo.';
        } else {
          this.mensaje = 'El asistente no está disponible en este momento. Intenta de nuevo en unos segundos.';
        }
        this.cdr.detectChanges();
      }
    });
  }

  // Si falla, se quita el mensaje sin respuesta y se devuelve al campo para reintentar
  private devolverMensaje(texto: string): void {
    this.mensajes.pop();
    this.texto = texto;
  }

  // Enter envía; Shift + Enter hace salto de línea
  alPresionarEnter(evento: Event): void {
    const tecla = evento as KeyboardEvent;
    if (!tecla.shiftKey) {
      tecla.preventDefault();
      this.enviarMensaje();
    }
  }

  private bloquear(texto: string): void {
    this.bloqueado = true;
    this.mensaje = texto;
  }

  private bajarConversacion(): void {
    this.cdr.detectChanges();
    const caja = this.conversacion?.nativeElement;
    if (caja) {
      caja.scrollTop = caja.scrollHeight;
    }
  }
}
