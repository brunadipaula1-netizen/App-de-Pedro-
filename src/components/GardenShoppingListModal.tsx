import React, { useState } from 'react';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  Share2,
  Copy,
  Sparkles,
  X,
  Package,
  Sprout,
  CheckCircle2
} from 'lucide-react';
import { ShoppingItem } from '../types';

interface GardenShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (name: string, plantOrigin?: string, category?: ShoppingItem['category'], notes?: string) => void;
  onClearCompleted: () => void;
}

export const GardenShoppingListModal: React.FC<GardenShoppingListModalProps> = ({
  isOpen,
  onClose,
  items,
  onToggleItem,
  onRemoveItem,
  onAddItem,
  onClearCompleted
}) => {
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<ShoppingItem['category']>('fertilizer');
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  if (!isOpen) return null;

  const pendingCount = items.filter((i) => !i.completed).length;
  const completedCount = items.filter((i) => i.completed).length;

  const filteredItems = items.filter((item) => {
    if (filter === 'pending') return !item.completed;
    if (filter === 'completed') return item.completed;
    return true;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    onAddItem(newItemName.trim(), undefined, newItemCategory);
    setNewItemName('');
  };

  const generatePlainTextList = (): string => {
    const lines = ['🛒 MINHA LISTA DE COMPRAS PARA O JARDIM', ''];
    if (items.length === 0) return 'Lista de compras vazia.';

    items.forEach((item) => {
      const statusMark = item.completed ? '[x]' : '[ ]';
      let line = `${statusMark} ${item.name}`;
      if (item.plantOrigin) {
        line += ` (${item.plantOrigin})`;
      }
      if (item.notes) {
        line += ` - ${item.notes}`;
      }
      lines.push(line);
    });

    lines.push('');
    lines.push(`Total: ${items.length} item(ns) | Pendentes: ${pendingCount}`);
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatePlainTextList());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = generatePlainTextList();
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(generatePlainTextList());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-stone-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/90 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-900 shadow-2xs">
              <ShoppingCart className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base flex items-center space-x-2">
                <span>Lista de Compras do Jardim</span>
              </h3>
              <p className="text-xs text-stone-500">
                Insumos, adubos e materiais necessários para suas plantas
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Add Form */}
        <div className="p-4 border-b border-stone-100 bg-white">
          <form onSubmit={handleAddSubmit} className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Adicionar outro item (ex: Substrato, Bokashi, Vaso 5L)..."
              className="flex-1 px-3.5 py-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-emerald-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!newItemName.trim()}
              className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-colors flex items-center space-x-1.5 shadow-2xs cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </form>

          {/* Filter Pills */}
          <div className="flex items-center justify-between mt-3 text-xs">
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-stone-800 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Todos ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('pending')}
                className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors cursor-pointer ${
                  filter === 'pending'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                A Comprar ({pendingCount})
              </button>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter('completed')}
                  className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors cursor-pointer ${
                    filter === 'completed'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  Comprados ({completedCount})
                </button>
              )}
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="text-[11px] text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                Limpar comprados
              </button>
            )}
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 divide-y divide-stone-100">
          {filteredItems.length === 0 ? (
            <div className="text-center py-10 px-4 space-y-3">
              <div className="p-3 bg-amber-50 text-amber-700 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-stone-800">
                  {filter === 'all'
                    ? 'Sua lista de insumos está vazia'
                    : filter === 'pending'
                    ? 'Nenhum insumo pendente para compra'
                    : 'Nenhum item marcado como comprado'}
                </p>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  {filter === 'all' &&
                    'Clique no botão "Adicionar à Lista de Compras" nas dicas de adubação das suas plantas no Jardim para gerar a lista recomendada automaticamente.'}
                </p>
              </div>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className={`pt-2.5 first:pt-0 flex items-start justify-between gap-3 group transition-opacity ${
                  item.completed ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <div className="flex items-start space-x-3 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className={`mt-0.5 w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                      item.completed
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'border-stone-300 hover:border-emerald-600 bg-white'
                    }`}
                    title={item.completed ? 'Marcar como a comprar' : 'Marcar como comprado'}
                  >
                    {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs font-bold leading-tight ${
                          item.completed
                            ? 'line-through text-stone-400'
                            : 'text-stone-900'
                        }`}
                      >
                        {item.name}
                      </span>

                      {item.plantOrigin && (
                        <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {item.plantOrigin}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p
                        className={`text-[11px] leading-relaxed ${
                          item.completed ? 'text-stone-400' : 'text-stone-500'
                        }`}
                      >
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="p-1.5 text-stone-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  title="Remover item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer with Copy & Share */}
        {items.length > 0 && (
          <div className="p-4 border-t border-stone-200 bg-stone-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-stone-500">
              {pendingCount} item(ns) pendente(s) de {items.length} total
            </span>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCopy}
                className="flex-1 sm:flex-none px-3.5 py-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 rounded-xl text-xs font-semibold shadow-2xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Copiada! ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-stone-600" />
                    <span>Copiar Lista</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-2xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
