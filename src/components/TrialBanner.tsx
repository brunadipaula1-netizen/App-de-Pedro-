import React from 'react';
import { Sparkles, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

interface TrialBannerProps {
  daysRemaining: number;
  onPayNow: () => void;
  onSimulateExpire: () => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({
  daysRemaining,
  onPayNow,
  onSimulateExpire,
}) => {
  return (
    <div className="bg-[#FAF7F0] border-b border-[#E8DFC9] text-[#1F4D3A] text-xs py-2.5 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-2 text-center sm:text-left">
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-[#1F4D3A] text-[#F8F5EE] font-bold text-[11px]">
            <Clock className="w-3 h-3 text-emerald-300" />
            <span>
              {daysRemaining <= 1
                ? 'Último dia de teste grátis!'
                : `Restam ${daysRemaining} dias grátis`}
            </span>
          </span>
          <span className="text-[#1F4D3A]/80 text-[11px] sm:text-xs">
            Após os 7 dias, a assinatura é <strong>R$ 14,99</strong>. Se não renovar, o acesso encerra.
          </span>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={onPayNow}
            className="px-3 py-1 bg-[#C45A3C] hover:bg-[#B04C30] text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center space-x-1 shadow-2xs"
            title="Pagar R$ 14,99 agora e garantir seu plano definitivo"
          >
            <span>Pagar R$ 14,99 Agora</span>
            <ArrowRight className="w-3 h-3 text-white" />
          </button>

          <button
            type="button"
            onClick={onSimulateExpire}
            className="px-2 py-1 text-[11px] text-[#1F4D3A]/60 hover:text-[#1F4D3A] underline decoration-dotted cursor-pointer"
            title="Simular o fim dos 7 dias para testar a tela de cobrança"
          >
            Simular Fim dos 7 Dias
          </button>
        </div>
      </div>
    </div>
  );
};
