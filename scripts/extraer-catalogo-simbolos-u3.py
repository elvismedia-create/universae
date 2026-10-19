"""Recorta las 139 entradas de las tablas de simbología del PDF U3."""
from pathlib import Path
import json
import unicodedata
import fitz

root = Path(__file__).resolve().parents[1]
pdf = root / 'pdfs/T3 - Máquinas Eléctricas/U3 Interpretación de documentación técnica en máquinas eléctricas.pdf'
out = root / 'assets/simbolos-maquinas-u3-completo'
out.mkdir(parents=True, exist_ok=True)

# Cada fila conserva las dos columnas originales del PDF. None indica celda vacía.
tables = [
    ('Corrientes y conexiones', 4, [778, 829, 881, 932, 983, 1034, 1085, 1136], [
        ('Corriente continua', 'Derivación'), ('Corriente alterna', 'Derivación doble'),
        ('Corriente rectificada', 'Cruce de conductores sin conexión'),
        ('Corriente alterna trifásica de 50 Hz', 'Bornas'), ('Tierra', 'Regletero con referencia de bornas'),
        ('Masa', 'Conexión por contacto deslizante'), ('Tierra de protección', 'Clavija y toma'),
        ('Tierra sin ruido', None),
    ], (240, 312), (492, 570), 44),
    ('Conductores', 5, [224, 278, 331, 390, 443], [
        ('Conductor de circuito auxiliar', 'Conductor de protección (PE)'),
        ('Conductor de circuito de potencia', 'Conductores apantallados'),
        ('Conductores de línea trifásica', 'Conductores apantallados (representación unifilar)'),
        ('Representación unifilar de línea bipolar', 'Conductores trenzados'),
        ('Conductor neutro (N)', None),
    ], (242, 309), (495, 566), 48),
    ('Protecciones', 5, [596, 650, 704, 760, 824, 895, 976, 1068], [
        ('Cortacircuito fusible', 'Relé de sobreintensidad de efecto térmico'),
        ('Cortacircuito fusible con percutor', 'Relé de sobreintensidad de efecto magnético'),
        ('Limitador de sobretensiones', 'Relé de máxima intensidad'),
        ('Pararrayos', 'Relé de máxima tensión'),
        ('Interruptor magnetotérmico unipolar', 'Relé de mínima tensión'),
        ('Interruptor magnetotérmico bipolar', 'Relé de falta de tensión trifásico'),
        ('Interruptor magnetotérmico tripolar', 'Relé de accionamiento por frecuencia'),
        ('Interruptor diferencial bipolar', None),
    ], (240, 314), (493, 569), 66),
    ('Mandos mecánicos', 6, [232, 291, 343, 396, 449, 507, 562, 616, 670, 725, 776, 827, 878], [
        ('Accionamiento restringido', 'Mando sensible a la proximidad'),
        ('Mando por pulsador con retorno automático', 'Accionamiento por roce'),
        ('Mando por tirador con retorno automático', 'Mando sensible a la proximidad de un imán'),
        ('Mando con retención (interruptores)', 'Detector de proximidad capacitivo'),
        ('Accionamiento por palanca', 'Detector de proximidad inductivo'),
        ('Accionamiento por palanca con maneta', 'Detector fotoeléctrico (sistema réflex)'),
        ('Accionamiento con llave', 'Mando por interruptor horario'),
        ('Accionamiento con manivela', 'Detector de presencia'),
        ('Pulsador de desenganche automático', 'Accionamiento por presión (presostato)'),
        ('Mando por roldana (final de carrera)', 'Accionamiento por un número de sucesos'),
        ('Mando por leva y roldana', 'Accionamiento por caudal'),
        ('Control mediante motor eléctrico', 'Accionamiento por nivel de fluido (flotador)'),
        ('Control por acumulación de energía mecánica', None),
    ], (240, 307), (492, 567), 48),
    ('Contactos', 7, [241, 326, 412, 489, 559, 627], [
        ('Contacto abierto NA (de cierre)', 'Pulsador cerrado en reposo'),
        ('Contacto cerrado NC (de apertura)', 'Pulsador abierto en reposo'),
        ('Contacto conmutado', 'Interruptor'),
        ('Contacto abierto con solape', 'Contacto temporizado con retardo a la apertura'),
        ('Contacto cerrado con solape', 'Contacto temporizado con retardo al cierre'),
        ('Contacto de apertura y cierre con solape', None),
    ], (240, 310), (493, 569), 64),
    ('Bobinas', 7, [792, 851, 910, 968, 1028, 1086], [
        ('Bobina en general', 'Bobina de relé de remanencia'),
        ('Bobina de dos arrollamientos', 'Bobina de relé de enclavamiento mecánico'),
        ('Bobina con retardo al accionamiento', 'Bobina de relé polarizado'),
        ('Bobina con retraso a la desconexión', 'Bobina de relé intermitente'),
        ('Bobina con retraso a la conexión y a la desconexión', 'Electroválvulas'),
        ('Bobina de relé alternativo o relevador de mando', None),
    ], (241, 313), (493, 570), 55),
    ('Máquinas eléctricas', 8, [244, 320, 397, 474, 551, 624], [
        ('Transformador de tensión', 'Generador de corriente continua'),
        ('Transformador de intensidad', 'Motor de corriente continua'),
        ('Generador de corriente continua con imán', 'Motor asíncrono trifásico de rotor en cortocircuito'),
        ('Generador de corriente alterna con imán', 'Motor asíncrono trifásico con rotor bobinado'),
        ('Motor universal', 'Motor asíncrono trifásico con sondas de termistancias'),
        ('Motor de corriente continua con imán', 'Motor monofásico de corriente alterna'),
    ], (240, 310), (495, 570), 67),
    ('Señalización', 8, [785, 844, 904, 963], [
        ('Lámpara de señalización o alumbrado', 'Timbre'),
        ('Lámpara con indicación de color o tipo de gas', 'Zumbador'),
        ('Dispositivo luminoso intermitente', 'Sirena'),
        ('Lámpara de neón', 'Bocina'),
    ], (240, 310), (495, 570), 55),
    ('Nomenclatura', 9, [239, 305, 356, 421, 509, 596, 676, 749, 807, 865, 945], [
        ('Interruptores de potencia, disyuntores y seccionadores', 'Convertidores de medidas, sondas y elementos fotoeléctricos'),
        ('Resistencias de ajuste, NTC y PTC', 'Condensadores'),
        ('Interruptores, selectores, pulsadores y conmutadores', 'Elementos monoestables y aparatos de cinta magnética'),
        ('Transformadores de potencia, intensidad y tensión', 'Alumbrado y calefacción'),
        ('Rectificadores, convertidores y moduladores', 'Fusibles, limitadores de sobretensión y relés de protección'),
        ('Tubos de vacío, diodos, transistores y tiristores', 'Generadores, convertidores de frecuencia y baterías'),
        ('Hilos de conexión, cables y bornes de distribución', 'Aparatos de señalización, baterías y generadores'),
        ('Regletas de bornes, tiras de terminales y clavijas de prueba', 'Contactores de potencia y relés auxiliares'),
        ('Electroválvulas, embragues y frenos eléctricos', 'Bobinas y reactancias'),
        ('Simulador de cable y filtro de cristal', 'Motores, actuadores y electroválvulas'),
        ('Combinaciones de aparatos y amplificadores', 'Pilotos, avisadores acústicos e indicadores de alarmas'),
    ], (266, 318), (525, 569), 46),
    ('Designación de elementos', 10, [225, 276, 328, 379, 430, 481, 532, 583, 634, 684, 717], [
        ('Fase 1 de corriente alterna · negro', None),
        ('Fase 2 de corriente alterna · marrón', None),
        ('Fase 3 de corriente alterna · gris', None),
        ('Neutro de corriente alterna · azul', None),
        ('Conductor de protección · amarillo y verde', None),
        ('Positivo de corriente continua · rojo', None),
        ('Negativo de corriente continua · negro', None),
        ('Neutro de corriente continua · azul', None),
        ('Conductor neutro a tierra · amarillo y verde', None),
        ('Masa en general', None), ('Tierra en general', None),
    ], (492, 564), None, 37),
]

doc = fitz.open(pdf)
catalogue = []
for family, page, centres, rows, left, right, height in tables:
    assert len(centres) == len(rows), family
    entries = []
    for row, (centre, pair) in enumerate(zip(centres, rows), 1):
        for side, label in enumerate(pair):
            if label is None:
                continue
            x0, x1 = left if side == 0 else right
            family_slug = ''.join(char for char in unicodedata.normalize('NFKD', family.lower()) if not unicodedata.combining(char)).replace(' ', '-')
            slug = f'p{page}-{family_slug}-{row:02d}-{side}'
            clip = fitz.Rect(x0 / 1.5, (centre - height/2) / 1.5, x1 / 1.5, (centre + height/2) / 1.5)
            doc[page - 1].get_pixmap(matrix=fitz.Matrix(3, 3), clip=clip, alpha=False).save(out / f'{slug}.png')
            entries.append([slug, page, label])
    catalogue.append({'name': family, 'entries': entries})

(root / 'data-maquinas-u3-catalogo.js').write_text(
    '/* Catálogo exhaustivo de las tablas del PDF de Máquinas U3. */\n'
    'window.MAQUINAS_U3_CATALOGO = ' + json.dumps(catalogue, ensure_ascii=False, separators=(',', ':')) + ';\n',
    encoding='utf8',
)
(root / 'maquinas-u3-cache-manifest.js').write_text(
    '/* Imágenes originales del catálogo U3 para el uso sin conexión. */\n'
    'self.MAQUINAS_U3_CACHE_ASSETS = '
    + json.dumps([f'./assets/simbolos-maquinas-u3-completo/{entry[0]}.png'
                  for group in catalogue for entry in group['entries']], separators=(',', ':')) + ';\n',
    encoding='utf8',
)
print(f'{sum(len(group["entries"]) for group in catalogue)} entradas en {len(catalogue)} familias')
