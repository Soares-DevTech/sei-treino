import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { Processo, SeiState } from '../types/sei';

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.includes('/')) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function nowDateTimeBR(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getPrazoStatus(dataLimite: string, concluido: boolean): 'done' | 'overdue' | 'warning' {
  if (concluido) return 'done';
  const today = todayISO();
  if (dataLimite < today) return 'overdue';
  return 'warning';
}

export function stripHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return (tmp.textContent || tmp.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
}

export function gerarProximoNup(processos: Processo[]): string {
  const year = new Date().getFullYear();
  let maxSeq = 6;
  processos.forEach((p) => {
    const match = p.nup.match(/99990\.(\d{6})\//);
    if (match) {
      const val = parseInt(match[1], 10);
      if (val > maxSeq) maxSeq = val;
    }
  });
  const nextSeq = String(maxSeq + 1).padStart(6, '0');
  const dv = String(((maxSeq + 1) * 7) % 97).padStart(2, '0');
  return `99990.${nextSeq}/${year}-${dv}`;
}

export function gerarProximoNumeroSei(processos: Processo[]): string {
  let maxDoc = 8;
  processos.forEach((p) => {
    p.documentos.forEach((d) => {
      const n = parseInt(d.numeroSei, 10);
      if (!Number.isNaN(n) && n > maxDoc) maxDoc = n;
    });
  });
  return String(maxDoc + 1).padStart(7, '0');
}

function buildProcessoPdfDoc(processo: Processo): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 15;
  const maxWidth = 180;
  let y = 16;

  const ensureSpace = (needed = 12) => {
    if (y + needed > 280) {
      doc.addPage();
      y = 16;
    }
  };

  doc.setFillColor(4, 82, 107);
  doc.rect(margin, y - 6, maxWidth, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('SEI-TREINO — SIMULADOR EDUCACIONAL FICTÍCIO', margin + 3, y + 1.5);
  y += 12;

  doc.setTextColor(120, 40, 40);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text('Aviso: Dados 100% fictícios para treinamento baseado no Manual SEI 4.0+ (sem validade jurídica).', margin, y);
  y += 7;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Processo NUP: ${processo.nup}`, margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const metaLines = [
    `Tipo: ${processo.tipo}`,
    `Especificação: ${processo.especificacao || '-'}`,
    `Unidade Geradora: ${processo.unidadeGeradora} | Autuação: ${formatDateBR(processo.dataAutuacao)}`,
    `Nível de Acesso: ${processo.nivelAcesso}${processo.hipoteseLegal ? ` (${processo.hipoteseLegal})` : ''}`,
    `Interessados: ${processo.interessados.join(', ') || 'Nenhum'}`,
  ];
  metaLines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, maxWidth);
    ensureSpace(wrapped.length * 5);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 5;
  });

  y += 4;
  doc.setDrawColor(180, 190, 200);
  doc.line(margin, y, margin + maxWidth, y);
  y += 7;

  const docsAtivos = processo.documentos
    .filter((d) => !d.excluidoParaLixeira)
    .sort((a, b) => a.ordem - b.ordem);

  if (docsAtivos.length === 0) {
    doc.text('Nenhum documento ativo neste processo.', margin, y);
  } else {
    docsAtivos.forEach((d, idx) => {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(4, 82, 107);
      const statusTxt = d.cancelado ? ' [CANCELADO]' : d.assinado ? ' [ASSINADO]' : ' [RASCUNHO]';
      doc.text(`${idx + 1}. ${d.tipo} (SEI ${d.numeroSei}) — ${d.titulo}${statusTxt}`, margin, y);
      y += 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(90, 100, 110);
      doc.text(`Unidade: ${d.unidadeGeradora} | Data: ${formatDateBR(d.dataDocumento)} | Autor: ${d.autor}`, margin, y);
      y += 5;

      doc.setTextColor(20, 25, 35);
      doc.setFontSize(9.5);
      const bodyText = d.cancelado
        ? `Documento cancelado. Motivo: ${d.motivoCancelamento || 'Não informado.'}`
        : stripHtml(d.conteudoHtml) || '(Sem conteúdo textual)';
      const lines = doc.splitTextToSize(bodyText, maxWidth);
      lines.forEach((l: string) => {
        ensureSpace(5);
        doc.text(l, margin, y);
        y += 4.6;
      });

      if (d.assinaturas.length > 0 && !d.cancelado) {
        y += 2;
        d.assinaturas.forEach((a) => {
          ensureSpace(6);
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(30, 64, 175);
          doc.text(
            `Assinado eletronicamente por ${a.nomeExibicao} (${a.cargo}) em ${a.dataHora} — ${a.unidade}`,
            margin + 2,
            y
          );
          y += 4.5;
        });
      }

      y += 5;
      ensureSpace(4);
      doc.setDrawColor(225, 230, 235);
      doc.line(margin, y, margin + maxWidth, y);
      y += 6;
    });
  }

  return doc;
}

export function exportarProcessoPdf(processo: Processo): void {
  const doc = buildProcessoPdfDoc(processo);
  const safeNup = processo.nup.replace(/[^\dA-Za-z]/g, '_');
  doc.save(`SEI_Treino_${safeNup}.pdf`);
}

export async function exportarProcessoZip(processo: Processo): Promise<void> {
  const zip = new JSZip();
  const safeNup = processo.nup.replace(/[^\dA-Za-z]/g, '_');

  const resumo = [
    'SEI-TREINO — SIMULADOR EDUCACIONAL FICTÍCIO',
    'Aviso: Dados fictícios sem validade jurídica.',
    `NUP: ${processo.nup}`,
    `Tipo: ${processo.tipo}`,
    `Especificação: ${processo.especificacao}`,
    `Unidade Geradora: ${processo.unidadeGeradora}`,
    `Nível de Acesso: ${processo.nivelAcesso}`,
    `Interessados: ${processo.interessados.join(', ')}`,
    '',
    '=== ANDAMENTOS ===',
    ...processo.andamentos.map((a) => `[${a.dataHora}] (${a.unidade} - ${a.usuario}) ${a.descricao}`),
  ].join('\n');

  zip.file('00_RESUMO_PROCESSO.txt', resumo);

  const docsAtivos = processo.documentos
    .filter((d) => !d.excluidoParaLixeira)
    .sort((a, b) => a.ordem - b.ordem);

  docsAtivos.forEach((d, idx) => {
    const prefix = String(idx + 1).padStart(2, '0');
    const htmlDoc = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>${d.tipo} ${d.numeroSei}</title></head>
<body style="font-family: Arial, sans-serif; max-width: 780px; margin: 24px auto;">
  <p style="font-size:11px; color:#888; border-bottom:1px solid #ddd; padding-bottom:6px;">
    SIMULADOR EDUCACIONAL FICTÍCIO — SEI-Treino (sem validade jurídica)
  </p>
  <h2>${d.tipo} — SEI nº ${d.numeroSei}</h2>
  <p><strong>Título:</strong> ${d.titulo}<br>
  <strong>Unidade:</strong> ${d.unidadeGeradora} | <strong>Data:</strong> ${formatDateBR(d.dataDocumento)}</p>
  <hr>
  ${d.conteudoHtml}
  ${
    d.assinaturas.length
      ? `<hr><div style="background:#f8fafc;padding:10px;border:1px solid #cbd5e1;font-size:12px;">
      ${d.assinaturas
        .map(
          (a) =>
            `<div>Documento assinado eletronicamente por <strong>${a.nomeExibicao}</strong> (${a.cargo}) em ${a.dataHora} — ${a.unidade}.</div>`
        )
        .join('')}
      </div>`
      : ''
  }
</body>
</html>`;
    zip.file(`${prefix}_${d.tipo.replace(/[^\w]/g, '_')}_${d.numeroSei}.html`, htmlDoc);
  });

  const pdfDoc = buildProcessoPdfDoc(processo);
  const pdfBlob = pdfDoc.output('blob');
  zip.file(`Processo_${safeNup}.pdf`, pdfBlob);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SEI_Treino_${safeNup}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportarBackupJson(state: SeiState): void {
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sei_treino_backup_${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
