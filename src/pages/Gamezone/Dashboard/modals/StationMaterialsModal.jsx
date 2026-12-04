import { useEffect, useState } from 'react';
import { Boxes, Loader2, PackageOpen, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import StationAPI from '../../../../api/modules/stations.api';
import { getApiErrorMessage, unwrapData, unwrapList } from '../../../../lib/http';

const emptyMaterial = () => ({
  material_name: '',
  category: '',
  description: '',
  quantity: 1,
  status: 'Available',
});

const statusStyles = {
  Available: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
  'In Use': 'border-cyan-400/20 bg-cyan-400/10 text-cyan-200',
  Damaged: 'border-amber-400/20 bg-amber-400/10 text-amber-200',
  Missing: 'border-rose-400/20 bg-rose-400/10 text-rose-200',
};

export default function StationMaterialsModal({ d }) {
  const { modal, closeModal, isVerified, currentRole, showToast } = d;
  const station = modal.type === 'materials' ? modal.data : null;
  const stationId = station?.id ?? station?.station_id;
  const [materials, setMaterials] = useState([]);
  const [draft, setDraft] = useState(emptyMaterial);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const canManageMaterials = isVerified && ['owner', 'manager', 'staff'].includes(String(currentRole || '').toLowerCase());

  useEffect(() => {
    if (!stationId) return undefined;
    let active = true;
    setIsLoading(true);
    setError('');
    StationAPI.getMaterials(stationId)
      .then((response) => {
        if (active) setMaterials(unwrapList(response));
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, 'Could not load station materials.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [stationId]);

  if (!station) return null;

  const resetDraft = () => {
    setDraft(emptyMaterial());
    setEditingId(null);
    setError('');
  };

  const editMaterial = (material) => {
    setDraft({
      material_name: material.material_name || '',
      category: material.category || '',
      description: material.description || '',
      quantity: material.quantity ?? 1,
      status: material.status || 'Available',
    });
    setEditingId(material.material_id);
    setError('');
  };

  const saveMaterial = async (event) => {
    event.preventDefault();
    const payload = {
      material_name: draft.material_name.trim(),
      category: draft.category.trim() || null,
      description: draft.description.trim() || null,
      quantity: Number(draft.quantity),
      status: draft.status,
    };
    if (!payload.material_name) return setError('Material name is required.');

    setIsSaving(true);
    setError('');
    try {
      const response = editingId
        ? await StationAPI.updateMaterial(editingId, payload)
        : await StationAPI.createMaterial(stationId, payload);
      const saved = unwrapData(response);
      setMaterials((previous) => {
        const next = editingId
          ? previous.map((item) => String(item.material_id) === String(editingId) ? saved : item)
          : [...previous, saved];
        return next.sort((first, second) => first.material_name.localeCompare(second.material_name));
      });
      resetDraft();
      showToast?.(editingId ? 'Material updated' : 'Material added');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not save material.'));
    } finally {
      setIsSaving(false);
    }
  };

  const removeMaterial = async (material) => {
    setError('');
    try {
      await StationAPI.deleteMaterial(material.material_id);
      setMaterials((previous) => previous.filter((item) => String(item.material_id) !== String(material.material_id)));
      if (String(editingId) === String(material.material_id)) resetDraft();
      showToast?.('Material removed');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not remove material.'));
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="station-materials-title">
      <section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#090914] shadow-2xl sm:rounded-2xl">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-[#090914]/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"><Boxes size={19} /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-cyan-200">Station inventory</p>
              <h2 id="station-materials-title" className="truncate text-lg font-bold text-white">{station.station_name || 'Station materials'}</h2>
              <p className="text-xs text-slate-400">{materials.length} material{materials.length === 1 ? '' : 's'}</p>
            </div>
          </div>
          <button type="button" onClick={closeModal} aria-label="Close materials" className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"><X size={18} /></button>
        </header>

        <div className="space-y-5 p-5 sm:p-6">
          {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">{error}</p>}

          {canManageMaterials && (
            <form onSubmit={saveMaterial} className="space-y-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-white">{editingId ? 'Edit material' : 'Add material'}</h3>
                {editingId && <button type="button" onClick={resetDraft} className="text-xs text-slate-400 hover:text-white">Cancel edit</button>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-slate-400">Material name
                  <input required maxLength={100} value={draft.material_name} onChange={(event) => setDraft({ ...draft, material_name: event.target.value })} placeholder="e.g. Controller" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40" />
                </label>
                <label className="text-xs text-slate-400">Category
                  <input maxLength={50} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="e.g. Accessories" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40" />
                </label>
                <label className="text-xs text-slate-400">Quantity
                  <input required type="number" min="0" step="1" value={draft.quantity} onChange={(event) => setDraft({ ...draft, quantity: event.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40" />
                </label>
                <label className="text-xs text-slate-400">Status
                  <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111116] px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40">
                    {['Available', 'In Use', 'Damaged', 'Missing'].map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
              </div>
              <label className="block text-xs text-slate-400">Description
                <textarea maxLength={5000} rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-1.5 w-full resize-y rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40" />
              </label>
              <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-3.5 py-2.5 text-xs font-bold text-black transition hover:bg-cyan-200 disabled:opacity-50">
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : editingId ? <Save size={14} /> : <Plus size={14} />}
                {editingId ? 'Save changes' : 'Add material'}
              </button>
            </form>
          )}

          <div className="space-y-2">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-400"><Loader2 size={16} className="animate-spin" />Loading materials</div>
            ) : materials.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                <PackageOpen size={24} className="mx-auto mb-2 text-slate-500" />
                <p className="text-sm font-medium text-slate-200">No materials listed</p>
              </div>
            ) : materials.map((material) => (
              <article key={material.material_id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-white">{material.material_name}</h4>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] ${statusStyles[material.status] || statusStyles.Available}`}>{material.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{material.category || 'Uncategorized'} · Qty {material.quantity}</p>
                  {material.description && <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-500">{material.description}</p>}
                </div>
                {canManageMaterials && (
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => editMaterial(material)} aria-label={`Edit ${material.material_name}`} title="Edit material" className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-cyan-200"><Pencil size={15} /></button>
                    <button type="button" onClick={() => removeMaterial(material)} aria-label={`Remove ${material.material_name}`} title="Remove material" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-200"><Trash2 size={15} /></button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}