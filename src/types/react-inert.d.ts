// React 18 ainda não tipifica o atributo `inert` (suportado pelos browsers).
// Usar inert="" para ativar e undefined para remover.
import 'react';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    inert?: '' | undefined;
  }
}
