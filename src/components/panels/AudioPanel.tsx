import { useRef, useState } from 'react';
import { decodeAudioFile } from '../../engine/audioAnalyzer.ts';
import { useStudioStore } from '../../store/useStudioStore.ts';
import type { AudioTargetId } from '../../types/studio.ts';
import { TrashIcon, UploadIcon } from '../ui/Icons.tsx';
import { SegmentedControl } from '../ui/SegmentedControl.tsx';
import { SliderControl } from '../ui/SliderControl.tsx';

const MAX_AUDIO_BYTES = 30 * 1024 * 1024;
const ALLOWED_AUDIO_EXT = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;

const TARGET_OPTIONS: { value: AudioTargetId; label: string }[] = [
  { value: 'scale', label: 'Scale' },
  { value: 'tilt', label: 'Tilt' },
  { value: 'float', label: 'Float' },
  { value: 'speed', label: 'Speed' },
];

interface AudioPanelProps {
  envelope: number[];
  onAudioLoaded: (objectUrl: string, envelope: number[], fileName: string, durationSec: number) => void;
  onAudioClear: () => void;
}

export function AudioPanel({ envelope, onAudioLoaded, onAudioClear }: AudioPanelProps) {
  const audio = useStudioStore((s) => s.audio);
  const updateAudio = useStudioStore((s) => s.updateAudio);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);

    const isAudioMime = file.type.startsWith('audio/');
    if (!isAudioMime && !ALLOWED_AUDIO_EXT.test(file.name)) {
      setErrorMsg('Please choose an MP3, WAV, OGG, or M4A audio file.');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setErrorMsg('Audio file exceeds the 30 MB limit.');
      return;
    }

    setIsLoading(true);
    try {
      const decoded = await decodeAudioFile(file, 240);
      onAudioLoaded(decoded.objectUrl, decoded.envelope, file.name, decoded.durationSec);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to decode audio file.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a"
        className="sr-only"
        aria-label="Upload audio track"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {!audio.fileName ? (
        <div className="space-y-2 rounded-[var(--radius-control)] border border-dashed border-[var(--border-control)] p-3 text-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <UploadIcon />
            {isLoading ? 'Analyzing audio...' : 'Upload audio track'}
          </button>
          <p className="text-xs text-[var(--ink-secondary)]">
            MP3, WAV, OGG, or M4A (max 30 MB). Cards pulse to the extracted amplitude envelope.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {audio.fileName}
              </p>
              <p className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
                {audio.durationSec.toFixed(1)}s track
              </p>
            </div>
            <button
              type="button"
              aria-label="Remove audio track"
              onClick={onAudioClear}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink-secondary)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] sm:h-8 sm:w-8"
            >
              <TrashIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          {envelope.length > 0 && (
            <div
              className="flex h-12 items-end gap-[2px] rounded-[var(--radius-sm)] bg-[var(--bg-surface-muted)] p-1.5"
              aria-label="Decoded audio amplitude preview"
            >
              {envelope.filter((_, i) => i % 4 === 0).map((val, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-[1px] bg-[var(--accent)]"
                  style={{ height: `${Math.max(8, Math.round(val * 100))}%`, opacity: audio.enabled ? 0.9 : 0.35 }}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <label htmlFor="audio-enabled-toggle" className="text-xs font-medium text-[var(--ink-primary)]">
              Enable beat reaction
            </label>
            <input
              id="audio-enabled-toggle"
              type="checkbox"
              checked={audio.enabled}
              onChange={(e) => updateAudio({ enabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <label htmlFor="audio-muted-toggle" className="text-xs font-medium text-[var(--ink-primary)]">
              Mute preview audio
            </label>
            <input
              id="audio-muted-toggle"
              type="checkbox"
              checked={audio.muted}
              onChange={(e) => updateAudio({ muted: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </div>

          <SegmentedControl
            label="Reactive Property"
            value={audio.target}
            columns={4}
            options={TARGET_OPTIONS}
            onChange={(target) => updateAudio({ target })}
          />

          <SliderControl
            label="Sensitivity"
            value={audio.sensitivity}
            min={0.1}
            max={1.5}
            step={0.05}
            defaultValue={0.7}
            onChange={(sensitivity) => updateAudio({ sensitivity }, false)}
            onCommit={(sensitivity) => updateAudio({ sensitivity }, true)}
          />
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {errorMsg}
        </div>
      )}
    </div>
  );
}
