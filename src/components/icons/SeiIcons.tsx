import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
  color?: string;
}

/** Pasta amarela com seta verde — Enviar Processo */
export const SeiEnviarIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    <path d="M12 14h6m0 0-2.5-2.5M18 14l-2.5 2.5" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Pasta amarela com "i" azul — Atualizar Andamento */
export const SeiAndamentoIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    <circle cx="16.5" cy="14.5" r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M16.5 13.8v3.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="16.5" cy="11.9" r="0.9" fill="#FFFFFF" />
  </svg>
);

/** Pasta amarela com boneco azul — Atribuir Processo */
export const SeiAtribuirIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    <circle cx="16.5" cy="12.5" r="2.2" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="0.8" />
    <path d="M12.8 18.5c0-2 1.6-3.2 3.7-3.2s3.7 1.2 3.7 3.2" fill="#2563EB" stroke="#FFFFFF" strokeWidth="0.8" />
  </svg>
);

/** Pasta marrom com "+" — Incluir em Bloco */
export const SeiBlocoIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#92400E" stroke="#451A03" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#B45309" stroke="#451A03" strokeWidth="1.2" />
    <circle cx="16.5" cy="14.5" r="4.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M16.5 12.2v4.6M14.2 14.5h4.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Pasta amarela com pausa "||" — Sobrestar Processo */
export const SeiSobrestarIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    <rect x="13" y="11" width="7" height="7" rx="1.2" fill="#334155" stroke="#FFFFFF" strokeWidth="0.9" />
    <path d="M15.3 12.6v3.8M17.7 12.6v3.8" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Pasta amarela com X vermelho — Concluir Processo */
export const SeiConcluirIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
    <path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9z" fill="#FDE047" stroke="#B45309" strokeWidth="1.2" />
    <circle cx="16.5" cy="14.5" r="4.6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M14.7 12.7l3.6 3.6M18.3 12.7l-3.6 3.6" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

/** Post-it amarelo ou vermelho — Anotações */
export const SeiAnotacaoIcon: React.FC<IconProps & { urgent?: boolean }> = ({ size = 18, urgent = false, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M4 3h16v13l-5 5H4V3z"
      fill={urgent ? '#FCA5A5' : '#FEF08A'}
      stroke={urgent ? '#B91C1C' : '#CA8A04'}
      strokeWidth="1.5"
    />
    <path d="M15 21v-5h5" fill={urgent ? '#EF4444' : '#EAB308'} stroke={urgent ? '#B91C1C' : '#CA8A04'} strokeWidth="1.2" />
    <path d="M7 8h10M7 11.5h8M7 15h5" stroke={urgent ? '#7F1D1D' : '#854D0E'} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** Olho roxo — Acompanhamento Especial */
export const SeiOlhoRoxoIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z"
      fill="#F3E8FF"
      stroke="#7E22CE"
      strokeWidth="1.7"
    />
    <circle cx="12" cy="12" r="3.4" fill="#7E22CE" />
    <circle cx="13" cy="11" r="1.1" fill="#FFFFFF" />
  </svg>
);

/** Folha pontilhada / folha com "+" — Incluir Documento */
export const SeiFolhaIncluirDocIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M5 3h9l5 5v13H5V3z" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" strokeDasharray="2.5 1.5" />
    <path d="M14 3v5h5" fill="#E2E8F0" stroke="#475569" strokeWidth="1.2" />
    <circle cx="16.5" cy="16.5" r="4.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1" />
    <path d="M16.5 14.3v4.4M14.3 16.5h4.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Etiqueta cinza ou colorida — Gerenciar Marcador */
export const SeiMarcadorIcon: React.FC<IconProps> = ({ size = 18, color = '#64748B', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M3 11.5V4h7.5l9.5 9.5a2 2 0 0 1 0 2.8l-4.7 4.7a2 2 0 0 1-2.8 0L3 11.5z"
      fill={color}
      stroke="#1E293B"
      strokeWidth="1.2"
    />
    <circle cx="7.5" cy="8.5" r="1.5" fill="#FFFFFF" />
  </svg>
);

/** Bandeira — Ponto de Controle */
export const SeiPontoControleIcon: React.FC<IconProps> = ({ size = 18, color = '#0EA5E9', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M5 3v18" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 4h13l-2.5 4L18 12H5V4z" fill={color} stroke="#0F172A" strokeWidth="1.1" />
  </svg>
);

/** Relógio de Prazo (amarelo = próximo, vermelho = vencido, azul = concluído) */
export const SeiRelogioPrazoIcon: React.FC<IconProps & { status?: 'warning' | 'overdue' | 'done' | 'neutral' }> = ({
  size = 18,
  status = 'neutral',
  className = '',
}) => {
  const fillMap = {
    warning: '#FACC15',
    overdue: '#EF4444',
    done: '#3B82F6',
    neutral: '#E2E8F0',
  };
  const strokeMap = {
    warning: '#854D0E',
    overdue: '#7F1D1D',
    done: '#1E3A8A',
    neutral: '#475569',
  };
  const handColor = status === 'overdue' || status === 'done' ? '#FFFFFF' : '#1E293B';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill={fillMap[status]} stroke={strokeMap[status]} strokeWidth="1.7" />
      <path d="M12 7v5l3.5 2" stroke={handColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** Ampulheta e seta de Retorno Programado (amarela, azul, vermelha) */
export const SeiRetornoProgramadoIcon: React.FC<IconProps & { status?: 'warning' | 'overdue' | 'done' }> = ({
  size = 18,
  status = 'warning',
  className = '',
}) => {
  const fill = status === 'overdue' ? '#EF4444' : status === 'done' ? '#3B82F6' : '#FACC15';
  const stroke = status === 'overdue' ? '#991B1B' : status === 'done' ? '#1E40AF' : '#854D0E';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M6 3h12M6 21h12" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path d="M7 3c0 4.5 5 5.5 5 9s-5 4.5-5 9h10c0-4.5-5-5.5-5-9s5-4.5 5-9H7z" fill={fill} stroke={stroke} strokeWidth="1.4" />
      <path d="M18.5 14l2.5 2.5-2.5 2.5" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** Ícone PDF Vermelho */
export const SeiPdfIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M5 2h10l5 5v15H5V2z" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.5" />
    <path d="M15 2v5h5" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.2" />
    <rect x="3" y="11" width="18" height="7" rx="1.2" fill="#DC2626" />
    <text x="12" y="16.3" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="bold" fontFamily="Arial, sans-serif">
      PDF
    </text>
  </svg>
);

/** Ícone ZIP Verde */
export const SeiZipIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M5 2h10l5 5v15H5V2z" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.5" />
    <path d="M15 2v5h5" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.2" />
    <rect x="3" y="11" width="18" height="7" rx="1.2" fill="#16A34A" />
    <text x="12" y="16.3" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="bold" fontFamily="Arial, sans-serif">
      ZIP
    </text>
  </svg>
);

/** Balão Laranja — Comentários */
export const SeiComentarioIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4 4v-4H6a2 2 0 0 1-2-2V5z"
      fill="#FB923C"
      stroke="#C2410C"
      strokeWidth="1.4"
    />
    <path d="M7.5 8h9M7.5 11.5h6" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

/** Polegar de Ciência */
export const SeiCienciaIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3zm2 9h8.2a2 2 0 0 0 1.9-1.5l1.4-5.5A1.5 1.5 0 0 0 19 11h-5V6.5A2.5 2.5 0 0 0 11.5 4L9 11v9z"
      fill="#38BDF8"
      stroke="#0369A1"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

/** Impressora Azul — Imprimir Web */
export const SeiImpressoraIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M7 3h10v5H7V3z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.3" />
    <rect x="3" y="8" width="18" height="9" rx="1.5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.3" />
    <path d="M7 14h10v7H7v-7z" fill="#FFFFFF" stroke="#0369A1" strokeWidth="1.3" />
    <circle cx="17.5" cy="11" r="1" fill="#BAE6FD" />
  </svg>
);

/** Caneta de Assinatura (amarela = rascunho/pronto para assinar, preta/azul = assinado) */
export const SeiCanetaAssinaturaIcon: React.FC<IconProps & { signed?: boolean }> = ({
  size = 18,
  signed = false,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
      fill={signed ? '#1E293B' : '#FACC15'}
      stroke={signed ? '#0F172A' : '#A16207'}
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M14 6l4 4" stroke={signed ? '#94A3B8' : '#713F12'} strokeWidth="1.4" />
  </svg>
);

/** Triângulo amarelo com "!" — Alerta de inclusão/assinatura de documento */
export const SeiTrianguloAlertaIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 3L2 20h20L12 3z" fill="#FACC15" stroke="#854D0E" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 9v5" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="17" r="1.2" fill="#1E293B" />
  </svg>
);

/** Pausa isolada para Sobrestamento na linha */
export const SeiPausaIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3" fill="#475569" />
    <path d="M9.5 7.5v9M14.5 7.5v9" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
