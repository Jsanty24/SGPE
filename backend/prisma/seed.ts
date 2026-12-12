import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Limpiando base de datos...');
  await prisma.$transaction([
    prisma.historialEstado.deleteMany(),
    prisma.subtarea.deleteMany(),
    prisma.archivo.deleteMany(),
    prisma.archivoProyecto.deleteMany(),
    prisma.comentario.deleteMany(),
    prisma.mensajeChat.deleteMany(),
    prisma.notificacion.deleteMany(),
    prisma.tarea.deleteMany(),
    prisma.hito.deleteMany(),
    prisma.proyectoUsuario.deleteMany(),
    prisma.proyecto.deleteMany(),
    prisma.usuario.deleteMany(),
  ]);

  const hash = await bcrypt.hash('Admin123*', 12);

  console.log('👥 Creando usuarios...');
  const admin = await prisma.usuario.create({
    data: { codigo: 1, nombre: 'Martín Páez', correo: 'admin@sgpe.com', contrasena: hash, rol: 'ADMIN', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const gerente1 = await prisma.usuario.create({
    data: { codigo: 2, nombre: 'Laura Castillo', correo: 'laura@sgpe.com', contrasena: hash, rol: 'GERENTE', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const gerente2 = await prisma.usuario.create({
    data: { codigo: 3, nombre: 'Carlos Mendoza', correo: 'carlos@sgpe.com', contrasena: hash, rol: 'GERENTE', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const miembro1 = await prisma.usuario.create({
    data: { codigo: 4, nombre: 'Ana García', correo: 'ana@sgpe.com', contrasena: hash, rol: 'MIEMBRO', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const miembro2 = await prisma.usuario.create({
    data: { codigo: 5, nombre: 'Diego Rojas', correo: 'diego@sgpe.com', contrasena: hash, rol: 'MIEMBRO', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const miembro3 = await prisma.usuario.create({
    data: { codigo: 6, nombre: 'Sofía Herrera', correo: 'sofia@sgpe.com', contrasena: hash, rol: 'MIEMBRO', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const miembro4 = await prisma.usuario.create({
    data: { codigo: 7, nombre: 'Jorge Núñez', correo: 'jorge@sgpe.com', contrasena: hash, rol: 'MIEMBRO', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const cliente1 = await prisma.usuario.create({
    data: { codigo: 8, nombre: 'Ricardo Vidal', correo: 'ricardo@sgpe.com', contrasena: hash, rol: 'CLIENTE', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });
  const viewer1 = await prisma.usuario.create({
    data: { codigo: 9, nombre: 'Elena Torres', correo: 'elena@sgpe.com', contrasena: hash, rol: 'VIEWER', activo: true, estado: 'ACTIVO', emailVerificado: true },
  });

  const todos = [admin, gerente1, gerente2, miembro1, miembro2, miembro3, miembro4, cliente1, viewer1];
  const miembros = [miembro1, miembro2, miembro3, miembro4];

  const ahora = new Date();
  const f = (dias: number) => new Date(ahora.getTime() + dias * 86400000);
  const fv = (dias: number) => new Date(ahora.getTime() + dias * 86400000).toISOString();

  console.log('📁 Creando proyectos...');

  // PROYECTO 1 — ACTIVO, campaña en redes
  const p1 = await prisma.proyecto.create({
    data: {
      nombre: 'Campaña Navideña en Redes', descripcion: 'Campaña de diciembre en Instagram, Facebook y WhatsApp: fotos de los platos, piezas gráficas, reels y pauta en Meta Ads para llenar el restaurante en temporada.', cliente: 'Restaurante El Fogón', fechaInicio: f(-30), fechaFin: f(90), estado: 'ACTIVO', gerenteId: gerente1.id,
      miembros: { create: [{ usuarioId: miembro1.id }, { usuarioId: miembro2.id }, { usuarioId: miembro3.id }] },
    },
  });

  const crearTareas = async (proyectoId: string, asignados: typeof miembros, baseDias: number) => {
    const tareas = [
      { nombre: 'Brief y reunión con el cliente', desc: 'Reunión de arranque: objetivos de la temporada, promociones, público y presupuesto de pauta.', prioridad: 'ALTA', estado: 'TERMINADA', dias: 30, horasEst: 24, horasReales: 22, asignado: 0 },
      { nombre: 'Concepto creativo y moodboard', desc: 'Idea central de la campaña, tono de los mensajes, paleta navideña y referencias visuales aprobadas.', prioridad: 'ALTA', estado: 'TERMINADA', dias: 22, horasEst: 32, horasReales: 30, asignado: 0 },
      { nombre: 'Calendario de contenidos de diciembre', desc: 'Parrilla del mes: qué se publica cada día, en qué red y con qué formato (post, carrusel, reel, historia).', prioridad: 'ALTA', estado: 'TERMINADA', dias: 20, horasEst: 8, horasReales: 7, asignado: 1 },
      { nombre: 'Sesión de fotos de los platos', desc: 'Fotografía de los platos y bebidas de temporada en el local, con luz natural y decoración navideña.', prioridad: 'ALTA', estado: 'TERMINADA', dias: 15, horasEst: 16, horasReales: 18, asignado: 1 },
      { nombre: 'Diseño de piezas para Instagram', desc: '15 piezas: carruseles del menú navideño, promociones de cenas y anuncios de horarios especiales.', prioridad: 'ALTA', estado: 'EN_PROGRESO', dias: -5, horasEst: 40, horasReales: 15, asignado: 2 },
      { nombre: 'Edición de reels', desc: 'Cuatro reels cortos con los platos, el ambiente del local y el equipo de cocina, con música en tendencia.', prioridad: 'ALTA', estado: 'EN_PROGRESO', dias: -10, horasEst: 24, horasReales: 10, asignado: 0 },
      { nombre: 'Copys y hashtags', desc: 'Textos de cada publicación con llamado a reservar por WhatsApp y hashtags locales.', prioridad: 'MEDIA', estado: 'PENDIENTE', dias: 20, horasEst: 12, horasReales: 0, asignado: 1 },
      { nombre: 'Pauta en Meta Ads', desc: 'Configurar campañas de alcance y mensajes a WhatsApp, segmentadas por zona y edad, con el presupuesto aprobado.', prioridad: 'MEDIA', estado: 'PENDIENTE', dias: 25, horasEst: 8, horasReales: 0, asignado: 2 },
      { nombre: 'Aprobación final del cliente', desc: 'Enviar todas las piezas y reels al cliente y recoger sus ajustes antes de publicar.', prioridad: 'MEDIA', estado: 'PENDIENTE', dias: 35, horasEst: 20, horasReales: 0, asignado: 3 },
      { nombre: 'Programación de publicaciones', desc: 'Dejar programado todo el mes en Meta Business Suite según el calendario aprobado.', prioridad: 'BAJA', estado: 'PENDIENTE', dias: 45, horasEst: 16, horasReales: 0, asignado: 3 },
      { nombre: 'Informe de resultados', desc: 'Informe para el cliente: alcance, interacciones, mensajes recibidos y reservas generadas por la campaña.', prioridad: 'BAJA', estado: 'PENDIENTE', dias: 60, horasEst: 10, horasReales: 0, asignado: 1 },
      { nombre: 'Video para estados de WhatsApp', desc: 'Video vertical de 15 segundos con la promoción de la cena de Nochebuena para los estados del restaurante.', prioridad: 'MEDIA', estado: 'EN_REVISION', dias: -2, horasEst: 12, horasReales: 10, asignado: 2 },
    ];

    for (const t of tareas) {
      const tarea = await prisma.tarea.create({
        data: {
          nombre: t.nombre, descripcion: t.desc, prioridad: t.prioridad, estado: t.estado,
          fechaLimite: f(baseDias + t.dias), horasEstimadas: t.horasEst, horasReales: (t as any).horasReales,
          proyectoId, asignadoAId: t.dias >= 0 ? asignados[t.asignado].id : null,
          orden: 0,
        },
      });

      // Subtareas para algunas
      if (t.estado !== 'TERMINADA') {
        await prisma.subtarea.createMany({
          data: [
            { titulo: 'Revisar el brief', completada: true, tareaId: tarea.id },
            { titulo: 'Primera versión', completada: t.estado === 'EN_REVISION', tareaId: tarea.id },
            { titulo: 'Ajustes del cliente', completada: false, tareaId: tarea.id },
          ],
        });
      }

      // Historial de estados
      if (t.estado !== 'PENDIENTE') {
        await prisma.historialEstado.create({
          data: { tareaId: tarea.id, estadoAnterior: 'PENDIENTE', estadoNuevo: t.estado === 'TERMINADA' ? 'EN_PROGRESO' : t.estado, cambiadoPorId: asignados[t.asignado].id },
        });
        if (t.estado === 'TERMINADA') {
          await prisma.historialEstado.create({
            data: { tareaId: tarea.id, estadoAnterior: 'EN_PROGRESO', estadoNuevo: 'TERMINADA', cambiadoPorId: asignados[t.asignado].id },
          });
        }
        if (t.estado === 'EN_REVISION') {
          await prisma.historialEstado.create({
            data: { tareaId: tarea.id, estadoAnterior: 'EN_PROGRESO', estadoNuevo: 'EN_REVISION', cambiadoPorId: asignados[t.asignado].id },
          });
        }
      }

      // Comentarios en tareas no pendientes
      if (t.estado !== 'PENDIENTE') {
        await prisma.comentario.createMany({
          data: [
            { contenido: 'Arrancando. Ya revisé el brief y el manual de marca del cliente.', tareaId: tarea.id, autorId: asignados[t.asignado].id },
            { contenido: t.estado === 'TERMINADA' ? '✅ Listo. Quedó aprobado por el cliente.' : 'Avanzando. El cliente pidió cambiar los colores de dos piezas; ya quedaron ajustadas.', tareaId: tarea.id, autorId: asignados[t.asignado].id },
          ],
        });
      }
    }

    // Hitos
    await prisma.hito.createMany({
      data: [
        { titulo: 'Piezas aprobadas por el cliente', descripcion: 'Todas las piezas, reels y copys aprobados.', fecha: f(baseDias + 15), completado: false, proyectoId },
        { titulo: 'Lanzamiento de la campaña', descripcion: 'Arranca la pauta y la programación del mes.', fecha: f(baseDias + 45), completado: false, proyectoId },
        { titulo: 'Informe final', descripcion: 'Entrega del informe de resultados al cliente.', fecha: f(baseDias + 90), completado: false, proyectoId },
      ],
    });
  };

  await crearTareas(p1.id, [miembro1, miembro2, miembro3, miembro4], 0);

  // PROYECTO 2 — ACTIVO, identidad de marca
  const p2 = await prisma.proyecto.create({
    data: {
      nombre: 'Identidad de Marca', descripcion: 'Nueva identidad para el consultorio: logo, paleta, tipografías, manual de marca, papelería y aviso de fachada.', cliente: 'Clínica Dental Sonríe', fechaInicio: f(-60), fechaFin: f(120), estado: 'ACTIVO', gerenteId: gerente2.id,
      miembros: { create: [{ usuarioId: miembro1.id }, { usuarioId: miembro3.id }, { usuarioId: miembro4.id }] },
    },
  });

  await prisma.tarea.createMany({
    data: [
      { nombre: 'Investigación de la competencia', descripcion: 'Revisar cómo se presentan los consultorios de la ciudad para encontrar un estilo que los diferencie.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-40), horasEstimadas: 16, horasReales: 14, proyectoId: p2.id, asignadoAId: miembro3.id },
      { nombre: 'Tres propuestas de logo', descripcion: 'Bocetos y tres propuestas de logo presentadas a la doctora.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-35), horasEstimadas: 12, horasReales: 10, proyectoId: p2.id, asignadoAId: miembro3.id },
      { nombre: 'Paleta y tipografías', descripcion: 'Colores y tipografías de la marca, con pruebas en pantalla e impresas.', prioridad: 'ALTA', estado: 'EN_PROGRESO', fechaLimite: f(5), horasEstimadas: 20, horasReales: 8, proyectoId: p2.id, asignadoAId: miembro4.id },
      { nombre: 'Manual de marca', descripcion: 'Documento con usos correctos e incorrectos del logo, colores, tipografías y ejemplos de aplicación.', prioridad: 'ALTA', estado: 'EN_PROGRESO', fechaLimite: f(10), horasEstimadas: 24, horasReales: 6, proyectoId: p2.id, asignadoAId: miembro1.id },
      { nombre: 'Papelería', descripcion: 'Tarjetas de presentación, recetario, carné de citas y hoja membreteada.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(20), horasEstimadas: 30, horasReales: 0, proyectoId: p2.id, asignadoAId: miembro3.id },
      { nombre: 'Aviso de fachada', descripcion: 'Diseño del aviso luminoso y coordinación de la instalación con el proveedor.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(30), horasEstimadas: 10, horasReales: 0, proyectoId: p2.id, asignadoAId: miembro4.id },
      { nombre: 'Ajustes al logo elegido', descripcion: 'Aplicar los comentarios de la doctora a la propuesta elegida y preparar la versión final.', prioridad: 'ALTA', estado: 'EN_REVISION', fechaLimite: f(-3), horasEstimadas: 16, horasReales: 14, proyectoId: p2.id, asignadoAId: miembro1.id },
      { nombre: 'Plantillas para redes sociales', descripcion: 'Plantillas editables para publicaciones e historias con la nueva marca.', prioridad: 'BAJA', estado: 'PENDIENTE', fechaLimite: f(50), horasEstimadas: 8, horasReales: 0, proyectoId: p2.id, asignadoAId: miembro4.id },
    ],
  });

  // PROYECTO 3 — EN_PAUSA
  const p3 = await prisma.proyecto.create({
    data: {
      nombre: 'Página Web Corporativa', descripcion: 'Página web con los proyectos entregados, servicios, formulario de cotización y botón a WhatsApp. En pausa mientras el cliente envía las fotos.', cliente: 'Constructora Horizonte', fechaInicio: f(-90), fechaFin: f(60), estado: 'EN_PAUSA', gerenteId: gerente1.id,
      miembros: { create: [{ usuarioId: miembro2.id }, { usuarioId: miembro4.id }] },
    },
  });

  await prisma.tarea.createMany({
    data: [
      { nombre: 'Revisión de la web actual', descripcion: 'Qué funciona y qué no en la página que tienen hoy, y qué preguntan más los clientes.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-70), horasEstimadas: 8, horasReales: 7, proyectoId: p3.id, asignadoAId: miembro2.id },
      { nombre: 'Estructura y textos', descripcion: 'Mapa de la página y textos de inicio, servicios, proyectos y contacto.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-55), horasEstimadas: 20, horasReales: 22, proyectoId: p3.id, asignadoAId: miembro2.id },
      { nombre: 'Diseño de inicio y proyectos', descripcion: 'Diseño pensado primero para celular: portada, galería de proyectos entregados y servicios.', prioridad: 'ALTA', estado: 'EN_PROGRESO', fechaLimite: f(10), horasEstimadas: 24, horasReales: 12, proyectoId: p3.id, asignadoAId: miembro4.id },
      { nombre: 'Formulario de cotización', descripcion: 'Formulario corto que llega al correo y al WhatsApp del área comercial.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(30), horasEstimadas: 16, horasReales: 0, proyectoId: p3.id, asignadoAId: miembro4.id },
      { nombre: 'Fotos de proyectos entregados', descripcion: 'Recibir y editar las fotos de las obras terminadas para la galería.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(40), horasEstimadas: 12, horasReales: 0, proyectoId: p3.id, asignadoAId: miembro2.id },
    ],
  });

  // PROYECTO 4 — CERRADO
  const p4 = await prisma.proyecto.create({
    data: {
      nombre: 'Lanzamiento de Apertura', descripcion: 'Campaña de apertura del nuevo local: expectativa en redes, volantes, pendón, influencers locales y cubrimiento del evento.', cliente: 'Café Aroma', fechaInicio: f(-120), fechaFin: f(-10), estado: 'CERRADO', gerenteId: gerente2.id,
      miembros: { create: [{ usuarioId: miembro1.id }, { usuarioId: miembro3.id }] },
    },
  });

  await prisma.tarea.createMany({
    data: [
      { nombre: 'Estrategia de lanzamiento', descripcion: 'Plan de expectativa de dos semanas, mensajes clave y presupuesto.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-110), horasEstimadas: 8, horasReales: 6, proyectoId: p4.id, asignadoAId: miembro1.id },
      { nombre: 'Volantes y pendón', descripcion: 'Diseño e impresión de 2.000 volantes y el pendón de la entrada.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-90), horasEstimadas: 20, horasReales: 18, proyectoId: p4.id, asignadoAId: miembro3.id },
      { nombre: 'Influencers locales', descripcion: 'Invitar a cinco creadores de contenido de la ciudad a la apertura y coordinar sus publicaciones.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-60), horasEstimadas: 16, horasReales: 14, proyectoId: p4.id, asignadoAId: miembro1.id },
      { nombre: 'Cubrimiento del evento', descripcion: 'Fotos, video e historias en vivo el día de la apertura.', prioridad: 'MEDIA', estado: 'TERMINADA', fechaLimite: f(-30), horasEstimadas: 24, horasReales: 28, proyectoId: p4.id, asignadoAId: miembro3.id },
      { nombre: 'Informe de alcance', descripcion: 'Resumen para el cliente: alcance, nuevos seguidores y asistencia al evento.', prioridad: 'MEDIA', estado: 'TERMINADA', fechaLimite: f(-10), horasEstimadas: 8, horasReales: 10, proyectoId: p4.id, asignadoAId: miembro1.id },
    ],
  });

  // PROYECTO 5 — ACTIVO, redes mensuales
  const p5 = await prisma.proyecto.create({
    data: {
      nombre: 'Redes Sociales – Diciembre', descripcion: 'Gestión mensual de Instagram y Facebook: parrilla, 12 publicaciones, respuesta a mensajes y reporte de métricas.', cliente: 'Veterinaria Patitas', fechaInicio: f(-5), fechaFin: f(14), estado: 'ACTIVO', gerenteId: gerente1.id,
      miembros: { create: [{ usuarioId: miembro2.id }] },
    },
  });

  await prisma.tarea.createMany({
    data: [
      { nombre: 'Parrilla de contenidos', descripcion: 'Temas del mes: consejos de cuidado, jornada de vacunación, testimonios y fotos de pacientes.', prioridad: 'ALTA', estado: 'TERMINADA', fechaLimite: f(-2), horasEstimadas: 12, horasReales: 11, proyectoId: p5.id, asignadoAId: miembro2.id },
      { nombre: 'Diseño de 12 publicaciones', descripcion: 'Piezas del mes con la línea gráfica de la veterinaria.', prioridad: 'ALTA', estado: 'EN_PROGRESO', fechaLimite: f(3), horasEstimadas: 16, horasReales: 5, proyectoId: p5.id, asignadoAId: miembro2.id },
      { nombre: 'Campaña de vacunación', descripcion: 'Pieza y anuncio pagado para la jornada de vacunación del fin de mes.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(7), horasEstimadas: 8, horasReales: 0, proyectoId: p5.id, asignadoAId: miembro2.id },
      { nombre: 'Responder mensajes y comentarios', descripcion: 'Atención diaria de mensajes y comentarios, y paso de citas a recepción.', prioridad: 'BAJA', estado: 'PENDIENTE', fechaLimite: f(10), horasEstimadas: 4, horasReales: 0, proyectoId: p5.id, asignadoAId: miembro2.id },
      { nombre: 'Reporte mensual de métricas', descripcion: 'Alcance, seguidores nuevos, mensajes recibidos y publicaciones con mejor resultado.', prioridad: 'MEDIA', estado: 'PENDIENTE', fechaLimite: f(12), horasEstimadas: 6, horasReales: 0, proyectoId: p5.id, asignadoAId: miembro2.id },
    ],
  });

  // Hitos para proyectos sin hitos
  await prisma.hito.createMany({
    data: [
      { titulo: 'Logo aprobado', fecha: f(5), completado: true, proyectoId: p2.id },
      { titulo: 'Entrega del manual de marca', fecha: f(25), proyectoId: p2.id },
      { titulo: 'Instalación del aviso', fecha: f(90), proyectoId: p2.id },
      { titulo: 'Parrilla aprobada', fecha: f(10), proyectoId: p5.id },
      { titulo: 'Reporte del mes', fecha: f(14), proyectoId: p5.id },
    ],
  });

  // Miembros adicionales para visibilidad
  await prisma.proyectoUsuario.createMany({
    data: [
      { proyectoId: p1.id, usuarioId: miembro4.id },
      { proyectoId: p2.id, usuarioId: miembro2.id },
      { proyectoId: p2.id, usuarioId: cliente1.id },
      { proyectoId: p1.id, usuarioId: cliente1.id },
    ],
  });

  // Chat messages
  await prisma.mensajeChat.createMany({
    data: [
      { contenido: '¡Buen día, equipo! ¿Cómo vamos con las piezas de Instagram del Fogón?', proyectoId: p1.id, autorId: gerente1.id },
      { contenido: 'Van 9 de 15. Hoy termino los carruseles del menú navideño.', proyectoId: p1.id, autorId: miembro3.id },
      { contenido: '¡Genial! El cliente quiere ver todo junto el viernes para aprobar.', proyectoId: p1.id, autorId: gerente1.id },
      { contenido: 'Para el viernes necesitamos también los reels. @Ana, ¿cómo vas con eso?', proyectoId: p1.id, autorId: gerente1.id },
      { contenido: 'Ya tengo dos reels editados. El jueves en la tarde están los cuatro.', proyectoId: p1.id, autorId: miembro1.id },
    ],
  });

  // Notificaciones variadas para todos los usuarios
  console.log('🔔 Creando notificaciones...');

  const ahora2 = new Date();
  const hace = (horas: number) => new Date(ahora2.getTime() - horas * 3600000);

  await prisma.notificacion.createMany({
    data: [
      // Admin
      { usuarioId: admin.id, mensaje: '🎉 Bienvenido a SGPE! El sistema esta listo para gestionar tus proyectos.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: admin.id, mensaje: '📊 5 proyectos activos en el sistema. Revisa el dashboard para ver el progreso.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.2) },
      { usuarioId: admin.id, mensaje: '👥 Se han registrado 9 usuarios en la plataforma.', tipo: 'SISTEMA', leida: true, createdAt: hace(24) },

      // Laura (Gerente 1)
      { usuarioId: gerente1.id, mensaje: '🎉 Bienvenida a SGPE, Laura! Tienes 2 proyectos asignados como gerente.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: gerente1.id, mensaje: '✅ Ana Garcia marco como terminada "Brief y reunión con el cliente" en Campaña Navideña en Redes.', tipo: 'ESTADO_CAMBIO', referenciaId: 'task-1', referenciaType: 'tarea', leida: false, createdAt: hace(1) },
      { usuarioId: gerente1.id, mensaje: '✅ Ana Garcia marco como terminada "Concepto creativo y moodboard" en Campaña Navideña en Redes.', tipo: 'ESTADO_CAMBIO', referenciaId: 'task-2', referenciaType: 'tarea', leida: true, createdAt: hace(2) },
      { usuarioId: gerente1.id, mensaje: '🚀 La tarea "Diseño de piezas para Instagram" esta en progreso por Sofia Herrera.', tipo: 'ESTADO_CAMBIO', referenciaId: 'task-5', referenciaType: 'tarea', leida: false, createdAt: hace(3) },
      { usuarioId: gerente1.id, mensaje: '💬 Tienes 5 mensajes nuevos en el chat de Campaña Navideña en Redes.', tipo: 'CHAT_MENSAJE', leida: false, createdAt: hace(0.5) },
      { usuarioId: gerente1.id, mensaje: '📅 El hito "Piezas aprobadas por el cliente" vence en 15 dias en Campaña Navideña en Redes.', tipo: 'VENCIMIENTO', leida: false, createdAt: hace(0.3) },

      // Carlos (Gerente 2)
      { usuarioId: gerente2.id, mensaje: '🎉 Bienvenido a SGPE, Carlos! Tienes 2 proyectos como gerente.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: gerente2.id, mensaje: '✅ Jorge Nunez completo "Investigación de la competencia" en Identidad de Marca.', tipo: 'ESTADO_CAMBIO', leida: false, createdAt: hace(5) },
      { usuarioId: gerente2.id, mensaje: '🔍 "Ajustes al logo elegido" esta en revision por Ana Garcia.', tipo: 'ESTADO_CAMBIO', leida: false, createdAt: hace(4) },
      { usuarioId: gerente2.id, mensaje: '📅 El proyecto "Identidad de Marca" tiene fecha de entrega en 120 dias.', tipo: 'VENCIMIENTO', leida: true, createdAt: hace(48) },

      // Ana (Miembro 1)
      { usuarioId: miembro1.id, mensaje: '🎉 Bienvenida a SGPE, Ana! Estas asignada a 3 proyectos.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: miembro1.id, mensaje: '📋 Se te asigno "Edición de reels" en Campaña Navideña en Redes.', tipo: 'TAREA_ASIGNADA', referenciaId: 'task-6', referenciaType: 'tarea', leida: false, createdAt: hace(1) },
      { usuarioId: miembro1.id, mensaje: '📋 Nueva tarea: "Manual de marca" en Identidad de Marca.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(2) },
      { usuarioId: miembro1.id, mensaje: '💬 Laura Castillo te menciono en el chat: "@Ana, ¿cómo vas con eso?"', tipo: 'MENCION', leida: false, createdAt: hace(0.5) },
      { usuarioId: miembro1.id, mensaje: '📅 La tarea "Edición de reels" vencio hace 10 dias. Actualiza el estado.', tipo: 'VENCIMIENTO', referenciaId: 'task-6', referenciaType: 'tarea', leida: true, createdAt: hace(12) },

      // Diego (Miembro 2)
      { usuarioId: miembro2.id, mensaje: '🎉 Bienvenido a SGPE, Diego! Estas en 3 proyectos.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: miembro2.id, mensaje: '📋 Se te asigno "Pauta en Meta Ads" en Campaña Navideña en Redes.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(1) },
      { usuarioId: miembro2.id, mensaje: '📋 Nueva tarea: "Diseño de 12 publicaciones" en Redes Sociales – Diciembre.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(3) },
      { usuarioId: miembro2.id, mensaje: '✅ Tu tarea "Parrilla de contenidos" fue marcada como terminada.', tipo: 'ESTADO_CAMBIO', leida: true, createdAt: hace(4) },

      // Sofia (Miembro 3)
      { usuarioId: miembro3.id, mensaje: '🎉 Bienvenida a SGPE, Sofia! Estas en 3 proyectos.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: miembro3.id, mensaje: '📋 Se te asigno "Aprobación final del cliente" en Campaña Navideña en Redes.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(1) },
      { usuarioId: miembro3.id, mensaje: '📋 Nueva tarea: "Papelería" en Identidad de Marca.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(2) },
      { usuarioId: miembro3.id, mensaje: '📅 La tarea "Diseño de piezas para Instagram" esta proxima a vencer.', tipo: 'VENCIMIENTO', referenciaId: 'task-5', referenciaType: 'tarea', leida: false, createdAt: hace(0.3) },

      // Jorge (Miembro 4)
      { usuarioId: miembro4.id, mensaje: '🎉 Bienvenido a SGPE, Jorge! Estas en 3 proyectos.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: miembro4.id, mensaje: '📋 Se te asigno "Programación de publicaciones" en Campaña Navideña en Redes.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(1) },
      { usuarioId: miembro4.id, mensaje: '📋 Nueva tarea: "Aviso de fachada" en Identidad de Marca.', tipo: 'TAREA_ASIGNADA', leida: false, createdAt: hace(2) },

      // Cliente y Viewer
      { usuarioId: cliente1.id, mensaje: '🎉 Bienvenido a SGPE, Ricardo! Puedes ver los proyectos compartidos contigo.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
      { usuarioId: cliente1.id, mensaje: '📊 Se compartio contigo el proyecto "Campaña Navideña en Redes" para seguimiento.', tipo: 'SISTEMA', leida: false, createdAt: hace(1) },
      { usuarioId: viewer1.id, mensaje: '🎉 Bienvenida a SGPE, Elena! Tu rol es de solo lectura.', tipo: 'SISTEMA', leida: false, createdAt: hace(0.1) },
    ],
  });

  console.log('✅ Seed completado exitosamente!');
  console.log('');
  console.log('   Usuarios de prueba (contraseña: Admin123*):');
  console.log('   admin@sgpe.com     → Administrador');
  console.log('   laura@sgpe.com     → Gerente');
  console.log('   carlos@sgpe.com    → Gerente');
  console.log('   ana@sgpe.com       → Miembro');
  console.log('   diego@sgpe.com     → Miembro');
  console.log('   sofia@sgpe.com     → Miembro');
  console.log('   jorge@sgpe.com     → Miembro');
  console.log('   ricardo@sgpe.com   → Cliente');
  console.log('   elena@sgpe.com     → Visitante');
  console.log('');
  console.log('   5 proyectos | 35+ tareas en todos los estados');
  console.log('   Hitos próximos | Comentarios | Historial | Chat');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
