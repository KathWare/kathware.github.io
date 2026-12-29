# Demo pública de KathWare WorkSpace

Versión inicial: 1.5.0 (fuente `v1.5.0` de [KathWare/WorkSpace](https://github.com/KathWare/WorkSpace)).

El HTML es generado a partir de la versión estable y el JSON ficticio `examples/workspace-demo.json`. No incluye datos privados. Se aísla la base local, precarga el ejemplo y restringe conexiones a servicios externos; IA y Dropbox no están disponibles. La demo permite editar registros y definiciones, simular reglas y exportar una copia local. El botón de restablecimiento restaura registros, sesiones y configuración de la demo; no borra borradores independientes.

Para actualizar con la nueva estable, obtener el HTML y ejemplo del tag oficial, ejecutar `node build-demo.mjs WorkSpace.html workspace-demo.json index.html` y probar carga, persistencia, reinicio y accesibilidad antes de subir `WorkSpace/index.html` y `WorkSpace/workspace-demo.json`. No modificar instalaciones de la aplicación ni el portal principal.
