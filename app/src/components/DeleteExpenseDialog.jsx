import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogTitle } from './ui/dialog.jsx'

const buttonClass = 'min-h-11 min-w-11 px-4 focus-visible:ring-primary'

export default function DeleteExpenseDialog({ open, onClose, onConfirm, onCloseAutoFocus }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  function handleOpenChange(nextOpen) {
    if (nextOpen || deleting) return
    setError('')
    onClose()
  }

  async function handleConfirm() {
    if (deleting) return
    setDeleting(true)
    setError('')

    const nextError = await onConfirm()
    setDeleting(false)
    if (nextError) {
      setError(nextError)
      return
    }

    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl bg-surface-container font-ui text-on-surface shadow-level-1"
      >
        <DialogTitle className="font-ui text-headline font-bold leading-tight">Удалить?</DialogTitle>
        {error && <p className="text-label text-primary" role="alert">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline" className={buttonClass} disabled={deleting}>Отмена</Button>
          </DialogClose>
          <Button
            type="button"
            className={`${buttonClass} hover:bg-primary-hover active:bg-primary-pressed`}
            disabled={deleting}
            onClick={handleConfirm}
          >
            Удалить
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
