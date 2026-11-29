"""Build Word files (for upload to Google Docs) from a unit's Markdown sources.

Usage: python3 build_docs.py <unit source folder> <output folder>

- \\newpage becomes a page break.
- Table columns that hold mostly numbers or dollar amounts are right-aligned.
- Every table gets borders, full page width, and a shaded header row.
"""
import re
import subprocess
import sys
from pathlib import Path

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

PAGE_BREAK = '```{=openxml}\n<w:p><w:r><w:br w:type="page"/></w:r></w:p>\n```'
NUMERIC = re.compile(r'^\**[−-]?\$?[\d,]+(\.\d+)?%?\**$')


def align_tables(md: str) -> str:
    lines = md.split('\n')
    i = 0
    while i < len(lines) - 1:
        if lines[i].startswith('|') and re.match(r'^\|(\s*:?-{3,}:?\s*\|)+$', lines[i + 1]):
            j = i + 2
            while j < len(lines) and lines[j].startswith('|'):
                j += 1
            rows = [[c.strip() for c in l.strip('|').split('|')] for l in lines[i + 2:j]]
            ncol = lines[i].count('|') - 1
            seps = [c.strip() for c in lines[i + 1].strip('|').split('|')]
            for c in range(ncol):
                vals = [r[c] for r in rows if c < len(r) and r[c]]
                if vals and sum(bool(NUMERIC.match(v)) for v in vals) / len(vals) >= 0.6:
                    seps[c] = '---:'
            lines[i + 1] = '|' + '|'.join(seps) + '|'
            i = j
        else:
            i += 1
    return '\n'.join(lines)


PAGE_WIDTH_TWIPS = 9360  # 6.5 inches of text width


def size_columns(table) -> None:
    """Give each column a width in proportion to its longest text (capped), so labels don't wrap."""
    ncol = len(table.columns)
    longest = [12] * ncol
    for row in table.rows:
        for c, cell in enumerate(row.cells[:ncol]):
            words = cell.text.split()
            longest_word = max((len(w) for w in words), default=0)
            longest[c] = max(longest[c], min(len(cell.text), 28), longest_word + 5)
    total = sum(longest)
    widths = [int(PAGE_WIDTH_TWIPS * n / total) for n in longest]
    grid = table._tbl.tblGrid
    for c, col in enumerate(grid.findall(qn('w:gridCol'))):
        col.set(qn('w:w'), str(widths[c]))
    for row in table.rows:
        for c, cell in enumerate(row.cells[:ncol]):
            tcPr = cell._tc.get_or_add_tcPr()
            old = tcPr.find(qn('w:tcW'))
            if old is not None:
                tcPr.remove(old)
            tcw = OxmlElement('w:tcW')
            tcw.set(qn('w:w'), str(widths[c]))
            tcw.set(qn('w:type'), 'dxa')
            tcPr.insert(0, tcw)


def border_tables(path: Path) -> None:
    doc = Document(path)
    for table in doc.tables:
        tblPr = table._tbl.tblPr
        for tag in ('w:tblBorders', 'w:tblW'):
            old = tblPr.find(qn(tag))
            if old is not None:
                tblPr.remove(old)
        width = OxmlElement('w:tblW')
        width.set(qn('w:w'), '5000')
        width.set(qn('w:type'), 'pct')
        tblPr.append(width)
        borders = OxmlElement('w:tblBorders')
        for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
            el = OxmlElement(f'w:{edge}')
            el.set(qn('w:val'), 'single')
            el.set(qn('w:sz'), '4')
            el.set(qn('w:color'), '999999')
            borders.append(el)
        tblPr.append(borders)
        size_columns(table)
        for cell in table.rows[0].cells:
            tcPr = cell._tc.get_or_add_tcPr()
            shd = OxmlElement('w:shd')
            shd.set(qn('w:val'), 'clear')
            shd.set(qn('w:fill'), 'E8EEF4')
            tcPr.append(shd)
            for para in cell.paragraphs:
                for run in para.runs:
                    run.bold = True
    doc.save(path)


def main(src: str, out: str) -> None:
    out_dir = Path(out)
    out_dir.mkdir(parents=True, exist_ok=True)
    for md_path in sorted(Path(src).glob('0[0-7]-*.md')):
        md = align_tables(md_path.read_text().replace('\\newpage', PAGE_BREAK))
        tmp = out_dir / (md_path.stem + '.tmp.md')
        tmp.write_text(md)
        docx_path = out_dir / (md_path.stem + '.docx')
        subprocess.run(['pandoc', str(tmp), '-f', 'markdown-tex_math_dollars', '-t', 'docx', '-o', str(docx_path)], check=True)
        tmp.unlink()
        border_tables(docx_path)
        print(docx_path)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
