export interface OpcionPersona {
  id: number;
  etiqueta: string;
}

export interface PersonaBase {
  id: number;
  nombre: string;
  correo?: string;
}

export function armarOpcionesPersona(personas: PersonaBase[]): OpcionPersona[] {
  const repeticiones = new Map<string, number>();
  for (const p of personas) {
    const clave = p.nombre.trim().toLowerCase();
    repeticiones.set(clave, (repeticiones.get(clave) ?? 0) + 1);
  }
  return personas
    .map(p => {
      const repetido = (repeticiones.get(p.nombre.trim().toLowerCase()) ?? 0) > 1;
      return { id: p.id, etiqueta: repetido && p.correo ? `${p.nombre} · ${p.correo}` : p.nombre };
    })
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));
}
