"""Recorta símbolos y figuras reales del PDF de Máquinas Eléctricas U4."""

from pathlib import Path
import fitz

root = Path(__file__).resolve().parents[1]
pdf = root / 'pdfs/T3 - Máquinas Eléctricas/U4 Construcción de transformadores eléctricos de pequeña potencia.pdf'
output = root / 'assets/simbolos-maquinas-u4'
output.mkdir(parents=True, exist_ok=True)

# Página física, recorte en coordenadas de la vista del PDF al 150 %.
clips = {
    'transformador-tension': (8, 408, 666, 573, 762),
    'transformador-separado': (8, 408, 765, 573, 855),
    'transformador-trifasico': (8, 408, 858, 573, 937),
    'transformador-estrella-triangulo': (8, 408, 940, 573, 1019),
    'autotransformador': (8, 408, 1021, 573, 1107),
    'partes-transformador': (4, 170, 505, 590, 757),
    'nucleo-acorazado': (5, 191, 418, 582, 704),
    'chapas-acorazado': (5, 613, 552, 845, 717),
    'transformador-aceite': (6, 55, 625, 841, 1148),
    'autotransformador-foto': (8, 615, 207, 841, 443),
    'abaco-seccion': (16, 207, 574, 576, 1012),
    'abaco-espiras': (17, 218, 388, 563, 701),
    'abaco-hilo-secundario': (18, 215, 320, 571, 571),
    'abaco-hilo-primario': (18, 206, 691, 575, 1012),
}

document = fitz.open(pdf)
for name, (page, left, top, right, bottom) in clips.items():
    rect = fitz.Rect(left / 1.5, top / 1.5, right / 1.5, bottom / 1.5)
    document[page - 1].get_pixmap(matrix=fitz.Matrix(2.4, 2.4), clip=rect, alpha=False).save(output / f'{name}.png')
print(f'{len(clips)} figuras extraídas del PDF U4')
