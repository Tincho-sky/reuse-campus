/**
 * Punto de arranque de la aplicación Angular standalone.
 * Monta el componente raíz App usando la configuración definida en appConfig.
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
