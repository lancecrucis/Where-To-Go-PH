import { useStore } from '../lib/store'
import { CheckIcon, XIcon } from './icons'

export function ToastHost() {
  const { toast, dismissToast } = useStore()

  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
    >
      <div className="card flex w-full items-start gap-3 p-4 animate-rise">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
          <CheckIcon className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">{toast.message}</p>
          {toast.detail && (
            <p className="mt-0.5 text-xs leading-relaxed text-gray-600">{toast.detail}</p>
          )}
        </div>
        <button
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-mint-100 hover:text-gray-600"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
