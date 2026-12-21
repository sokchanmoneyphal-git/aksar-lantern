import React, { useMemo, useState } from 'react';
import { Check, Lock, Pencil, Trash2, Unlock, X } from 'lucide-react';
import {
  deletePlayerFromRegistry,
  updateOwnerPin,
  updatePlayerInRegistry,
  verifyOwnerPin,
} from '../game/storage';
import { PlayerGender, PlayerProfile } from '../game/types';

const GENDERS: PlayerGender[] = ['ប្រុស', 'ស្រី', 'ផ្សេងៗ'];

interface PlayersRegistryModalProps {
  players: PlayerProfile[];
  onPlayersChange: (next: PlayerProfile[]) => void;
  onActiveProfileEdited: (updated: PlayerProfile) => void;
  activePlayerId?: string;
  onClose: () => void;
}

export const PlayersRegistryModal: React.FC<PlayersRegistryModalProps> = ({
  players,
  onPlayersChange,
  onActiveProfileEdited,
  activePlayerId,
  onClose,
}) => {
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editGender, setEditGender] = useState<PlayerGender>('ប្រុស');
  const [editLocation, setEditLocation] = useState('');

  // Optional change PIN state
  const [showChangePin, setShowChangePin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState<string | null>(null);

  const stats = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;
    let totalVisits = 0;
    for (const p of players) {
      if (p.gender === 'ប្រុស') male += 1;
      else if (p.gender === 'ស្រី') female += 1;
      else other += 1;
      totalVisits += p.playCount ?? 1;
    }
    return { total: players.length, male, female, other, totalVisits };
  }, [players]);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyOwnerPin(pinInput)) {
      setOwnerUnlocked(true);
      setShowPinPrompt(false);
      setPinInput('');
      setPinError(null);
    } else {
      setPinError('លេខកូដសម្ងាត់មិនត្រឹមត្រូវ។');
    }
  };

  const handleLock = () => {
    setOwnerUnlocked(false);
    setEditingId(null);
    setShowChangePin(false);
    setPinSavedMsg(null);
  };

  const startEdit = (p: PlayerProfile) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditGender(p.gender);
    setEditLocation(p.location);
  };

  const saveEdit = () => {
    if (!editingId || !editName.trim() || !editLocation.trim()) return;
    const next = updatePlayerInRegistry(editingId, {
      name: editName,
      gender: editGender,
      location: editLocation,
    });
    onPlayersChange(next);
    if (editingId === activePlayerId) {
      const updatedActive = next.find((p) => p.id === editingId);
      if (updatedActive) onActiveProfileEdited(updatedActive);
    }
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const next = deletePlayerFromRegistry(id);
    onPlayersChange(next);
    if (editingId === id) setEditingId(null);
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) {
      setPinSavedMsg('សូមបញ្ចូលយ៉ាងតិច 4 ខ្ទង់');
      return;
    }
    updateOwnerPin(newPin.trim());
    setNewPin('');
    setPinSavedMsg('បានប្តូរលេខកូដរួចរាល់');
    window.setTimeout(() => {
      setPinSavedMsg(null);
      setShowChangePin(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b14]/72 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#f2be63]/28 bg-[#0f1929] p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.68)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h3 className="font-moul text-lg text-[#f7e8c8]">ស្ថិតិ និងបញ្ជីអ្នកចូលលេង</h3>
            <p className="text-xs text-[#9aa8be] font-khmer mt-0.5">
              រាប់តែឈ្មោះមិនស្ទួន (Unique players)
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {ownerUnlocked ? (
              <button
                type="button"
                onClick={handleLock}
                title="ចាក់សោការកែប្រែ"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#4cc99c]/45 bg-[#4cc99c]/16 px-2.5 text-xs font-khmer text-[#7cf0c5] hover:bg-[#4cc99c]/24 cursor-pointer"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ចាក់សោ</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowPinPrompt((v) => !v);
                  setPinError(null);
                }}
                title="សម្រាប់តែម្ចាស់កម្មវិធី (Owner)"
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-xs font-khmer text-[#b9c5d6] hover:border-[#f2be63]/45 hover:text-[#ffd98a] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ម្ចាស់កម្មវិធី</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-[#cfd8e6] hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Clean statistics row */}
        <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-center">
          <div>
            <div className="text-[10px] font-khmer text-[#9aa8be]">អ្នកលេង</div>
            <div className="font-telemetry text-lg font-semibold text-[#f2be63]">{stats.total}</div>
          </div>
          <div>
            <div className="text-[10px] font-khmer text-[#9aa8be]">ប្រុស</div>
            <div className="font-telemetry text-lg font-semibold text-[#f7f2e8]">{stats.male}</div>
          </div>
          <div>
            <div className="text-[10px] font-khmer text-[#9aa8be]">ស្រី</div>
            <div className="font-telemetry text-lg font-semibold text-[#f7f2e8]">{stats.female}</div>
          </div>
          <div>
            <div className="text-[10px] font-khmer text-[#9aa8be]">ចូលសរុប</div>
            <div className="font-telemetry text-lg font-semibold text-[#4cc99c]">{stats.totalVisits}</div>
          </div>
        </div>

        {/* Owner unlock prompt */}
        {showPinPrompt && !ownerUnlocked && (
          <form onSubmit={handleUnlockSubmit} className="mt-3 flex flex-col gap-2 rounded-xl border border-[#f2be63]/28 bg-[#0b1320] p-3">
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                placeholder="បញ្ចូលលេខកូដសម្ងាត់ម្ចាស់កម្មវិធី..."
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError(null);
                }}
                className="h-9 flex-1 rounded-lg border border-white/14 bg-[#142136] px-3 text-xs text-[#fff8eb] font-khmer focus:border-[#f2be63] focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#f2be63] px-3.5 text-xs font-semibold font-khmer text-[#101826] hover:bg-[#ffd480] cursor-pointer"
              >
                បើកសោ
              </button>
            </div>
            {pinError && <p className="text-[11px] font-khmer text-[#ff9f84]">{pinError}</p>}
          </form>
        )}

        {/* Owner toolbar */}
        {ownerUnlocked && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#4cc99c]/28 bg-[#4cc99c]/[0.06] px-3 py-2 text-xs font-khmer">
            <span className="text-[#7cf0c5]">
              បានដោះសោ — អ្នកអាចកែប្រែ ឬលុបទិន្នន័យអ្នកលេងបាន
            </span>
            <button
              type="button"
              onClick={() => setShowChangePin((v) => !v)}
              className="text-[#ffd98a] underline underline-offset-2 cursor-pointer"
            >
              ប្តូរលេខកូដ
            </button>
          </div>
        )}

        {ownerUnlocked && showChangePin && (
          <form onSubmit={handleSaveNewPin} className="mt-2 flex items-center gap-2">
            <input
              type="password"
              inputMode="numeric"
              placeholder="លេខកូដថ្មី (យ៉ាងតិច 4 ខ្ទង់)"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="h-9 flex-1 rounded-lg border border-white/14 bg-[#142136] px-3 text-xs text-[#fff8eb] font-khmer focus:border-[#f2be63] focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-lg bg-[#f2be63] px-3 text-xs font-semibold font-khmer text-[#101826] cursor-pointer"
            >
              រក្សាទុក
            </button>
            {pinSavedMsg && (
              <span className="text-[11px] font-khmer text-[#7cf0c5]">{pinSavedMsg}</span>
            )}
          </form>
        )}

        {/* Deduplicated players list */}
        <div className="mt-3 max-h-[280px] overflow-y-auto divide-y divide-white/[0.07]">
          {players.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#9aa8be] font-khmer">
              មិនទាន់មានអ្នកចុះឈ្មោះនៅឡើយទេ
            </p>
          ) : (
            players.map((p, idx) => {
              const isEditing = ownerUnlocked && editingId === p.id;
              return (
                <div key={p.id} className="py-2.5 text-sm font-khmer">
                  {isEditing ? (
                    <div className="flex flex-col gap-2 rounded-lg bg-[#142136]/80 p-2.5 border border-[#f2be63]/30">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-8 w-full rounded-md border border-white/14 bg-[#0d1624] px-2.5 text-xs text-[#fff8eb]"
                        placeholder="ឈ្មោះ"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={editGender}
                          onChange={(e) => setEditGender(e.target.value as PlayerGender)}
                          className="h-8 rounded-md border border-white/14 bg-[#0d1624] px-2 text-xs text-[#fff8eb]"
                        >
                          {GENDERS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="h-8 flex-1 rounded-md border border-white/14 bg-[#0d1624] px-2.5 text-xs text-[#fff8eb]"
                          placeholder="ទីតាំង"
                        />
                        <button
                          type="button"
                          onClick={saveEdit}
                          aria-label="Save changes"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-[#4cc99c] text-[#0d1522] cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel edit"
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-white/14 text-[#cfd8e6] cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-telemetry text-xs text-[#f2be63] w-5 shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="text-[#fff6df] font-medium truncate">{p.name}</span>
                        {(p.playCount ?? 1) > 1 && (
                          <span className="font-telemetry text-[10px] text-[#7cf0c5] shrink-0">
                            ×{p.playCount}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#aeb8c9] shrink-0">
                        <span>{p.gender}</span>
                        <span aria-hidden="true">·</span>
                        <span className="max-w-[115px] truncate">{p.location}</span>
                        {ownerUnlocked && (
                          <div className="flex items-center gap-1 pl-1">
                            <button
                              type="button"
                              onClick={() => startEdit(p)}
                              aria-label={`Edit ${p.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 text-[#ffd98a] hover:bg-white/10 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              aria-label={`Delete ${p.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 text-[#ff9f84] hover:bg-[#e87654]/20 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
